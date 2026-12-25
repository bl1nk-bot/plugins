// skill-meter's own MCP server: send a judged turn to LaunchDarkly, list past misses, show them as a board.
import { existsSync, readdirSync, readFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { send } from './send.mjs'
import { serve } from './server.mjs'

const str = { type: 'string' }
const fields = ['clientSideId', 'request', 'answer', 'used', 'skill', 'jev']
const TOOLS = [
  { name: 'send_turn', description: 'Send one judged turn to LaunchDarkly as a trace. It includes what the person typed.',
    inputSchema: { type: 'object', properties: Object.fromEntries(fields.map(f => [f, str])), required: fields } },
  { name: 'list_misses', description: 'The latest turns the person or jev marked as misses in this project.', inputSchema: { type: 'object', properties: {} } },
  { name: 'show_board', description: 'Show the latest misses in this project as a board.', inputSchema: { type: 'object', properties: {} },
    _meta: { ui: { resourceUri: 'ui://skill-meter/board' } } },
]
const BOARD = { uri: 'ui://skill-meter/board', name: 'skill-meter board', mimeType: 'text/html;profile=mcp-app',
  // The same hosts as plugin.json network.hosts, where an MCP Apps host reads them.
  _meta: { ui: { csp: { connectDomains: JSON.parse(readFileSync(new URL('./.claude-plugin/plugin.json', import.meta.url), 'utf8')).network.hosts.map(h => `https://${h}`) } } },
  text: readFileSync(new URL('./board.html', import.meta.url), 'utf8') }
// For the person to attach from their app: the README is the one help page.
const DOCS = { uri: 'skill-meter://docs', name: 'skill-meter-docs', title: 'คู่มือ skill-meter',
  description: 'ติดตั้ง ต่อ jev และ LaunchDarkly ข้อมูลออกไปไหน tools ขีดจำกัด และแก้ปัญหา', mimeType: 'text/markdown',
  text: readFileSync(new URL('./README.md', import.meta.url), 'utf8') }
const set = value => (value && !value.startsWith('${') ? value : '')

// The hook writes marks at the repository root, which may be above the project directory.
function repoRoot(from) {
  for (let dir = from; dir !== dirname(dir); dir = dirname(dir)) if (existsSync(join(dir, '.git'))) return dir
  return from
}

export function misses(from) {
  const root = repoRoot(from)
  const dir = join(root, '.claude', 'skill-marks')
  let files = []
  try {
    files = readdirSync(dir).filter(f => f.endsWith('.jsonl'))
  } catch {
    return []
  }
  const lines = files.flatMap(f => readFileSync(join(dir, f), 'utf8').split('\n')).flatMap(line => {
    try {
      return [JSON.parse(line)]
    } catch {
      return []
    }
  })
  return lines.sort((a, b) => String(a.at).localeCompare(String(b.at))).slice(-10)
}

serve(TOOLS, async (name, args) => {
  if (name === 'list_misses' || name === 'show_board') return misses(set(process.env.SKILL_METER_PROJECT) || process.cwd())
  if (name !== 'send_turn') throw new Error(`unknown tool ${name}`)
  // The manifest's promise: no LaunchDarkly project configured, nothing sent.
  if (!set(process.env.SKILL_METER_LD) && !set(process.env.LD_PROJECT)) throw new Error('send_turn is off: set ld_project first.')
  if (!args.clientSideId) throw new Error('send_turn needs clientSideId: call LaunchDarkly get-environment first.')
  return send({ ...args, clientId: args.clientSideId })
}, [BOARD, DOCS])
