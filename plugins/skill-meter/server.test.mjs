import assert from 'node:assert/strict'
import { spawnSync } from 'node:child_process'
import { test } from 'node:test'
import { fileURLToPath } from 'node:url'

import { call, config } from './server.mjs'

const q = JSON.stringify({ pick: { type: 'choice', instructions: 'which', criteria: { a: 'first option', b: 'second option' } } })

test('each provider posts the jev request to its own endpoint', async () => {
  const cases = [
    [{ NEON_AI_GATEWAY_TOKEN: 't', NEON_AI_GATEWAY_BASE_URL: 'https://g.test/', JEV_PROVIDER: '${user_config.provider}' }, 'https://g.test/typesafe/v1/systemone', 'typesafeai-jev-1-16-0'],
    [{ JEV_API_KEY: 'k' }, 'https://api.typesafe.ai/v1/systemone', 'jev-latest'],
    [{ JEV_PROVIDER: 'custom', JEV_API_KEY: 'k', JEV_BASE_URL: 'https://x.test/systemone', JEV_MODEL: 'm' }, 'https://x.test/systemone', 'm'],
  ]
  for (const [env, url, model] of cases) {
    let sent
    const fetcher = async (to, init) => {
      sent = { to, body: JSON.parse(init.body) }
      return { ok: true, json: async () => ({ answers: { pick: { choice: 'b', confidence: 0.9 } } }) }
    }
    const out = await call('jev_ask', { state: 's', questions: q }, { env, fetcher })
    assert.equal(sent.to, url)
    assert.equal(sent.body.model, model)
    assert.equal(out.gated.pick.action, 'auto')
  }
})

test('a missing key, endpoint or unknown provider is said out loud', () => {
  assert.throws(() => config({}), /no API key/)
  assert.throws(() => config({ JEV_PROVIDER: 'custom', JEV_API_KEY: 'k' }), /endpoint/)
  assert.throws(() => config({ JEV_PROVIDER: 'anthropic', JEV_API_KEY: 'k' }), /unknown provider/)
})

test('the server speaks MCP over stdio', () => {
  const lines = [
    { jsonrpc: '2.0', id: 1, method: 'initialize', params: { protocolVersion: '2025-06-18' } },
    { jsonrpc: '2.0', method: 'notifications/initialized' },
    { jsonrpc: '2.0', id: 2, method: 'tools/list' },
  ]
  const run = spawnSync('node', [fileURLToPath(new URL('./server.mjs', import.meta.url))], { input: lines.map(l => JSON.stringify(l)).join('\n') + '\n', encoding: 'utf8' })
  const out = run.stdout.trim().split('\n').map(l => JSON.parse(l))
  assert.deepEqual(out.map(o => o.id), [1, 2])
  assert.equal(out[1].result.tools.length, 5)
})

test('a variable set outside the plugin settings is used, and a missing key says who to ask', () => {
  const unset = '${user_config.api_key}'
  assert.equal(config({ JEV_OPTION_API_KEY: unset, JEV_API_KEY: 'from-env' }).key, 'from-env')
  assert.equal(config({ JEV_OPTION_API_KEY: 'from-settings', JEV_API_KEY: 'from-env' }).key, 'from-settings')
  assert.throws(() => config({}), /ask them to set it.*JEV_API_KEY/)
})

test('an unreachable provider says which host to allow and to ask first', async () => {
  const fetcher = async () => { throw new Error('fetch failed') }
  await assert.rejects(call('jev_noul', { state: 's', instructions: 'i' }, { env: { JEV_API_KEY: 'k' }, fetcher }), /cannot reach api\.typesafe\.ai.*ask them to allow/)
})
