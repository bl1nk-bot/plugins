#!/usr/bin/env bash
# smoke.sh [repo] [plugin] ตรวจ marketplace repo และลองติดตั้งจาก working tree ลง config ชั่วคราว
set -uo pipefail
self=$(realpath "$0")
cd "${1:-$(dirname "$0")/../../..}" || exit 1
only=${2:-}
[ -f .claude-plugin/marketplace.json ] || { echo "ไม่มี .claude-plugin/marketplace.json ใน $PWD"; exit 1; }

PASS=0; FAIL=0
check() {
  local name=$1 out; shift
  if out=$("$@" 2>&1); then echo "  PASS  $name"; PASS=$((PASS+1))
  else echo "  FAIL  $name"; echo "$out" | tail -20; FAIL=$((FAIL+1)); fi
}

for script in scripts/validate-*.mjs; do
  [ -f "$script" ] && check "$script" node "$script"
done
check "claude plugin validate: marketplace" claude plugin validate .
for dir in plugins/${only:-*}/; do
  dir=${dir%/}
  [ -f "$dir/.claude-plugin/plugin.json" ] || continue
  check "claude plugin validate: $dir" claude plugin validate "$dir"
  tests=$(find "$dir" -name '*.test.mjs' -not -path '*/node_modules/*')
  [ -n "$tests" ] && check "node tests: $dir" node --test $tests
  [ -f "$dir/hooks/register.test.tsx" ] && check "claude plugin test: $dir" claude plugin test "$dir"
done

probe=$(cd "$(dirname "$self")" && pwd)/probe-mcp.mjs
for dir in plugins/${only:-*}/; do
  [ -f "$dir.mcp.json" ] && check "mcp servers answer: ${dir%/}" node "$probe" "$dir"
done

config=$(mktemp -d); trap 'rm -rf "$config"' EXIT
export CLAUDE_CONFIG_DIR=$config
market=$(node -p "require('./.claude-plugin/marketplace.json').name")
check "add marketplace" claude plugin marketplace add "$PWD"
names=${only:-$(node -p "require('./.claude-plugin/marketplace.json').plugins.map(p => p.name).join(' ')")}
for plugin in $names; do
  check "install $plugin@$market" claude plugin install "$plugin@$market"
done

echo "=== $PASS passed, $FAIL failed ==="
[ "$FAIL" -eq 0 ]
