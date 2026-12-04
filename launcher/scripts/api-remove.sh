#!/usr/bin/env bash
set -euo pipefail

if [[ $# -ne 1 ]]; then
    echo "Usage: mise run api-remove -- <api-name>" >&2
    exit 2
fi

api="$1"
if [[ ! "$api" =~ ^[a-zA-Z0-9][a-zA-Z0-9._-]*$ || "$api" == "." || "$api" == ".." ]]; then
    echo "Invalid API name: $api" >&2
    exit 2
fi

script_dir="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
root="$(git -C "$script_dir/../.." rev-parse --show-toplevel)"
api_dir="$root/widgets-api/$api"

if [[ ! -d "$api_dir" ]]; then
    echo "API directory not found: $api_dir" >&2
    exit 1
fi

rm -rf -- "$api_dir"
echo "Removed API $api"
