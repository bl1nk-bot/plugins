#!/usr/bin/env node
// The jev_* decision tools (after claude-jev / OpenJev, MIT) as a dependency-free stdio MCP server, with a choice of
// who hosts the jev model. Every provider here runs jev itself: no chat model stands in for it.
// shortcut: one attempt, 30 s timeout; add retries if 429s show up.
import { realpathSync } from 'node:fs'
import { createInterface } from 'node:readline'
import { fileURLToPath } from 'node:url'

const MAX_STATE = 60000
const MAX_QUESTIONS = 32
const THRESHOLD = { choice: 0.75, noul: 0.75, score: 0.65 }

// An option the person left empty can arrive as the literal placeholder.
const set = value => (value && !value.startsWith('${') ? value.trim() : '')

// Read by the agent: it has to carry the question to the person.
const ASK = 'Tell the person it is missing and ask them to set it: /plugin configure skill-meter@bl1nk-plugins, an environment variable, or env in .mcp.json. Never ask for the value in chat.'

export function config(env = process.env) {
  // The plugin's own setting wins over the variable of the same name.
  const get = name => set(env[`JEV_OPTION_${name}`]) || set(env[`JEV_${name}`])
  const key = get('API_KEY')
  const base = get('BASE_URL')
  const provider = get('PROVIDER') || (!key && env.NEON_AI_GATEWAY_TOKEN ? 'neon' : 'typesafe')
  const preset = {
    neon: {
      url: env.NEON_AI_GATEWAY_BASE_URL ? `${env.NEON_AI_GATEWAY_BASE_URL.replace(/\/+$/, '')}/typesafe/v1/systemone` : '',
      model: 'typesafeai-jev-1-16-0',
      key: env.NEON_AI_GATEWAY_TOKEN,
    },
    typesafe: { url: 'https://api.typesafe.ai/v1/systemone', model: 'jev-latest' },
    custom: { url: '', model: 'jev-latest' },
  }[provider]
  if (!preset) throw new Error(`unknown provider "${provider}"; use neon, typesafe or custom`)
  const found = { provider, url: base || preset.url, model: get('MODEL') || preset.model, key: key || preset.key || '' }
  if (!found.url) throw new Error(`jev has no endpoint for provider "${provider}". ${ASK} Variable: ${provider === 'neon' ? 'NEON_AI_GATEWAY_BASE_URL' : 'JEV_BASE_URL'}, or plugin setting base_url.`)
  if (!found.key) throw new Error(`jev has no API key for provider "${provider}". ${ASK} Variable: ${provider === 'neon' ? 'NEON_AI_GATEWAY_TOKEN' : 'JEV_API_KEY'}, or plugin setting api_key.`)
  return found
}

function check(questions) {
  const ids = Object.keys(questions)
  if (ids.length === 0 || ids.length > MAX_QUESTIONS) throw new Error(`questions: 1 to ${MAX_QUESTIONS} per call`)
  for (const [id, q] of Object.entries(questions)) {
    if (typeof q?.instructions !== 'string' || !q.instructions.trim()) throw new Error(`${id}: instructions required`)
    if (q.type === 'choice' && !(q.criteria && !Array.isArray(q.criteria) && Object.keys(q.criteria).length >= 2)) throw new Error(`${id}: choice needs 2+ options`)
    if (q.type === 'score' && !(Array.isArray(q.criteria) && q.criteria.length >= 2)) throw new Error(`${id}: score needs 2+ levels`)
    if (!['choice', 'noul', 'score'].includes(q.type)) throw new Error(`${id}: unknown type "${q.type}"`)
  }
}

