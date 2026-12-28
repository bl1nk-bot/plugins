import { expect, test } from 'claude-code/testing'

import { scan } from './scan.mjs'

const BAND = { plugin: 'skill-meter', component: 'AbovePrompt', requestId: 'above', props: { hasSurvey: false, bodyColumns: 80 } }
const LOAD = JSON.stringify({ audit: { uses: 1, chars: 40, turn: 0, by: 'agent' } })

test('counts skills, who loaded them and what the turn used', () => {
  const load = (tool?: string) => JSON.stringify({ type: 'user', isMeta: true, sourceToolUseID: tool, message: { content: 'Base directory for this skill: /p/skills/audit\nbody' } })
  const said = JSON.stringify({ type: 'user', message: { content: 'next' } })
  const answer = (id: string) => JSON.stringify({ type: 'assistant', message: { id, usage: { input_tokens: 10, output_tokens: 5 } } })
  const found = scan([load('t1'), answer('a'), answer('a'), said, answer('b'), load(), answer('c'), 'not json'].join('\n'))

  expect(found.audit).toEqual({ uses: 2, chars: 102, turn: 30, by: 'you' })
})

test('the next message nudges the evaluator, and the jev answers it gets show', async ($, on) => {
  let context = ''
  let marks = ''
  on('env.get', () => ({ value: '/h' }))
  on('session.id', () => ({ value: 's' }))
  on('session.repo', () => ({ value: { root: '/r' } }) as never)
  on('clock.now', () => ({ value: 0 }))
  on('fs.list', () => ({ value: [] }) as never)
  on('fs.exists', () => ({ value: false }))
  on('fs.write', (_, e) => {
    marks += JSON.stringify(e)
    return { value: undefined } as never
  })
  on('process.run', () => ({ value: { exitCode: 0, stdout: '{}', stderr: '' } }) as never)
  on('prompt.submit', (_, e) => {
    context = JSON.stringify((e as { context?: string[] }).context ?? [])
    return { text: e.text } as never
  })
  const seen: string[] = []
  let release = () => {}
  const gate = new Promise<void>(done => (release = done))
  on('tool.call', async (_, e) => {
    seen.push(JSON.stringify(e))
    if ((e as { agentId?: string }).agentId === 'other') await gate
    return { result: JSON.stringify({ answers: { q: { choice: 'ok', confidence: 0.9 } } }) } as never
  })
  on('mcp.connect', () => ({ value: { isConnected: true, server: 'jev' } }) as never)
  on('mcp.call', () => ({ value: { content: [{ type: 'text', text: JSON.stringify({ answers: { q: { choice: 'overkill', confidence: 0.9 } } }) }] } }) as never)
  on('turn.complete', () => ({ text: '' }))
  on('agent.spawn', () => ({ model: 'm', agentId: 'a' }) as never)

  await $.prompt.submit({ text: 'บวกเลขให้หน่อย', origin: { kind: 'composer' } } as never)
  await $.tool.call({ tool: 'Bash', command: 'ls' })
  await $.turn.complete({ durationMs: 1, isAborted: false, turnId: 't', reason: 'answer', answer: 'done' })
  await $.prompt.submit({ text: 'ต่อ', origin: { kind: 'composer' } } as never)
  expect(context).toContain('skill-meter:skill-evaluator')
  await $.tool.call({ tool: 'Agent', subagent_type: 'skill-meter:skill-evaluator', prompt: 'previous turn' } as never)
  expect(seen.join()).toContain('บวกเลขให้หน่อย')
  expect(seen.join()).toContain('Bash×1')

  // A turn finished while the evaluator is still starting must not take its place, even if another subagent ends first.
  const early = $.tool.call({ tool: 'mcp__plugin_skill-meter_jev__jev_choice', agentId: 'other', instructions: 'x' } as never)
  await $.agent.spawn({ subagentType: 'skill-meter:skill-evaluator', prompt: 'p', description: 'd' } as never)
  release()
  await early
  await $.turn.complete({ durationMs: 1, isAborted: false, turnId: 'o', reason: 'answer', answer: 'x', agentId: 'other' } as never)
  await $.tool.call({ tool: 'Read', file_path: '/x' })
  await $.turn.complete({ durationMs: 1, isAborted: false, turnId: 't2', reason: 'answer', answer: 'done' })
  context = ''
  await $.prompt.submit({ text: 'อีกอัน', origin: { kind: 'composer' } } as never)
  expect(context).not.toContain('skill-meter:skill-evaluator')

  await $.tool.call({ tool: 'mcp__plugin_skill-meter_jev__jev_choice', agentId: 'a', instructions: 'fit?' } as never)
  await $.turn.complete({ durationMs: 1, isAborted: false, turnId: 'u', reason: 'answer', answer: 'ใช้เครื่องมือเกินงาน', agentId: 'a' } as never)
  expect(marks).toContain('overkill: ใช้เครื่องมือเกินงาน')
})

