#!/usr/bin/env bash

set -euo pipefail

STORE_CODE="${1:-default}"
[[ "$STORE_CODE" =~ ^[a-zA-Z0-9_-]+$ ]] || { echo "Invalid store code" >&2; exit 1; }

ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/../.." && pwd)"

echo "🚀 Deploying workspace to Target Environment"

source "$ROOT/.env.$STORE_CODE"
[[ "$STORE_CODE" == "${1:-default}" ]] || { echo "Store configuration mismatch" >&2; exit 1; }

REACTEDGE_WORKSPACE="$(dirname "$TARGET_ROOT")/reactedge"

STORE="$ROOT/workspace/$STORE_CODE"
excludes=(--exclude='.git/' --exclude='/release/' --exclude='/registry.unselected.json')

# Older store configurations predate PHP_ENV and deployed PHP artifacts.
if [[ "${PHP_ENV:-1}" == 1 ]]; then
    SOURCE="$STORE/release/source"
    DESTINATION="$REACTEDGE_WORKSPACE/$STORE_CODE/release/source"

    # Validate the complete manifest set before changing the target.
    widgets=$(node --experimental-strip-types "$ROOT/launcher/scripts/manifest-sources.ts" "$STORE" "$SOURCE")

    mkdir -p "$DESTINATION"
    shopt -s nullglob
    runtime=("$SOURCE"/react-shared@*.iife.js)
    if (( ${#runtime[@]} )); then
        rsync -av "${runtime[@]}" "$DESTINATION/"
    fi

    # Mirror only manifested widgets. The store sync below must leave release/ untouched.
    while IFS= read -r widget; do
        rsync -av --delete --exclude='.git/' "$SOURCE/$widget/" "$DESTINATION/$widget/"
    done <<< "$widgets"
else
    excludes+=(--exclude='/registry.json' --exclude='/manifests/' --exclude='/ssr/')
    mkdir -p "$REACTEDGE_WORKSPACE/$STORE_CODE"
fi

rsync -av --delete "${excludes[@]}" "$STORE/" "$REACTEDGE_WORKSPACE/$STORE_CODE/"

echo "Deployed $STORE_CODE to $REACTEDGE_WORKSPACE"
