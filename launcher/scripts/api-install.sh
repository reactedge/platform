#!/usr/bin/env bash
set -euo pipefail

if [[ $# -ne 2 ]]; then
    echo "Usage: mise run api-install -- <api-name> <version>" >&2
    exit 2
fi

api="$1"
version="$2"

if [[ ! "$api" =~ ^[a-zA-Z0-9][a-zA-Z0-9._-]*$ || "$api" == "." || "$api" == ".." ]]; then
    echo "Invalid API name: $api" >&2
    exit 2
fi

if ! git check-ref-format "refs/tags/$version"; then
    echo "Invalid version/tag: $version" >&2
    exit 2
fi

script_dir="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
root="$(git -C "$script_dir/../.." rev-parse --show-toplevel)"
apis_dir="$root/widgets-api"
destination="$apis_dir/$api"
repo_url="git@github.com:reactedge/api-$api.git"
mkdir -p -- "$apis_dir"
staging_dir="$(mktemp -d "$apis_dir/.$api.install.XXXXXX")"

cleanup() {
    rm -rf -- "$staging_dir"
}
trap cleanup EXIT

tag_candidates=("refs/tags/$version")
if [[ "$version" != v* ]]; then
    tag_candidates+=("refs/tags/v$version")
fi

remote_tags="$(git ls-remote --tags --refs "$repo_url" "${tag_candidates[@]}")"
tag=""
for candidate in "${tag_candidates[@]}"; do
    if awk -F '\t' -v candidate="$candidate" '$2 == candidate { found = 1 } END { exit !found }' <<< "$remote_tags"; then
        tag="${candidate#refs/tags/}"
        break
    fi
done

if [[ -z "$tag" ]]; then
    echo "Tag $version (or v$version) was not found in $repo_url" >&2
    exit 1
fi

echo "Fetching $repo_url at tag $tag..."
git clone --depth 1 --branch="$tag" "$repo_url" "$staging_dir/api"

mkdir -p -- "$apis_dir"
rm -rf -- "$destination"
mv -- "$staging_dir/api" "$destination"
echo "Installed API $api at $tag"
