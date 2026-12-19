#!/usr/bin/env bash
set -euo pipefail

ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/../.." && pwd)"
cd "$ROOT/services/orchestrator"
if [[ "${1:-}" == debug ]]; then
    export PWDEBUG=1
    shift
fi
exec npm run test -- "$@"
