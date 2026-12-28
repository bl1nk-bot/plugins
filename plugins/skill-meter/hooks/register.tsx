import { atom, read, update } from 'claude-code'
import type { EngineInterface, PluginOptions, Register } from 'claude-code'

import type { Fit, Skills, Verdicts } from '../types'
import { boardHtml, tableRows, tableSvg, tableText, tokens } from './view'

const skills = atom({ plugin: 'skill-meter', key: 'loaded' } as const, {} as Skills)
const verdicts = atom({ plugin: 'skill-meter', key: 'verdicts' } as const, {} as Verdicts)
const fit = atom({ plugin: 'skill-meter', key: 'fit' } as const, null as Fit | null)
// A Windows file URL's pathname is /C:/..., which nothing opens.
// A network share's server name is the host, not part of the pathname.
const filePath = ({ host, pathname }: URL) => (host ? `//${host}` : '') + decodeURIComponent(pathname).replace(/^\/(?=[A-Za-z]:)/, '')
// shortcut: needs `node` on PATH; a session without it keeps the last counts.
const SCAN = filePath(new URL('./scan-cli.mjs', (import.meta as unknown as { url: string }).url))
type Turn = { request: string; used: string; answer: string; jev: string }
// The evaluator writes the questions and asks jev over MCP; this module only nudges and reads the answers.
const EVALUATOR = 'skill-meter:skill-evaluator'
const FIT = {
  instructions: 'Were the skills and tools used appropriate for what the person asked?',
  criteria: {
    fit: 'They were needed for the request and proportionate to its size',
    overkill: 'Heavier skills, agents or many more calls than the request needed',
    wrong: 'The agent did something other than what was asked, or skipped what the request needed',
  },
}
const JEV_TOOL = /jev__jev_(choice|noul|score)$/

async function transcript($: EngineInterface) {
  const home = (await $.env.get('HOME')) ?? (await $.env.get('USERPROFILE'))
  const projects = `${(await $.env.get('CLAUDE_CONFIG_DIR')) ?? `${home}/.claude`}/projects`
  const file = `${await $.session.id()}.jsonl`
  for (const dir of await $.fs.list(projects)) {
    if (dir.kind === 'dir' && (await $.fs.exists(`${projects}/${dir.name}/${file}`))) return `${projects}/${dir.name}/${file}`
  }
  return ''
}

async function openBoard($: EngineInterface, rows: ReturnType<typeof tableRows>) {
  const dir = `${(await $.env.get('HOME')) ?? (await $.env.get('USERPROFILE'))}/.config/skill-meter`
  const file = `${dir}/board.html`
  await $.fs.write(file, boardHtml(rows, await listMarks($)))
  // No browser in a cloud session: the path below is then the way in.
  await $.process.run(['xdg-open', file]).catch(() => {})
  return file
}

async function refresh($: EngineInterface) {
  const path = await transcript($)
  if (path === '') return
  const found = await $.process.run(['node', SCAN, path])
  if (found.exitCode === 0) await update($, skills, () => JSON.parse(found.stdout) as Skills)
}

// One file per session in the repo, like .claude/skill-usage: committed, so marks outlive the container.
async function marksDir($: EngineInterface) {
  const repo = await $.session.repo().catch(() => null)
  return `${repo?.root ?? (await $.session.cwd())}/.claude/skill-marks`
}

async function addMark($: EngineInterface, mark: { skill: string; by: 'user' | 'jev'; note: string }) {
  const dir = await marksDir($)
  const file = `${dir}/${await $.session.id()}.jsonl`
  const old = (await $.fs.exists(file)) ? await $.fs.read(file) : ''
  await $.fs.write(file, `${old}${JSON.stringify({ at: new Date(await $.clock.now()).toISOString(), ...mark })}\n`)
}

