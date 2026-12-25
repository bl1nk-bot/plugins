#!/usr/bin/env bash
# smoke.sh [repo] [plugin] ตรวจ marketplace repo และลองติดตั้งจาก working tree ลง config ชั่วคราว
set -uo pipefail
self=$(realpath "$0")
cd "${1:-$(dirname "$0")/../../..}" || exit 1
only=${2:-}
[ -f .claude-plugin/marketplace.json ] || { echo "ไม่มี .claude-plugin/marketplace.json ใน $PWD"; exit 1; }

PASS=0; ERRORS=0; WARNS=0; NOTES=0
# error = ข้อบังคับ (โหลดหรือติดตั้งไม่ได้), warn = ข้อกำหนด, note = คำแนะนำ
say() {
  local color=$1 level=$2; shift 2
  if [ -n "${NO_COLOR:-}" ]; then echo "  $level  $*"; else printf '  \033[%sm%s\033[0m  %s\n' "$color" "$level" "$*"; fi
}
error() { say 31 ERROR "$@"; ERRORS=$((ERRORS+1)); }
warn() { say 33 WARN "$@"; WARNS=$((WARNS+1)); }
note() { say 34 NOTE "$@"; NOTES=$((NOTES+1)); }

# claude plugin validate ผ่านได้แม้มีคำเตือน: แยกคำเตือนของ directory (คำแนะนำ) ออกจากคำเตือนทั่วไป
findings() {
  awk '/Found [0-9]+ plugin directory warning/ {level="note"; next}
       /Found [0-9]+ warning/ {level="warn"; next}
       /^  > / && level {sub(/^  > /, ""); print level "\t" $0; next}
       /^[^ ]/ {level=""}'
}

check() {
  local name=$1 out level text; shift
  if out=$("$@" 2>&1); then
    echo "  PASS  $name"; PASS=$((PASS+1))
  else
    error "$name"; echo "$out" | tail -20
  fi
  while IFS=$'\t' read -r level text; do
    [ -n "$level" ] && "$level" "$name: ${text:0:200}"
  done < <(echo "$out" | findings)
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

listed=" $(node -p "require('./.claude-plugin/marketplace.json').plugins.map(p => p.name).join(' ')") "
for dir in plugins/${only:-*}/; do
  dir=${dir%/}; plugin=${dir#plugins/}
  [ -f "$dir/.claude-plugin/plugin.json" ] || continue
  [[ "$plugin" =~ ^[a-z0-9]+(-[a-z0-9]+)*$ ]] || warn "$dir: ชื่อปลั๊กอินไม่ใช่ kebab-case"
  [[ "$listed" == *" $plugin "* ]] || warn "$dir: ไม่ได้ลงทะเบียนใน marketplace.json"
  [ -f "$dir/README.md" ] || note "$dir: ไม่มี README.md"
  [ -f "$dir/.mcp.json" ] && grep -q '"url"' "$dir/.mcp.json" && note "$dir: MCP แบบ remote ไม่ได้ตรวจ (ต้อง login)"
  for skill in "$dir"/skills/*/SKILL.md; do
    [ -f "$skill" ] || continue
    declared=$(sed -n 's/^name:[[:space:]]*//p' "$skill" | head -1 | tr -d "\"'\r")
    [ "$declared" = "$(basename "$(dirname "$skill")")" ] || warn "$skill: name ไม่ตรงกับชื่อโฟลเดอร์"
  done
done

config=$(mktemp -d); trap 'rm -rf "$config"' EXIT
export CLAUDE_CONFIG_DIR=$config
market=$(node -p "require('./.claude-plugin/marketplace.json').name")
check "add marketplace" claude plugin marketplace add "$PWD"
names=${only:-$(node -p "require('./.claude-plugin/marketplace.json').plugins.map(p => p.name).join(' ')")}
for plugin in $names; do
  check "install $plugin@$market" claude plugin install "$plugin@$market"
done

echo "=== $PASS passed, $ERRORS error, $WARNS warn, $NOTES note ==="
[ "$ERRORS" -eq 0 ]
