#!/usr/bin/env bash
set -euo pipefail

ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/../.." && pwd)"
cd "$ROOT"
widget="${1:-}"
if [[ ! "$widget" =~ ^[a-zA-Z0-9_-]+$ || "$widget" == all || $# -gt 2 || ! "${2:-}" =~ ^(debug)?$ ]]; then
    echo "Usage: mise run widget-test -- <widget> [debug]" >&2
    exit 1
fi
if [[ ! -f "widgets/$widget/package.json" || ! -d "widgets/$widget/tests" ]]; then
    echo "Missing installed widget or tests for $widget" >&2
    exit 1
fi

export WIDGET_UNDER_TEST="$widget"
if [[ "${2:-}" == debug ]]; then export PWDEBUG=1; fi
if [[ "$widget" == websitequote ]]; then
    QUOTE_DATA="$(mktemp -d)"
    export QUOTE_DATA
    trap 'rm -rf -- "$QUOTE_DATA"' EXIT
fi
./node_modules/.bin/playwright test --config=tests/playwright.dev.config.ts