test('the person rates a skill with a button', async ($, on) => {
  on('env.get', () => ({ value: undefined }))
  const written: string[] = []
  on('session.repo', () => ({ value: { root: '/r' } }) as never)
  on('session.id', () => ({ value: 's' }))
  on('clock.now', () => ({ value: 0 }))
  on('process.run', () => ({ value: { exitCode: 0, stdout: '', stderr: '' } }) as never)
  on('fs.exists', () => ({ value: false }))
  on('fs.write', (_, e) => {
    written.push(JSON.stringify(e))
    return { value: undefined } as never
  })
  on('state.get', (_, e) => {
    const key = (e as { key: string }).key
    const value = key === 'loaded' ? { audit: { uses: 1, chars: 4, turn: 0, by: 'you' } } : key === 'verdicts' ? {} : null
    return { value: { value, version: 1 } }
  })
  on('ui.render', ($, e) => {
    const { Text } = $.ui.resolve(e)
    return <Text>engine</Text>
  })

  const ui = await $.ui.mount({ ...BAND, surface: 'desktop' } as never)
  await ui.press({ key: 'bad:audit' })
  expect(written.join()).toContain('audit')
  await ui.unmount()
})

test('the band is a table of the three latest skills', async ($, on) => {
  on('state.get', (_, e) => {
    if ((e as { key: string }).key === 'fit') return { value: { value: null, version: 1 } }
    const value = (e as { key: string }).key === 'verdicts'
      ? { delta: { verdict: 'ไม่คุ้ม', reason: 'ต้องทำใหม่' } }
      : { alpha: { uses: 1, chars: 4, turn: 0, by: 'you' }, beta: { uses: 1, chars: 4, turn: 0, by: 'you' }, gamma: { uses: 1, chars: 4, turn: 0, by: 'you' }, delta: { uses: 2, chars: 800, turn: 5000, by: 'agent' } }
    return { value: { value, version: 1 } }
  })
  on('ui.render', ($, e) => {
    const { Text } = $.ui.resolve(e)
    return <Text>engine</Text>
  })

  const ui = await $.ui.mount({ ...BAND, surface: 'terminal' } as never)
  const table = (await ui.find({ type: 'Text', text: /SKILL/ }))?.text ?? ''
  expect(table).toContain('┼')
  expect(table).toContain('✗ not worth')
  expect(table).toContain('beta')
  expect(table.includes('alpha')).toBe(false)
  await ui.unmount()

  const desk = await $.ui.mount({ ...BAND, surface: 'desktop' } as never)
  expect(await desk.find({ type: 'Svg' })).toBeDefined()
  await desk.unmount()
})

