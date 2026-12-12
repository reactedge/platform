#!/usr/bin/env bash

set -euo pipefail

WIDGET="${1:-}"
export STORE_CODE="${2:-${STORE_CODE:-default}}"

if [ -z "$WIDGET" ]; then
  echo "Usage:"
  echo "  mise run widget-build -- <widget> [store]"
  exit 1
fi

npx tsx packages/widget-validation/src/cli.ts "$WIDGET"

bash launcher/scripts/build-shared-react.sh --runtime-only

output="$PWD/workspace/$STORE_CODE/release/source/$WIDGET"
cd "widgets/$WIDGET"

if [[ ! -f package-lock.json && ! -f npm-shrinkwrap.json ]]; then
  echo "Generating standalone npm lockfile for $WIDGET"
  npm --prefix "$PWD" install --package-lock-only --ignore-scripts --workspaces=false
fi

npm --prefix "$PWD" ci --workspaces=false
npm --prefix "$PWD" run build --workspaces=false -- --outDir "$output"