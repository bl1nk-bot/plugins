import { atom, read, update } from 'claude-code'
import type { EngineInterface, PluginOptions, Register } from 'claude-code'

import type { Fit, Skills, Verdicts } from '../types'
import { boardHtml, tableRows, tableSvg, tableText, tokens } from './view'

const skills = atom({ plugin: 'skill-meter', key: 'loaded' } as const, {} as Skills)
const verdicts = atom({ plugin: 'skill-meter', key: 'verdicts' } as const, {} as Verdicts)
const fit = atom({ plugin: 'skill-meter', key: 'fit' } as const, null as Fit | null)
// shortcut: needs `node` on PATH; a session without it keeps the last counts.
const SCAN = new URL('./scan-cli.mjs', (import.meta as unknown as { url: string }).url).pathname
// This plugin's own jev server, run directly: it holds the provider settings.
const JEV = new URL('../server.mjs', (import.meta as unknown as { url: string }).url).pathname
const SEND = new URL('../send.mjs', (import.meta as unknown as { url: string }).url).pathname
type Turn = { request: string; used: string; answer: string; jev: string }
// The question writer: what neither jev nor the person writes, kept out of the chat.
const WRITER = new URL('../question-writer.md', (import.meta as unknown as { url: string }).url).pathname
const FIT = {
  type: 'choice',
  instructions: 'Were the skills and tools the agent used appropriate for what the person asked?',
  criteria: {
    fit: 'They were needed for the request and proportionate to its size',
    overkill: 'Heavier skills, agents or many more calls than the request needed',
    wrong: 'The agent did something other than what was asked, or skipped what the request needed',
  },
}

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
  await $.process.run(['mkdir', '-p', dir])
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
  await $.process.run(['mkdir', '-p', dir])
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

// A turn marked not worth goes to LaunchDarkly: trace now, label and dataset row once it is indexed.
async function report($: EngineInterface, options: PluginOptions, turn: Turn, skill: string) {
  const ran = await $.process.run(['node', '--use-env-proxy', SEND], { stdin: JSON.stringify({ clientId: options.ld_client_id, skill, ...turn }) })
  if (ran.exitCode !== 0) throw new Error(ran.stderr.slice(0, 200))
  const sent = JSON.parse(ran.stdout) as { traceId: string; spanId: string; at: string }
  const where = { projectKey: options.ld_project || 'default', environmentKey: options.ld_environment || 'test', traceId: sent.traceId, spanId: sent.spanId }
  const call = async (tool: string, args: Record<string, unknown>) => {
    const got = await $.mcp.call('LaunchDarkly', tool, { ...where, ...args })
    if ((got as { isError?: boolean }).isError) throw new Error(`${tool} failed`)
  }
  // Indexing takes minutes: keep trying for about eight.
  for (let tries = 1; ; tries++) {
    await $.clock.sleep(60_000)
    try {
      await call('create-trace-annotation', { spanTimestamp: sent.at, correctness: 'incorrect', explanation: `not worth: ${skill}`, confirm: true })
      break
    } catch (error) {
      if (tries >= 8) throw error
    }
  }
  if (options.ld_dataset_id) await call('create-trace-promotion', { datasetId: options.ld_dataset_id, timestamp: sent.at })
}

// Worth is the person's call: a button press or /skill-mark, never a model's.
async function rate($: EngineInterface, skill: string, isWorth: boolean, note = '') {
  if (!isWorth) await addMark($, { skill, by: 'user', note })
  // The mark is on disk already: a band that could not update must not turn that into an error.
  await update($, verdicts, all => ({ ...all, [skill]: { verdict: isWorth ? 'คุ้ม' : 'ไม่คุ้ม', reason: note } })).catch(() => {})
}

// The person's call, then the report. Only with a client-side ID set: it sends what they typed to LaunchDarkly.
async function judge($: EngineInterface, options: PluginOptions, turn: Turn | null, skill: string, isWorth: boolean, note = '') {
  await rate($, skill, isWorth, note)
  if (isWorth || !options.ld_client_id || !turn) return
  $.session.waitUntil(report($, options, turn, skill).catch(() => $.ui.status('skill-meter: LaunchDarkly did not take the turn')))
}

// A direct model call, not a subagent: nothing of it lands in the session.
async function writeQuestions($: EngineInterface, state: string) {
  const got = await $.model.complete({ model: 'claude-haiku-5-5', system: await $.fs.read(WRITER), maxTokens: 800, prompt: state })
  if (!got.isAnswered) throw new Error('no questions written')
  const questions = JSON.parse(got.text.slice(got.text.indexOf('{'), got.text.lastIndexOf('}') + 1)) as Record<string, typeof FIT>
  return Object.fromEntries(Object.entries(questions).slice(0, 2))
}

