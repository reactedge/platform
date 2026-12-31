#!/usr/bin/env bash

set -euo pipefail

WIDGET="${1:-}"

if [ -z "$WIDGET" ]; then
  echo "Usage:"
  echo "  bash launcher/scripts/widget-build.sh <widget>"
  exit 1
fi

npx tsx packages/widget-validation/src/cli.ts "$WIDGET"

bash launcher/scripts/build-shared-react.sh --runtime-only

output="$(cd -- "${REACTEDGE_RELEASE_SOURCE:-dist}" && pwd)/$WIDGET"
cd "widgets/$WIDGET"

if [[ ! -f package-lock.json && ! -f npm-shrinkwrap.json ]]; then
  echo "Generating standalone npm lockfile for $WIDGET"
  npm --prefix "$PWD" install --package-lock-only --ignore-scripts --workspaces=false
fi

npm --prefix "$PWD" ci --workspaces=false
npm --prefix "$PWD" run build --workspaces=false -- --outDir "$output"