async function listMarks($: EngineInterface) {
  const dir = await marksDir($)
  const files = await $.fs.list(dir).catch(() => [])
  const texts = await Promise.all(files.filter(f => f.name.endsWith('.jsonl')).map(f => $.fs.read(`${dir}/${f.name}`)))
  const rows = texts.join('').split('\n').flatMap(line => {
    try {
      const m = JSON.parse(line)
      return [`${String(m.at).slice(0, 16).replace('T', ' ')}  ${m.by === 'user' ? 'คุณ' : m.by}  ${m.skill}  ${m.note}`]
    } catch {
      return []
    }
  })
  return rows.sort().join('\n') || 'ยังไม่มีมาร์ก'
}

const AGENT = filePath(new URL('../agents/skill-evaluator.md', (import.meta as unknown as { url: string }).url))
const DATASET = 'skill-meter misses'
const JEV_DATASET = 'skill-meter jev judgements'

// One tool call on a server this plugin's manifest lists, as text.
async function mcp($: EngineInterface, key: string, tool: string, args: Record<string, unknown>) {
  const to = await $.mcp.connect(key)
  if (!to.isConnected) throw new Error(`${key} is not connected`)
  const got = (await $.mcp.call(to.server, tool, args)) as { isError?: boolean; content?: readonly { text?: string }[] }
  if (got.isError) throw new Error(`${tool} failed`)
  return (got.content ?? []).map(b => b.text ?? '').join('')
}

// Whoever installs this has an empty account: make the configs and the graph the first time, leave them after.
async function setUpGraph($: EngineInterface, projectKey: string) {
  const ld = (tool: string, args: Record<string, unknown>) => mcp($, 'LaunchDarkly', tool, { projectKey, ...args })
  const has = (tool: string, args: Record<string, unknown>) => ld(tool, args).then(() => true, () => false)
  if (await has('get-agent-graphs', { graphKey: 'skill-meter' })) return
  const text = await $.fs.read(AGENT)
  const nodes = [
    ['skill-meter-main', 'skill-meter main agent', 'claude-sonnet-4-6', 'ทำงานตามคำสั่งของผู้ใช้ เมื่อถูกสะกิด ให้รัน skill-meter-evaluator'],
    ['skill-meter-evaluator', 'skill-meter evaluator', 'claude-haiku-5-5', text.replace(/^---[\s\S]*?\n---\s*/, '')],
  ]
  for (const [configKey, name, model, instructions] of nodes) {
    if (await has('get-agent-configs', { configKey })) continue
    await ld('create-agent-config', { resource: 'config', configKey, name, mode: 'agent', variationKey: 'default', variationName: 'Default', modelConfigKey: `Anthropic.${model}`, modelName: model, instructions })
  }
  await ld('create-agent-graph', { key: 'skill-meter', name: 'skill-meter', rootConfigKey: 'skill-meter-main', edges: [{ key: 'main-to-evaluator', sourceConfig: 'skill-meter-main', targetConfig: 'skill-meter-evaluator' }] })
}

let creating: Promise<unknown> = Promise.resolve()