test('/skill-mark stores a note for a skill and lists it back', async ($, on) => {
  on('env.get', () => ({ value: undefined }))
  const files: Record<string, string> = {}
  on('state.get', (_, e) => {
    const key = (e as { key: string }).key
    const value = key === 'loaded' ? { audit: { uses: 1, chars: 4, turn: 0, by: 'you' } } : key === 'verdicts' ? {} : null
    return { value: { value, version: 1 } }
  })
  on('session.repo', () => ({ value: { root: '/r' } }) as never)
  on('session.id', () => ({ value: 's' }))
  on('clock.now', () => ({ value: 0 }))
  on('process.run', () => ({ value: { exitCode: 0, stdout: '', stderr: '' } }) as never)
  on('fs.exists', (_, e) => ({ value: (e as { path: string }).path in files }))
  on('fs.read', (_, e) => ({ value: files[(e as { path: string }).path] ?? '' }))
  on('fs.write', (_, e) => {
    const w = e as unknown as { path: string; text?: string; data?: string; content?: string }
    files[w.path] = w.text ?? w.data ?? w.content ?? ''
    return { value: undefined } as never
  })
  on('fs.list', () => ({ value: [{ name: 's.jsonl', kind: 'file' }] }) as never)
  const run = (args: string) => $.command.run({ command: 'skill-mark', args } as never) as Promise<{ text?: string }>

  expect((await run('audit ถามหลายรอบ')).text).toContain('มาร์ก audit แล้ว')
  expect((await run('ไม่จบ')).text).toContain('มาร์ก audit แล้ว')
  const list = (await run('')).text
  expect(list).toContain('ถามหลายรอบ')
  expect(list).toContain('ไม่จบ')
})

test('a rated skill has no buttons left', async ($, on) => {
  on('state.get', (_, e) => {
    const key = (e as { key: string }).key
    const value = key === 'loaded'
      ? { done: { uses: 1, chars: 4, turn: 0, by: 'you' }, open: { uses: 1, chars: 4, turn: 0, by: 'you' } }
      : key === 'verdicts' ? { done: { verdict: 'ไม่คุ้ม', reason: '' } } : null
    return { value: { value, version: 1 } }
  })
  on('ui.render', ($, e) => {
    const { Text } = $.ui.resolve(e)
    return <Text>engine</Text>
  })

  const ui = await $.ui.mount({ ...BAND, surface: 'desktop' } as never)
  expect(await ui.find({ key: 'bad:open' })).toBeDefined()
  expect(await ui.find({ key: 'bad:done' })).toBeUndefined()
  await ui.unmount()
})

test('a turn marked not worth is sent, labelled and added to the dataset', { options: { ld_project: 'default', ld_dataset_id: 'd' } }, async ($, on) => {
  let sent = ''
  const calls: string[] = []
  on('session.repo', () => ({ value: { root: '/r' } }) as never)
  on('session.id', () => ({ value: 's' }))
  on('env.get', () => ({ value: '/h' }))
  on('clock.now', () => ({ value: 0 }))
  on('clock.sleep', () => ({ value: undefined }) as never)
  on('fs.list', () => ({ value: [{ name: 'p', kind: 'dir' }] }) as never)
  on('fs.exists', (_, e) => ({ value: JSON.stringify(e).includes('s.jsonl') && !JSON.stringify(e).includes('skill-marks') }))
  on('fs.write', () => ({ value: undefined }) as never)
  on('process.run', (_, e) => {
    const run = e as unknown as { argv?: string[]; stdin?: string; options?: { stdin?: string } }
    const argv = run.argv ?? []
    const stdout = argv.some(a => a.endsWith('scan-cli.mjs')) ? LOAD : ''
    return { value: { exitCode: 0, stdout, stderr: '' } } as never
  })
  on('mcp.connect', (_, e) => ({ value: { isConnected: true, server: (e as unknown as { server: string }).server } }) as never)
  on('mcp.call', (_, e) => {
    const call = JSON.stringify(e)
    calls.push(call)
    if (call.includes('send_turn')) sent = call
    const text = JSON.stringify({ clientSideId: 'c', traceId: 't', spanId: 'p', at: '2026-01-01T00:00:00Z' })
    return { value: { content: [{ type: 'text', text }] } } as never
  })
  on('prompt.submit', (_, e) => ({ text: e.text }) as never)
  on('tool.call', () => ({ result: {} }) as never)
  on('turn.complete', () => ({ text: '' }))
  const wait = () => new Promise<void>(done => (globalThis as unknown as { setTimeout: (f: () => void, ms: number) => void }).setTimeout(done, 50))

  await $.prompt.submit({ text: 'ช่วยดูหน่อย', origin: { kind: 'composer' } } as never)
  await $.tool.call({ tool: 'Skill', skill: 'audit' } as never)
  await $.turn.complete({ durationMs: 1, isAborted: false, turnId: 't', reason: 'answer', answer: 'done' })
  await wait()
  await $.command.run({ command: 'skill-mark', args: 'โน้ต' } as never)
  await wait()

  expect(sent).toContain('ช่วยดูหน่อย')
  expect(calls.join()).toContain('get-environment')
  expect(calls.join()).toContain('create-trace-annotation')
  expect(calls.join()).toContain('create-trace-promotion')
})

