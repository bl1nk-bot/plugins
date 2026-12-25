// skill-meter's own MCP server: send a judged turn to LaunchDarkly, list past misses, show them as a board.
import { readdirSync, readFileSync } from 'node:fs'
import { join } from 'node:path'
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
const guide = (name, description) => ({ uri: `skill-meter://guides/${name}`, name: `skill-meter ${name}`, description, mimeType: 'text/markdown',
  text: readFileSync(new URL(`./guides/${name}.md`, import.meta.url), 'utf8') })
const GUIDES = [
  guide('setup', 'Read to install or configure skill-meter.'),
  guide('network', 'Read when a skill-meter server or tool fails to connect or a host is blocked.'),
  guide('graph', 'Read to create or check the LaunchDarkly agent graph and configs.'),
  guide('workflows', 'Start here for a skill-meter task: it routes to one short workflow. Do not load every guide.'),
  guide('workflows/evaluate-turn', 'Use when nudged to evaluate the previous turn.'),
  guide('workflows/report-miss', 'Use when the person marks a skill not worth it.'),
  guide('workflows/review-misses', 'Use to look up how similar work failed before.'),
  guide('tools', 'Complete argument examples and result shapes for every jev and meter tool.'),
  guide('formats', 'The marks file, trace attributes and dataset rows.'),
  guide('when', 'When to evaluate, when to send data out, when to ask first.'),
]
const set = value => (value && !value.startsWith('${') ? value : '')

export function misses(root) {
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
  if (!args.clientSideId) throw new Error('send_turn needs clientSideId: call LaunchDarkly get-environment first.')
  return send({ ...args, clientId: args.clientSideId })
}, [BOARD, ...GUIDES], 'skill-meter guides are resources. Start at skill-meter://guides/workflows and read only the one that matches. Arguments: /guides/tools. A server fails or a host is blocked: /guides/network.')