export async function decide(state, questions, { env = process.env, fetcher = fetch } = {}) {
  check(questions)
  const text = typeof state === 'string' ? state : JSON.stringify(state)
  if (!text?.trim() || text.length > MAX_STATE) throw new Error(`state must be 1 to ${MAX_STATE} characters`)
  const c = config(env)
  const unreachable = error => {
    throw new Error(`cannot reach ${new URL(c.url).host} (${error.cause?.code ?? error.message}). Tell the person and ask them to allow this host on the machine or environment; do not open it yourself.`)
  }
  const res = await fetcher(c.url, {
    method: 'POST',
    headers: { 'content-type': 'application/json', authorization: `Bearer ${c.key}` },
    body: JSON.stringify({ model: c.model, state, questions }),
    signal: AbortSignal.timeout(30000),
  }).catch(unreachable)
  if (!res.ok) throw new Error(`${c.provider} ${res.status}: ${(await res.text()).slice(0, 300)}`)
  const json = await res.json()
  if (!json.answers) throw new Error(`${c.provider}: no answers in the response`)
  const gated = Object.fromEntries(
    Object.entries(json.answers).map(([id, a]) => {
      const confidence = a.confidence ?? Math.max(a.noul, 1 - a.noul)
      return [id, { confidence, action: confidence >= THRESHOLD[questions[id]?.type] ? 'auto' : 'escalate' }]
    }),
  )
  return { provider: c.provider, model: json.model ?? c.model, answers: json.answers, gated, usage: json.usage }
}

const str = { type: 'string' }
const tool = (name, description, properties, required) => ({ name, description, inputSchema: { type: 'object', properties, required } })
const TOOLS = [
  tool('jev_choice', 'Pick one option. criteria is a JSON object: option -> what it means.', { state: str, instructions: str, criteria: str }, ['state', 'instructions', 'criteria']),
  tool('jev_noul', 'Yes or no, as a probability.', { state: str, instructions: str, true_desc: str, false_desc: str }, ['state', 'instructions']),
  tool('jev_score', 'Rate on ordered levels. criteria is a JSON array of level descriptions.', { state: str, instructions: str, criteria: str }, ['state', 'instructions', 'criteria']),
  tool('jev_ask', 'Several questions on one state. questions is a JSON object: id -> {type, instructions, criteria}.', { state: str, questions: str }, ['state', 'questions']),
  tool('jev_doctor', 'Check that the configured provider answers.', {}, []),
]

export async function call(name, args, options) {
  if (name === 'jev_ask') return decide(args.state, JSON.parse(args.questions), options)
  if (name === 'jev_doctor') return decide('Payouts have been failing for 3 days, help!', { urgent: { type: 'noul', instructions: 'Is this urgent?' } }, options)
  const type = { jev_choice: 'choice', jev_noul: 'noul', jev_score: 'score' }[name]
  if (!type) throw new Error(`unknown tool ${name}`)
  const criteria = type === 'noul' ? { true: args.true_desc, false: args.false_desc } : JSON.parse(args.criteria)
  return decide(args.state, { q: { type, instructions: args.instructions, criteria } }, options)
}

async function handle({ id, method, params }, tools, run, resources, instructions) {
  if (id === undefined) return // notifications need no answer
  const reply = body => process.stdout.write(`${JSON.stringify({ jsonrpc: '2.0', id, ...body })}\n`)
  if (method === 'initialize') return reply({ result: { protocolVersion: params.protocolVersion, capabilities: { tools: {}, ...(resources.length > 0 && { resources: {} }) }, serverInfo: { name: 'jev-multi', version: '0.1.0' }, instructions } })
  if (method === 'ping') return reply({ result: {} })
  if (method === 'resources/list') return reply({ result: { resources: resources.map(({ text, ...about }) => about) } })
  if (method === 'resources/read') {
    const found = resources.find(r => r.uri === params.uri)
    return reply(found ? { result: { contents: [found] } } : { error: { code: -32002, message: 'resource not found' } })
  }
  if (method === 'tools/list') return reply({ result: { tools } })
  if (method !== 'tools/call') return reply({ error: { code: -32601, message: 'method not found' } })
  try {
    const result = await run(params.name, params.arguments ?? {})
    reply({ result: { content: [{ type: 'text', text: JSON.stringify(result, null, 2) }] } })
  } catch (error) {
    reply({ result: { content: [{ type: 'text', text: error.message }], isError: true } })
  }
}

export function serve(tools, run, resources = [], instructions) {
  createInterface({ input: process.stdin }).on('line', line => {
    let message
    try {
      message = JSON.parse(line)
    } catch {
      return
    }
    handle(message, tools, run, resources, instructions)
  })
}

const isMain = process.argv[1] && realpathSync(process.argv[1]) === realpathSync(fileURLToPath(import.meta.url))

if (isMain) serve(TOOLS, call)
