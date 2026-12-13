#!/usr/bin/env bash
set -euo pipefail

die() {
    echo "$*" >&2
    exit 1
}

is_valid_widget_name() {
    [[ "$1" =~ ^[a-zA-Z0-9][a-zA-Z0-9._-]*$ && "$1" != "." && "$1" != ".." ]]
}

is_valid_version() {
    [[ "$1" =~ ^[0-9]+\.[0-9]+\.[0-9]+(-[0-9A-Za-z.-]+)?(\+[0-9A-Za-z.-]+)?$ ]] \
        && git check-ref-format "refs/tags/v$1"
}

ref_exists() {
    awk -F '\t' -v wanted="$2" '$2 == wanted { found = 1 } END { exit !found }' <<< "$1"
}

if [[ $# -ne 2 ]]; then
    die "Usage: mise run widget-update -- <widget-name> <version>"
fi

widget="$1"
version="$2"
is_valid_widget_name "$widget" || die "Invalid widget name: $widget"
is_valid_version "$version" || die "Invalid version: $version"

script_dir="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
root="$(git -C "$script_dir/../.." rev-parse --show-toplevel)"
widget_dir="$root/widgets/$widget"
[[ -d "$widget_dir" ]] || die "Widget directory not found: $widget_dir"

repo_url="git@github.com:reactedge/widget-$widget.git"
tag="v$version"
# An annotated tag has its own ID. Omitting --refs also returns v<version>^{}
# so a retry can compare the tagged commit with the widget's main commit.
remote_refs="$(git ls-remote --heads --tags "$repo_url")"
temp_dir="$(mktemp -d "${TMPDIR:-/tmp}/reactedge-widget-update.XXXXXX")"
cleanup() {
    rm -rf -- "$temp_dir"
}
trap cleanup EXIT

# sync_platform updates the local platform lock separately. This function never
# copies that file or stages anything in the developer's checkout.
publish_platform_lock() {
    local platform="$temp_dir/platform" branch="chore/widget-lock/$widget/$tag"
    local origin
    origin="$(git -C "$root" remote get-url origin)"
    # 1. Start with the platform's remote main and apply the release version to
    #    packages["widgets/<widget>"].version. Skip missing or current entries.
    git clone --quiet --depth 1 --no-local --branch main --single-branch "$origin" "$platform"
    node "$script_dir/widget-sync-workspace-lock.mjs" "$platform" "$widget" "$version"
    if git -C "$platform" diff --quiet -- package-lock.json; then
        echo "No platform change required for $widget (entry absent or already current on main)."
        return
    fi

    # 2. On retry, verify the existing review branch and stop on a conflicting version.
    local existing
    existing="$(git -C "$platform" ls-remote --heads origin "refs/heads/$branch")"
    if [[ -n "$existing" ]]; then
        git -C "$platform" fetch --quiet --depth 1 origin "refs/heads/$branch"
        git -C "$platform" show FETCH_HEAD:package-lock.json |
            node "$script_dir/widget-sync-workspace-lock.mjs" --check "$widget" "$version"
        echo "Platform branch $branch already contains $widget $tag."
        return
    fi

    # 3. Commit the clone's lockfile and push a review branch. Opening the PR,
    #    reviewing the diff and merging into platform main are manual steps.
    git -C "$platform" checkout --quiet -b "$branch"
    git -C "$platform" add -- package-lock.json
    git -C "$platform" commit -m "chore($widget): sync platform lock to $tag"
    git -C "$platform" push origin "HEAD:refs/heads/$branch"
    echo "Review $branch in the platform repository and merge it into main."
}

sync_platform() {
    echo "Syncing platform for published $widget $tag. If this fails, rerun widget-update with the same version."
    node "$script_dir/widget-sync-workspace-lock.mjs" "$root" "$widget" "$version"
    publish_platform_lock
}

# Retry a failed platform push without republishing the widget or rolling back to an old tag.
if ref_exists "$remote_refs" "refs/tags/$tag"; then
    echo "Tag $tag already exists in $repo_url; skipping widget push"
    tag_commit="$(awk -v tag="refs/tags/$tag" '$2 == tag || $2 == tag "^{}" { sha=$1 } END { print sha }' <<< "$remote_refs")"
    main_commit="$(awk '$2 == "refs/heads/main" { print $1 }' <<< "$remote_refs")"
    [[ "$tag_commit" == "$main_commit" ]] || die "Tag $tag is no longer the widget main tip; refusing to sync an older release."
    node "$script_dir/widget-sync-workspace-lock.mjs" --check-widget "$widget" "$version" < "$widget_dir/package.json"
    sync_platform
    exit 0
fi

repo_dir="$temp_dir/widget-$widget"
if ref_exists "$remote_refs" "refs/heads/main"; then
    git clone --branch main --single-branch "$repo_url" "$repo_dir"
else
    mkdir -p "$repo_dir"
    git -C "$repo_dir" init
    git -C "$repo_dir" checkout -b main
    git -C "$repo_dir" remote add origin "$repo_url"
fi

# Adding a dependency by hand can leave it out of the widget lockfile, so regenerate and verify the lock in staging.
# If another release advances main during staging, Git can reject our push. Defer local version changes until it succeeds.
rsync -ac --delete \
    --exclude='.git/' \
    --exclude='node_modules/' \
    --exclude='dist/' \
    "$widget_dir/" "$repo_dir/"

# Resolve standalone dependencies outside the platform npm workspace.
node "$script_dir/widget-set-version.mjs" "$repo_dir" "$version"
npm --prefix "$repo_dir" install --package-lock-only --ignore-scripts --include=dev --workspaces=false --no-audit --no-fund
npm --prefix "$repo_dir" ci --dry-run --ignore-scripts --include=dev --workspaces=false --no-audit --no-fund --silent

lock=package-lock.json
if [[ -f "$repo_dir/npm-shrinkwrap.json" ]]; then
    lock=npm-shrinkwrap.json
fi
git -C "$repo_dir" add -A
git -C "$repo_dir" add -f -- package.json "$lock"
if ! git -C "$repo_dir" diff --cached --quiet; then
    git -C "$repo_dir" commit -m "chore($widget): update for $tag"
fi

git -C "$repo_dir" tag -a "$tag" -m "Release $tag"
git -C "$repo_dir" push --atomic origin main "refs/tags/$tag"
# Only reflect a successful release in the working tree.
cp -- "$repo_dir/package.json" "$repo_dir/$lock" "$widget_dir/"
echo "Pushed widget $widget and created tag $tag"
sync_platform