test('a fresh account gets the configs and the graph on session start', { options: { ld_project: 'p' } }, async ($, on) => {
  const made: string[] = []
  on('env.get', () => ({ value: undefined }))
  on('fs.list', () => ({ value: [] }) as never)
  on('fs.exists', () => ({ value: false }))
  on('fs.read', () => ({ value: '---\nname: x\n---\nask questions' }))
  on('command.register', () => ({ value: undefined }) as never)
  on('session.start', () => ({ cwd: '/r' }) as never)
  on('mcp.connect', (_, e) => ({ value: { isConnected: true, server: (e as unknown as { server: string }).server } }) as never)
  on('mcp.call', (_, e) => {
    const call = JSON.stringify(e)
    if (call.includes('create-')) made.push(call)
    return { value: { content: [], isError: call.includes('get-agent') } } as never
  })

  await $.session.start({ source: 'startup', cwd: '/r' } as never)
  await new Promise<void>(done => (globalThis as unknown as { setTimeout: (f: () => void, ms: number) => void }).setTimeout(done, 50))

  expect(made.length).toBe(3)
  expect(made.join()).toContain('ask questions')
  expect(made.join()).not.toContain('name: x')
})

test('a jev judgement goes to the jev dataset with no label from the person', { options: { ld_project: 'default' } }, async ($, on) => {
  const calls: string[] = []
  on('session.repo', () => ({ value: { root: '/r' } }) as never)
  on('session.id', () => ({ value: 's' }))
  on('env.get', () => ({ value: '/h' }))
  on('clock.now', () => ({ value: 0 }))
  on('clock.sleep', () => ({ value: undefined }) as never)
  on('fs.list', () => ({ value: [] }) as never)
  on('fs.exists', () => ({ value: false }))
  on('fs.write', () => ({ value: undefined }) as never)
  on('process.run', () => ({ value: { exitCode: 0, stdout: '{}', stderr: '' } }) as never)
  on('mcp.connect', (_, e) => ({ value: { isConnected: true, server: (e as unknown as { server: string }).server } }) as never)
  on('mcp.call', (_, e) => {
    const call = JSON.stringify(e)
    calls.push(call)
    const text = JSON.stringify({ answers: { q: { choice: 'overkill', confidence: 0.9 } }, clientSideId: 'c', traceId: 't', spanId: 'p', at: '2026-01-01T00:00:00Z', datasets: [{ id: 'j1', name: 'skill-meter jev judgements' }] })
    return { value: { content: [{ type: 'text', text }] } } as never
  })
  on('prompt.submit', (_, e) => ({ text: e.text }) as never)
  on('tool.call', () => ({ result: {} }) as never)
  on('agent.spawn', () => ({ model: 'm', agentId: 'a' }) as never)
  on('turn.complete', () => ({ text: '' }))

  await $.prompt.submit({ text: 'บวกเลขให้หน่อย', origin: { kind: 'composer' } } as never)
  await $.tool.call({ tool: 'Bash', command: 'ls' })
  await $.turn.complete({ durationMs: 1, isAborted: false, turnId: 't', reason: 'answer', answer: 'done' })
  await $.prompt.submit({ text: 'ต่อ', origin: { kind: 'composer' } } as never)
  await $.tool.call({ tool: 'Agent', subagent_type: 'skill-meter:skill-evaluator', prompt: 'previous turn' } as never)
  await $.agent.spawn({ subagentType: 'skill-meter:skill-evaluator', prompt: 'p', description: 'd' } as never)
  await $.turn.complete({ durationMs: 1, isAborted: false, turnId: 'u', reason: 'answer', answer: 'เกินงาน', agentId: 'a' } as never)
  await new Promise<void>(done => (globalThis as unknown as { setTimeout: (f: () => void, ms: number) => void }).setTimeout(done, 100))

  const all = calls.join()
  const sent = calls.find(call => call.includes('send_turn')) ?? ''
  for (const part of ['บวกเลขให้หน่อย', 'Bash×1', 'done', 'fit: overkill 0.9', 'เกินงาน']) expect(sent).toContain(part)
  expect(all).toContain('create-trace-promotion')
  expect(all).toContain('j1')
  expect(all).not.toContain('create-trace-annotation')
})