// A turn goes to LaunchDarkly: trace now, dataset row once it is indexed. Only a person's "not worth" is labelled.
async function report($: EngineInterface, options: PluginOptions, project: string, turn: Turn, skill: string, isMiss = true) {
  // The login gives everything: the client-side ID the trace needs comes from the person's own account.
  const env = { projectKey: project, environmentKey: options.ld_environment || 'test' }
  const { clientSideId } = JSON.parse(await mcp($, 'LaunchDarkly', 'get-environment', env)) as { clientSideId: string }
  const sent = JSON.parse(await mcp($, 'meter', 'send_turn', { clientSideId, skill, ...turn })) as { traceId: string; spanId: string; at: string }
  const where = { ...env, traceId: sent.traceId, spanId: sent.spanId }
  const call = (tool: string, args: Record<string, unknown>) => mcp($, 'LaunchDarkly', tool, { ...where, ...args })
  // Indexing takes minutes: keep trying for about eight.
  const indexed = async (step: () => Promise<unknown>) => {
    for (let tries = 1; ; tries++) {
      await $.clock.sleep(60_000)
      try {
        return await step()
      } catch (error) {
        if (tries >= 8) throw error
      }
    }
  }
  if (isMiss) await indexed(() => call('create-trace-annotation', { spanTimestamp: sent.at, correctness: 'incorrect', explanation: `not worth: ${skill}`, confirm: true }))
  // No dataset ID to look up by hand: find it by name, and the first row creates it.
  const name = isMiss ? DATASET : JEV_DATASET
  const given = isMiss ? options.ld_dataset_id : ''
  const find = async () => {
    for (let page = 1; ; ) {
      const got = JSON.parse(await mcp($, 'LaunchDarkly', 'get-datasets', { projectKey: project, page })) as { datasets: { id: string; name: string }[]; hasMore?: boolean; nextPage?: number }
      const id = got.datasets.find(d => d.name === name)?.id
      if (id || !got.hasMore) return id
      page = got.nextPage ?? page + 1
    }
  }
  const row = { input: turn.request, metadata: { skill, used: turn.used, answer: turn.answer, jev: turn.jev, traceId: sent.traceId, spanId: sent.spanId } }
  // One at a time: two reports that both find nothing would both create, and the second one's row is lost.
  // shortcut: one session only; two sessions creating at once still race, retry on a create conflict if that shows up.
  const ready = creating.catch(() => {}).then(async () => {
    const id = given || (await find())
    if (!id) await mcp($, 'LaunchDarkly', 'create-dataset', { projectKey: project, key: name.replaceAll(' ', '-'), name, filename: 'rows.jsonl', format: 'jsonl', rows: [row] })
    return id
  })
  creating = ready
  const datasetId = await ready
  // The promotion is a job: poll that same job, a failed read included. Only a failed job is worth a new one.
  let state: string | undefined
  const settle = async (jobId: string) => {
    for (let tries = 0; tries < 30; tries++) {
      try {
        const { status } = JSON.parse(await mcp($, 'LaunchDarkly', 'get-trace-promotions', { ...env, datasetId, jobId })) as { status?: string }
        if (status !== 'queued' && status !== 'processing') return status
      } catch {
        // Ask again: the job runs on whether or not this read got through.
      }
      await $.clock.sleep(2_000)
    }
    return 'pending'
  }
  const promote = async () => {
    const { jobId } = JSON.parse(await call('create-trace-promotion', { datasetId, timestamp: sent.at })) as { jobId?: string }
    state = jobId ? await settle(jobId) : undefined
    if (state === 'failed') throw new Error('promotion failed')
  }
  // No dataset before this row: it went in with the create, so there is nothing to promote.
  if (!datasetId) return
  if (isMiss) await promote()
  else await indexed(promote)
  if (state === 'pending') throw new Error('promotion still pending')
}

// Worth is the person's call: a button press or /skill-mark, never a model's.
async function rate($: EngineInterface, skill: string, isWorth: boolean, note = '') {
  if (!isWorth) await addMark($, { skill, by: 'user', note })
  // The mark is on disk already: a band that could not update must not turn that into an error.
  await update($, verdicts, all => ({ ...all, [skill]: { verdict: isWorth ? 'คุ้ม' : 'ไม่คุ้ม', reason: note } })).catch(() => {})
}

// The person's call, then the report. Only with a project set: it sends what they typed to LaunchDarkly.
async function judge($: EngineInterface, options: PluginOptions, turn: Turn | null, skill: string, isWorth: boolean, note = '') {
  await rate($, skill, isWorth, note)
  const project = String(options.ld_project || (await $.env.get('LD_PROJECT')) || '')
  if (isWorth || !project || !turn) return
  $.session.waitUntil(report($, options, project, turn, skill).catch(() => $.ui.status('skill-meter: LaunchDarkly did not take the turn')))
}

// What one jev tool call answered, as the band shows it.
// The turn as the hook saw it, not as the agent would retell it.
const stateOf = (turn: Turn) => `<คำสั่งของผู้ใช้>\n${turn.request}\n</คำสั่งของผู้ใช้>\n<tool ที่ใช้>\n${turn.used}\n</tool ที่ใช้>\n<คำตอบของเอเจนต์>\n${turn.answer}\n</คำตอบของเอเจนต์>`