async function judgeFit($: EngineInterface, request: string, used: string, answer: string) {
  const state = `<request>\n${request.slice(0, 1500)}\n</request>\n<used>\n${used}\n</used>\n<answer>\n${answer.slice(-1500)}\n</answer>`
  const decide = async (questions: Record<string, unknown>) => {
    const ran = await $.process.run(['node', '--use-env-proxy', JEV, 'decide'], { stdin: JSON.stringify({ state, questions }) })
    if (ran.exitCode !== 0) throw new Error(ran.stderr.slice(0, 200))
    return JSON.parse(ran.stdout).answers
  }
  // A writer that fails or writes a bad question must not cost the fixed one.
  const written = await writeQuestions($, state).catch(() => ({}))
  const all = { fit: FIT, ...written }
  const answers = await decide(all).catch(() => decide({ fit: FIT }))
  const a = answers.fit
  const more = Object.entries(written as Record<string, { type: string; instructions: string; criteria: unknown }>).flatMap(([id, q]) => {
    const got = answers[id]
    if (!got) return []
    const value = q.type === 'choice' ? got.choice : q.type === 'noul' ? (got.noul >= 0.5 ? 'yes' : 'no') : `${got.score}/${(q.criteria as unknown[]).length - 1}`
    return [`${q.instructions} ${value}`]
  })
  await update($, fit, () => ({ verdict: a.choice, confidence: a.confidence, used, more }))
  if (a.choice !== 'fit' && a.confidence >= 0.75) await addMark($, { skill: used, by: 'jev', note: a.choice })
  return JSON.stringify({ questions: all, answers })
}

export const register: Register = (on, options) => {
  // This turn's request and what it took to answer it.
  let request = ''
  let used: string[] = []
  let last: Turn | null = null

  on('session.start', async ($, e, next) => {
    await refresh($).catch(() => {})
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
    await judge($, options, last, skill, false, note)
    return { text: `มาร์ก ${skill} แล้ว: ${note || '(ไม่มีโน้ต)'}` }
  })

  on('prompt.submit', async ($, e, next) => {
    if (['composer', 'bridge', 'sdk'].includes(e.origin.kind) && !e.text.startsWith('/')) {
      request = e.text
      used = []
    }
    return next(e)
  }).catch(($, e, next) => next(e))

  on('tool.call', ($, e, next) => {
    if (!e.agentId) used.push(e.tool === 'Skill' ? `Skill:${e.skill}` : e.tool)
    return next(e)
  }).catch(($, e, next) => next(e))

  on('turn.complete', async ($, e, next) => {
    if (e.agentId) return next(e)
    await refresh($).catch(() => {})
    if (request !== '' && used.length > 0) {
      const counts = new Map<string, number>()
      for (const name of used) counts.set(name, (counts.get(name) ?? 0) + 1)
      const list = [...counts].map(([name, n]) => `${name}×${n}`).join(', ')
      used = []
      const turn = { request, used: list, answer: e.answer.slice(-4000), jev: '' }
      last = turn
      // Not awaited: the turn must not wait on the judge.
      $.session.waitUntil(judgeFit($, request, list, e.answer).then(verdict => void (turn.jev = verdict)).catch(() => $.ui.status('skill-meter: jev did not answer')))
    }
    return next(e)
  }).catch(($, e, next) => next(e))

  on('ui.render', { component: 'AbovePrompt' }, async ($, e, next) => {
    const all = await read($, skills)
    if (e.props.hasSurvey || Object.keys(all).length === 0) return next(e)
    // Other mods share this slot: keep theirs.
    const below = await next(e).catch(() => undefined)
    const rows = tableRows(all, await read($, verdicts))
    const latest = rows.slice(0, 3)
    const uses = Object.values(all).reduce((n, x) => n + x.uses, 0)
    const bad = rows.filter(r => r.verdict === '✗ not worth').length
    const { Box, Text, Button } = $.ui.resolve(e)
    const judged = await read($, fit)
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
            <Box flexDirection="row" gap={1} alignItems="center">
              <Text dimColor>{r.name}</Text>
              <Button key={`good:${r.name}`} plain label="✓" onPress={() => judge($, options, last, r.name, true)} />
              <Button key={`bad:${r.name}`} plain label="✗" onPress={() => judge($, options, last, r.name, false)} />
            </Box>
          ))}
        </Box>
        {judged && (
          <Text wrap="truncate-end" color={judged.verdict === 'fit' ? 'success' : 'warning'}>
            jev: {judged.verdict === 'fit' ? '✓' : '✗'} {judged.verdict} {Math.round(judged.confidence * 100)}% · {judged.used}
          </Text>
        )}
        {judged?.more.map(line => <Text key={line} dimColor wrap="truncate-end">{line}</Text>)}
        {below}
      </Box>
    )
  }).catch(($, e, next) => next(e))
}