test('a promotion job that fails is reported, not counted as sent', { options: { ld_project: 'default' } }, async ($, on) => {
  const calls: string[] = []
  let status = ''
  on('ui.status', (_, e) => ((status += JSON.stringify(e)), { value: undefined }) as never)
  on('session.repo', () => ({ value: { root: '/r' } }) as never)
  on('session.id', () => ({ value: 's' }))
  on('env.get', () => ({ value: '/h' }))
  on('clock.now', () => ({ value: 0 }))
  on('clock.sleep', () => ({ value: undefined }) as never)
  on('fs.list', () => ({ value: [] }) as never)
  on('fs.exists', () => ({ value: false }))
  on('fs.write', () => ({ value: undefined }) as never)
  on('process.run', () => ({ value: { exitCode: 0, stdout: '{}', stderr: '' } }) as never)
  on('mcp.connect', (_, e) => ({ value: { isConnected: true, server: (e as unknown as { server: string }).server } }) as never)
  on('mcp.call', (_, e) => {
    const call = JSON.stringify(e)
    calls.push(call)
    const text = JSON.stringify({ answers: { q: { choice: 'overkill', confidence: 0.9 } }, clientSideId: 'c', traceId: 't', spanId: 'p', at: '2026-01-01T00:00:00Z', jobId: 'k1', status: 'failed', datasets: [{ id: 'j1', name: 'skill-meter jev judgements' }] })
    return { value: { content: [{ type: 'text', text }] } } as never
  })
  on('prompt.submit', (_, e) => ({ text: e.text }) as never)
  on('tool.call', () => ({ result: {} }) as never)
  on('agent.spawn', () => ({ model: 'm', agentId: 'a' }) as never)
  on('turn.complete', () => ({ text: '' }))

  await $.prompt.submit({ text: 'บวกเลขให้หน่อย', origin: { kind: 'composer' } } as never)
  await $.tool.call({ tool: 'Bash', command: 'ls' })
  await $.turn.complete({ durationMs: 1, isAborted: false, turnId: 't', reason: 'answer', answer: 'done' })
  await $.prompt.submit({ text: 'ต่อ', origin: { kind: 'composer' } } as never)
  await $.tool.call({ tool: 'Agent', subagent_type: 'skill-meter:skill-evaluator', prompt: 'previous turn' } as never)
  await $.agent.spawn({ subagentType: 'skill-meter:skill-evaluator', prompt: 'p', description: 'd' } as never)
  await $.turn.complete({ durationMs: 1, isAborted: false, turnId: 'u', reason: 'answer', answer: 'เกินงาน', agentId: 'a' } as never)
  await new Promise<void>(done => (globalThis as unknown as { setTimeout: (f: () => void, ms: number) => void }).setTimeout(done, 100))

  expect(calls.join()).toContain('get-trace-promotions')
  expect(status).toContain('did not take the judgement')
})

