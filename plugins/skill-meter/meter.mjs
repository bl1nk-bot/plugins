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
// The person picks these from the host app's list: titles and descriptions speak to them.
const guide = (name, title, description) => ({ uri: `skill-meter://guides/${name}`, name: `skill-meter ${name}`, title, description, mimeType: 'text/markdown',
  text: readFileSync(new URL(`./guides/${name}.md`, import.meta.url), 'utf8') })
const GUIDES = [
  guide('setup', 'ติดตั้งและตั้งค่า', 'แนบเมื่อจะติดตั้ง หรือใส่ key ของ jev และเปิดใช้ LaunchDarkly'),
  guide('network', 'ต่อไม่ติด หรือ host ถูกบล็อก', 'แนบเมื่อเจอ 403 หรือ ERR_PROXY_TUNNEL เพื่อดูว่าต้องเปิด host ไหน'),
  guide('report-miss', 'มาร์กข้อที่พลาด', 'แนบเมื่ออยากรู้ว่ากด ✗ แล้วอะไรถูกบันทึกและส่งไปไหน'),
  guide('review-misses', 'ดูข้อที่เคยพลาด', 'แนบก่อนสั่งงานคล้ายเดิม ให้เอเจนต์ดูว่าเคยพลาดอะไร'),
  guide('when', 'ประเมินและส่งข้อมูลเมื่อไร', 'แนบเมื่ออยากรู้ว่าปลั๊กอินทำอะไรเองบ้าง และอะไรต้องถามคุณก่อน'),
  guide('graph', 'graph ใน LaunchDarkly', 'แนบเมื่อจะให้เอเจนต์ตรวจหรือสร้าง config และ graph ในบัญชีของคุณ'),
  guide('tools', 'ตัวอย่างการเรียก tool', 'แนบเมื่อจะสั่งให้เรียก jev หรือ meter เอง'),
  guide('formats', 'รูปแบบข้อมูลที่เก็บ', 'แนบเมื่อจะอ่านหรือย้ายข้อมูลมาร์ก trace หรือ dataset'),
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
}, [BOARD, ...GUIDES])
