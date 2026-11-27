#!/usr/bin/env bash
# Screenshots of pages at 390 px (phone) and 1440 px (desktop), for the lead's design review:
# before/after evidence for a UI change, or reference shots of other shops.
#
#   scripts/ai/shots.sh <out-dir> <url> [url…] [--full]
#
#   out-dir  where the JPEGs go (e.g. .ai/shots/m17-3-before); one file per URL and width
#   --full   the whole page instead of the first screen
#
# Uses the Playwright browser of @commerce/e2e (once: pnpm --filter @commerce/e2e e2e:install).
# Headless and signed out: it never uses the owner's Chrome or its sessions.
source "$(dirname "$0")/lib.sh"

[[ $# -ge 2 ]] || { sed -n '2,12p' "$0"; exit 2; }
out="$1"; shift
full=0; urls=()
for arg in "$@"; do
  case "$arg" in
    --full) full=1 ;;
    http://* | https://*) urls+=("$arg") ;;
    *) die "not a URL: $arg" ;;
  esac
done
[[ ${#urls[@]} -gt 0 ]] || die "no URL given"

node "$REPO_ROOT/scripts/ai/shots.mjs" "$REPO_ROOT/e2e" "$out" "$full" "${urls[@]}"