// One evaluated turn with LaunchDarkly mocked. `status` answers each job poll; `datasets` is what the account has.
async function sendJudgement($: any, on: any, status: () => string, datasets = [{ id: 'j1', name: 'skill-meter jev judgements' }]) {
  const seen = { calls: [] as string[], status: '' }
  on('session.repo', () => ({ value: { root: '/r' } }))
  on('session.id', () => ({ value: 's' }))
  on('env.get', () => ({ value: '/h' }))
  on('clock.now', () => ({ value: 0 }))
  on('clock.sleep', () => ({ value: undefined }))
  on('fs.list', () => ({ value: [] }))
  on('fs.exists', () => ({ value: false }))
  on('fs.write', () => ({ value: undefined }))
  on('process.run', () => ({ value: { exitCode: 0, stdout: '{}', stderr: '' } }))
  on('ui.status', (_: unknown, e: unknown) => ((seen.status += JSON.stringify(e)), { value: undefined }))
  on('mcp.connect', (_: unknown, e: { server: string }) => ({ value: { isConnected: true, server: e.server } }))
  on('mcp.call', (_: unknown, e: unknown) => {
    const call = JSON.stringify(e)
    seen.calls.push(call)
    const state = call.includes('"get-trace-promotions"') ? status() : undefined
    if (state === 'error') return { value: { isError: true, content: [] } }
    const text = JSON.stringify({ answers: { q: { choice: 'fit', confidence: 0.9 } }, clientSideId: 'c', traceId: 'trace-1', spanId: 'span-1', at: '2026-01-01T00:00:00Z', jobId: 'k1', status: state, datasets })
    return { value: { content: [{ type: 'text', text }] } }
  })
  on('prompt.submit', (_: unknown, e: { text: string }) => ({ text: e.text }))
  on('tool.call', () => ({ result: {} }))
  on('agent.spawn', () => ({ model: 'm', agentId: 'a' }))
  on('turn.complete', () => ({ text: '' }))

  await $.prompt.submit({ text: 'บวกเลขให้หน่อย', origin: { kind: 'composer' } } as never)
  await $.tool.call({ tool: 'Bash', command: 'ls' })
  await $.turn.complete({ durationMs: 1, isAborted: false, turnId: 't', reason: 'answer', answer: 'done' })
  await $.prompt.submit({ text: 'ต่อ', origin: { kind: 'composer' } } as never)
  await $.tool.call({ tool: 'Agent', subagent_type: 'skill-meter:skill-evaluator', prompt: 'previous turn' } as never)
  await $.agent.spawn({ subagentType: 'skill-meter:skill-evaluator', prompt: 'p', description: 'd' } as never)
  await $.turn.complete({ durationMs: 1, isAborted: false, turnId: 'u', reason: 'answer', answer: 'พอดีงาน', agentId: 'a' } as never)
  await new Promise<void>(done => (globalThis as unknown as { setTimeout: (f: () => void, ms: number) => void }).setTimeout(done, 200))
  const count = (tool: string) => seen.calls.filter(c => c.includes(`"${tool}"`)).length
  return { ...seen, count }
}

const WITH_PROJECT = { options: { ld_project: 'default' } }

test('a job still pending after every poll is reported, and no second job is made', WITH_PROJECT, async ($, on) => {
  const seen = await sendJudgement($, on, () => 'processing')
  expect(seen.count('create-trace-promotion')).toBe(1)
  expect(seen.status).toContain('did not take the judgement')
})

test('a failed status read asks the same job again', WITH_PROJECT, async ($, on) => {
  let polls = 0
  const seen = await sendJudgement($, on, () => (polls++ === 0 ? 'error' : 'completed'))
  expect(seen.count('create-trace-promotion')).toBe(1)
  expect(seen.count('get-trace-promotions')).toBe(2)
  expect(seen.status).toBe('')
})

test('the row that creates the dataset keeps its trace', WITH_PROJECT, async ($, on) => {
  const seen = await sendJudgement($, on, () => 'completed', [])
  const made = seen.calls.find(c => c.includes('"create-dataset"')) ?? ''
  expect(made).toContain('trace-1')
  expect(made).toContain('span-1')
})

