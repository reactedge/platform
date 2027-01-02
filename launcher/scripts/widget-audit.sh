#!/usr/bin/env bash
set -euo pipefail

cd -- "$(dirname -- "${BASH_SOURCE[0]}")/../.."
options=(--workspaces=false)
if [[ ${1:-false} == true ]]; then
    options+=(--omit=dev)
fi

checked=0
failed=0
for dir in widgets/*; do
    [[ -f "$dir/package.json" ]] || continue
    printf '\n========== %s ==========\n' "${dir##*/}"
    ((++checked))
    if ! (cd "$dir" && npm audit "${options[@]}"); then
        ((++failed))
    fi
done

printf '\nWidgets audited: %d, failed: %d\n' "$checked" "$failed"
(( checked > 0 && failed == 0 ))