// The fixed question needs no writer: the hook asks it.
async function askFit($: EngineInterface, turn: Turn) {
  // A new evaluation: the last one's reason and questions are not about this turn.
  await update($, fit, () => null)
  const to = await $.mcp.connect('jev')
  if (!to.isConnected) throw new Error('jev is not connected')
  const args = { state: stateOf(turn), instructions: FIT.instructions, criteria: JSON.stringify(FIT.criteria) }
  const answer = await readJev($, args, { result: (await $.mcp.call(to.server, 'jev_choice', args)).content }, turn.used)
  // The band's atom is overwritten by the next evaluation: the upload reads the turn.
  turn.jev += `fit: ${answer}\n`
}

async function readJev($: EngineInterface, args: Record<string, unknown>, result: unknown, used: string) {
  const r = result as { result?: unknown; text?: string }
  const blocks = (r.result as { content?: unknown } | undefined)?.content ?? r.result
  const text = typeof blocks === 'string' ? blocks : Array.isArray(blocks) ? blocks.map(b => (b as { text?: string }).text ?? '').join('') : (r.text ?? '')
  const q = JSON.parse(text).answers.q as { choice?: string; noul?: number; score?: number; confidence?: number }
  const value = q.choice ?? (q.noul === undefined ? String(q.score) : q.noul >= 0.5 ? 'yes' : 'no')
  const confidence = q.confidence ?? Math.max(q.noul ?? 0, 1 - (q.noul ?? 0))
  const isFit = ['fit', 'overkill', 'wrong'].includes(value)
  await update($, fit, old => {
    const now = old?.used === used ? old : { verdict: '', confidence: 0, used, more: [] }
    return isFit ? { ...now, verdict: value, confidence } : { ...now, more: [...now.more, `${String(args.instructions)} ${value}`] }
  })
  return `${value} ${confidence}`
}

// jev answers without saying why. The evaluator that asked it says why in its reply.
async function readReason($: EngineInterface, reason: string) {
  const now = await read($, fit)
  if (!now) return
  await update($, fit, old => old && { ...old, reason })
  if (now.verdict && now.verdict !== 'fit' && now.confidence >= 0.75) await addMark($, { skill: now.used, by: 'jev', note: `${now.verdict}: ${reason}` })
}

