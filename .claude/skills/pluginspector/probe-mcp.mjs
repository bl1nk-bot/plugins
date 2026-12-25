// probe-mcp.mjs <plugin-dir>: start every stdio server in .mcp.json and ask for its tools.
import { spawnSync } from 'node:child_process'
import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'

const root = resolve(process.argv[2])
const expand = text => String(text).replace(/\$\{([^}:]+)(?::-([^}]*))?\}/g, (_, name, fallback = '') =>
  name === 'CLAUDE_PLUGIN_ROOT' ? root : name.startsWith('user_config.') ? '' : process.env[name] ?? fallback)
const ask = (id, method, params = {}) => JSON.stringify({ jsonrpc: '2.0', id, method, params })
const input = `${ask(1, 'initialize', { protocolVersion: '2025-06-18', capabilities: {}, clientInfo: { name: 'pluginspector', version: '0' } })}\n` +
  `${JSON.stringify({ jsonrpc: '2.0', method: 'notifications/initialized' })}\n${ask(2, 'tools/list')}\n`
const { mcpServers = {} } = JSON.parse(readFileSync(`${root}/.mcp.json`, 'utf8'))
let failed = 0
for (const [name, server] of Object.entries(mcpServers)) {
  if (!server.command) {
    console.log(`SKIP ${name}: ${server.type ?? 'remote'} server, needs a real client and sign-in`)
    continue
  }
  const env = { ...process.env, ...Object.fromEntries(Object.entries(server.env ?? {}).map(([k, v]) => [k, expand(v)])) }
  const ran = spawnSync(expand(server.command), (server.args ?? []).map(expand), { input, env, encoding: 'utf8', timeout: 20000 })
  const tools = (ran.stdout ?? '').split('\n').flatMap(line => {
    try {
      const reply = JSON.parse(line)
      return reply.id === 2 ? reply.result?.tools ?? [] : []
    } catch {
      return []
    }
  })
  if (tools.length === 0) failed++
  console.log(tools.length ? `OK   ${name}: ${tools.map(t => t.name).join(', ')}` : `FAIL ${name}: no tools. ${(ran.stderr || ran.error?.message || '').slice(-300)}`)
}
process.exit(failed ? 1 : 0)