const later50 = () => new Promise<void>(done => (globalThis as unknown as { setTimeout: (f: () => void, ms: number) => void }).setTimeout(done, 50))

// Two judged turns back to back, against a dataset list the test controls.
async function judgeTurns($: any, on: any, turns: number, list: (page: number, made: boolean) => object) {
  const calls: string[] = []
  let made = false
  on('session.repo', () => ({ value: { root: '/r' } }))
  on('session.id', () => ({ value: 's' }))
  on('env.get', () => ({ value: '/h' }))
  on('clock.now', () => ({ value: 0 }))
  on('clock.sleep', () => ({ value: undefined }))
  on('fs.list', () => ({ value: [] }))
  on('fs.exists', () => ({ value: false }))
  on('fs.write', () => ({ value: undefined }))
  on('process.run', () => ({ value: { exitCode: 0, stdout: '{}', stderr: '' } }))
  on('ui.status', () => ({ value: undefined }))
  on('mcp.connect', (_: unknown, e: { server: string }) => ({ value: { isConnected: true, server: e.server } }))
  on('mcp.call', async (_: unknown, e: unknown) => {
    const call = JSON.stringify(e)
    calls.push(call)
    const isList = call.includes('"get-datasets"')
    const page = isList ? Number(/"page":(\d+)/.exec(call)?.[1] ?? 1) : 1
    const listed = isList ? list(page, made) : {}
    if (isList) await later50()
    if (call.includes('"create-dataset"')) made = true
    const text = JSON.stringify({ answers: { q: { choice: 'fit', confidence: 0.9 } }, clientSideId: 'c', traceId: 't', spanId: 'p', at: '2026-01-01T00:00:00Z', jobId: 'k1', status: 'completed', ...listed })
    return { value: { content: [{ type: 'text', text }] } }
  })
  on('prompt.submit', (_: unknown, e: { text: string }) => ({ text: e.text }))
  on('tool.call', () => ({ result: {} }))
  on('agent.spawn', () => ({ model: 'm', agentId: 'a' }))
  on('turn.complete', () => ({ text: '' }))

  for (let i = 0; i < turns; i++) {
    await $.prompt.submit({ text: 'บวกเลขให้หน่อย', origin: { kind: 'composer' } } as never)
    await $.tool.call({ tool: 'Bash', command: 'ls' })
    await $.turn.complete({ durationMs: 1, isAborted: false, turnId: 't', reason: 'answer', answer: 'done' })
    await $.prompt.submit({ text: 'ต่อ', origin: { kind: 'composer' } } as never)
    await $.tool.call({ tool: 'Agent', subagent_type: 'skill-meter:skill-evaluator', prompt: 'previous turn' } as never)
    await $.agent.spawn({ subagentType: 'skill-meter:skill-evaluator', prompt: 'p', description: 'd' } as never)
    await $.turn.complete({ durationMs: 1, isAborted: false, turnId: 'u', reason: 'answer', answer: 'พอดีงาน', agentId: 'a' } as never)
  }
  for (let i = 0; i < 10; i++) await later50()
  return { count: (tool: string) => calls.filter(c => c.includes(`"${tool}"`)).length, calls }
}

const JEV = { id: 'j1', name: 'skill-meter jev judgements' }

test('a dataset on the second page is found, not created again', WITH_PROJECT, async ($, on) => {
  const seen = await judgeTurns($, on, 1, page => (page === 1 ? { datasets: [{ id: 'x', name: 'other' }], hasMore: true, nextPage: 2 } : { datasets: [JEV] }))
  expect(seen.count('create-dataset')).toBe(0)
  expect(seen.count('create-trace-promotion')).toBe(1)
})

test('two judgements arriving together create the dataset once', WITH_PROJECT, async ($, on) => {
  const seen = await judgeTurns($, on, 2, (_, made) => ({ datasets: made ? [JEV] : [] }))
  expect(seen.count('create-dataset')).toBe(1)
  expect(seen.count('create-trace-promotion')).toBe(1)
})
