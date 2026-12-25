#!/usr/bin/env bash
# ตรวจปลั๊กอินทั้ง repo และลองติดตั้งจริงจาก working tree ลง config ชั่วคราว
set -uo pipefail
cd "$(dirname "$0")/../../.." || exit 1

PASS=0; FAIL=0
check() {
  local name=$1 out; shift
  if out=$("$@" 2>&1); then echo "  PASS  $name"; PASS=$((PASS+1))
  else echo "  FAIL  $name"; echo "$out" | tail -20; FAIL=$((FAIL+1)); fi
}

check "validate-claude" node scripts/validate-claude.mjs
check "validate-template" node scripts/validate-template.mjs
check "claude plugin validate: marketplace" claude plugin validate .
for dir in plugins/*/; do
  dir=${dir%/}
  [ -f "$dir/.claude-plugin/plugin.json" ] || continue
  check "claude plugin validate: $dir" claude plugin validate "$dir"
  tests=$(find "$dir" -name '*.test.mjs' -not -path '*/node_modules/*')
  [ -n "$tests" ] && check "node tests: $dir" node --test $tests
  [ -f "$dir/hooks/register.test.tsx" ] && check "claude plugin test: $dir" claude plugin test "$dir"
done

config=$(mktemp -d); trap 'rm -rf "$config"' EXIT
export CLAUDE_CONFIG_DIR=$config
market=$(node -p "require('./.claude-plugin/marketplace.json').name")
check "add marketplace" claude plugin marketplace add "$PWD"
for plugin in $(node -p "require('./.claude-plugin/marketplace.json').plugins.map(p => p.name).join(' ')"); do
  check "install $plugin@$market" claude plugin install "$plugin@$market"
done

echo "=== $PASS passed, $FAIL failed ==="
[ "$FAIL" -eq 0 ]