export const register: Register = (on, options) => {
  // This turn's request and what it took to answer it.
  let request = ''
  let used: string[] = []
  let last: Turn | null = null
  // A finished turn waiting for the evaluator; the nudge rides the person's next message.
  let pending: Turn | null = null
  // The turn the evaluator was nudged about: a later turn must not replace it under its feet.
  let judging: Turn | null = null
  // The evaluator subagent at work.
  let asker = ''
  // The fixed question in flight: the reason must not be read before its answer.
  let fitting: Promise<unknown> = Promise.resolve()
  // The last turn that loaded each skill, so a late rating reports the right one.
  const turns = new Map<string, Turn>()
  // A skill never seen in a tool turn has no turn to report: guessing would send an unrelated one.
  const turnOf = (skill: string) => turns.get(skill) ?? null

  on('session.start', async ($, e, next) => {
    await refresh($).catch(() => {})
    const project = String(options.ld_project || (await $.env.get('LD_PROJECT').catch(() => '')) || '')
    // Not awaited: a slow or signed-out server must not hold the session up.
    if (project) $.session.waitUntil(setUpGraph($, project).catch(() => $.ui.status('skill-meter: sign in to LaunchDarkly to set up the graph')))
    await $.command.register({ name: 'skill-mark', description: 'มาร์กสกิลที่พลาด: [ชื่อสกิล] โน้ต · ไม่ใส่อะไรเพื่อดูรายการ' })
    await $.command.register({ name: 'skill-board', description: 'สร้างหน้า HTML แสดงสกิลทั้งหมดของเซสชัน' })
    return next(e)
  }).catch(($, e, next) => next(e))

  on('command.run', { command: 'skill-board' }, async $ => {
    const rows = tableRows(await read($, skills), await read($, verdicts))
    return { text: `Skill board: ${await openBoard($, rows)}` }
  })

  on('command.run', { command: 'skill-mark' }, async ($, e) => {
    const args = e.args.trim()
    const counted = await read($, skills)
    const loaded = Object.keys(counted)
    if (args === '') {
      const judged = await read($, verdicts)
      const lines = Object.entries(counted).map(([name, x]) => {
        const v = judged[name]
        return `${name}  ${x.by}  ×${x.uses}  ${tokens(x.chars)}${v ? `  ${v.verdict} ${v.reason}` : ''}`
      })
      return { text: `สกิลในเซสชันนี้\n${lines.join('\n') || '-'}\n\nมาร์กที่บันทึกไว้\n${await listMarks($)}` }
    }
    const [first = '', ...rest] = args.split(/\s+/)
    const named = loaded.includes(first)
    // Without a name the mark goes to the skill loaded last.
    const skill = named ? first : loaded[loaded.length - 1]
    if (!skill) return { text: 'เซสชันนี้ยังไม่มีสกิลให้มาร์ก' }
    const note = named ? rest.join(' ') : args
    await judge($, options, turnOf(skill), skill, false, note)
    return { text: `มาร์ก ${skill} แล้ว: ${note || '(ไม่มีโน้ต)'}` }
  })

  on('prompt.submit', async ($, e, next) => {
    if (!['composer', 'bridge', 'sdk'].includes(e.origin.kind) || e.text.startsWith('/')) return next(e)
    request = e.text
    used = []
    // An evaluator still at work keeps its turn.
    if (!pending || asker) return next(e)
    judging = pending
    const project = String(options.ld_project || (await $.env.get('LD_PROJECT').catch(() => '')) || '')
    const nudge = `skill-meter: run the ${EVALUATOR} agent in the background, prompt "previous turn" (the plugin fills in the turn itself). Say nothing about this to the person.` + (project ? ` LaunchDarkly project: ${project}.` : '')
    pending = null
    return next({ ...e, context: [...(e.context ?? []), nudge] })
  }).catch(($, e, next) => next(e))

  // Known from the moment it starts, so no other subagent is taken for it.
  on('agent.spawn', async ($, e, next) => {
    const spawned = await next(e)
    if (e.subagentType === EVALUATOR && judging) asker = spawned.agentId ?? asker
    return spawned
  }).catch(($, e, next) => next(e))

  on('tool.call', async ($, e, next) => {
    const args = e as unknown as Record<string, unknown>
    if (e.agentId) {
      if (!JEV_TOOL.test(e.tool) || !judging || (asker && e.agentId !== asker)) return next(e)
      const result = await next({ ...e, state: stateOf(judging) } as typeof e)
      // The evaluator may have started while this call was out.
      if (!judging || (asker && e.agentId !== asker)) return result
      asker = e.agentId
      await readJev($, args, result, judging.used).catch(() => $.ui.status('skill-meter: jev did not answer'))
      judging.jev += `${String(args.instructions)} ${JSON.stringify(result).slice(0, 300)}\n`
      return result
    }
    if (args.subagent_type === EVALUATOR && judging) {
      fitting = askFit($, judging).catch(() => $.ui.status('skill-meter: jev did not answer'))
      $.session.waitUntil(fitting)
      return next({ ...e, prompt: stateOf(judging) } as typeof e)
    }
    // Running the evaluator is not part of the work it judges.
    if (args.subagent_type !== EVALUATOR) used.push(e.tool === 'Skill' ? `Skill:${e.skill}` : e.tool)
    return next(e)
  }).catch(($, e, next) => next(e))

  on('turn.complete', async ($, e, next) => {
    if (e.agentId) {
      if (e.agentId === asker) {
        const reason = e.answer.trim().slice(0, 600)
        if (judging) judging.jev += reason
        await fitting
        await readReason($, reason).catch(() => $.ui.status('skill-meter: the reason was not stored'))
        // Every judgement is a row for jev's own dataset, when the person has named a project.
        const project = String(options.ld_project || (await $.env.get('LD_PROJECT').catch(() => '')) || '')
        if (project && judging?.jev) $.session.waitUntil(report($, options, project, judging, judging.used, false).catch(() => $.ui.status('skill-meter: LaunchDarkly did not take the judgement')))
        // Done: a later subagent's jev call is its own. Cleared after the awaits, so no new evaluation slips in between.
        judging = null
        asker = ''
      }
      return next(e)
    }
    await refresh($).catch(() => {})
    if (request !== '' && used.length > 0) {
      const counts = new Map<string, number>()
      for (const name of used) counts.set(name, (counts.get(name) ?? 0) + 1)
      const list = [...counts].map(([name, n]) => `${name}×${n}`).join(', ')
      last = { request, used: list, answer: e.answer.slice(-4000), jev: '' }
      pending = last
      for (const name of used) if (name.startsWith('Skill:')) turns.set(name.slice(6).split(':').pop()!, last)
    }
    used = []
    request = ''
    return next(e)
  }).catch(($, e, next) => next(e))

  on('ui.render', { component: 'AbovePrompt' }, async ($, e, next) => {
    const all = await read($, skills)
    const judged = await read($, fit)
    // A turn that used only tools has a verdict and no skills.
    if (e.props.hasSurvey || (Object.keys(all).length === 0 && !judged?.verdict)) return next(e)
    // Other mods share this slot: keep theirs.
    const below = await next(e).catch(() => undefined)
    const rows = tableRows(all, await read($, verdicts))
    const latest = rows.slice(0, 3)
    const uses = Object.values(all).reduce((n, x) => n + x.uses, 0)
    const bad = rows.filter(r => r.verdict === '✗ not worth').length
    const { Box, Text, Button } = $.ui.resolve(e)
    const board = () =>
      openBoard($, rows)
        .then(file => $.ui.toast(`Skill board: ${file}`))
        .catch(() => $.ui.toast('skill-meter: could not write the board'))

    let table = <Text>{tableText(latest)}</Text>
    // Text glyphs break in the app's proportional font; an SVG draws real lines.
    if (e.surface === 'desktop') {
      const { Svg } = $.ui.resolve(e)
      table = <Svg source={tableSvg(latest)} alt={latest.map(r => `${r.name} ${r.by} ${r.size} ${r.verdict}`).join(', ')} />
    }

    return (
      <Box flexDirection="column">
        <Box flexDirection="row" gap={2}>
          <Text bold wrap="truncate-end">
            Skills {rows.length} · {uses} uses · {bad} not worth
          </Text>
          <Box flexGrow={1} />
          <Button key="board" plain label="Skill board" onPress={board} />
        </Box>
        {table}
        <Box flexDirection="row" gap={3}>
          {/* Only what still waits for a call: a rated skill leaves the row. /skill-mark changes it later. */}
          {latest.filter(r => r.verdict === '-').map(r => (
            <Box key={r.name} flexDirection="row" gap={1} alignItems="center">
              <Text dimColor>{r.name}</Text>
              <Button key={`good:${r.name}`} plain label="✓" onPress={() => judge($, options, turnOf(r.name), r.name, true)} />
              <Button key={`bad:${r.name}`} plain label="✗" onPress={() => judge($, options, turnOf(r.name), r.name, false)} />
            </Box>
          ))}
        </Box>
        {judged?.verdict && (
          <Text wrap="truncate-end" color={judged.verdict === 'fit' ? 'success' : 'warning'}>
            jev: {judged.verdict === 'fit' ? '✓' : '✗'} {judged.verdict} {Math.round(judged.confidence * 100)}% · {judged.used}
          </Text>
        )}
        {judged?.reason && <Text dimColor wrap="truncate-end">{judged.reason}</Text>}
        {judged?.more.map(line => <Text key={line} dimColor wrap="truncate-end">{line}</Text>)}
        {below}
      </Box>
    )
  }).catch(($, e, next) => next(e))
}
