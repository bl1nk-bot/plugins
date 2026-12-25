import assert from 'node:assert/strict'
import { spawnSync } from 'node:child_process'
import { test } from 'node:test'
import { fileURLToPath } from 'node:url'

test('the board tool points at a resource the server serves', () => {
  const ask = (id, method, params = {}) => JSON.stringify({ jsonrpc: '2.0', id, method, params })
  const input = [ask(1, 'tools/list'), ask(2, 'resources/read', { uri: 'ui://skill-meter/board' })].join('\n') + '\n'
  const ran = spawnSync(process.execPath, [fileURLToPath(new URL('./meter.mjs', import.meta.url))], { input, encoding: 'utf8' })
  const [list, read] = ran.stdout.trim().split('\n').map(line => JSON.parse(line).result)
  assert.equal(list.tools.find(t => t.name === 'show_board')._meta.ui.resourceUri, read.contents[0].uri)
  assert.ok(read.contents[0]._meta.ui.csp.connectDomains.includes('https://mcp.launchdarkly.com'))
  const docs = spawnSync(process.execPath, [fileURLToPath(new URL('./meter.mjs', import.meta.url))],
    { input: ask(1, 'resources/read', { uri: 'skill-meter://docs' }) + '\n', encoding: 'utf8' })
  assert.match(JSON.parse(docs.stdout).result.contents[0].text, /^# skill-meter/)
  assert.equal(read.contents[0].mimeType, 'text/html;profile=mcp-app')
})
