import { expect, test } from 'claude-code/testing'

import { scan } from './scan.mjs'

const BAND = { plugin: 'skill-meter', component: 'AbovePrompt', requestId: 'above', props: { hasSurvey: false, bodyColumns: 80 } }
const LOAD = JSON.stringify({ audit: { uses: 1, chars: 40, turn: 0, by: 'agent' } })

test('counts skills, who loaded them and what the turn used', () => {
  const load = (tool?: string) => JSON.stringify({ type: 'user', isMeta: true, sourceToolUseID: tool, message: { content: 'Base directory for this skill: /p/skills/audit\nbody' } })
  const said = JSON.stringify({ type: 'user', message: { content: 'next' } })
  const answer = (id: string) => JSON.stringify({ type: 'assistant', message: { id, usage: { input_tokens: 10, output_tokens: 5 } } })
  const found = scan([load('t1'), answer('a'), answer('a'), said, answer('b'), load(), answer('c'), 'not json'].join('\n'))

  expect(found.audit).toEqual({ uses: 2, chars: found.audit?.chars ?? 0, turn: 30, by: 'you' })
})

test('jev is asked whether the tools suited the request, and its answer shows', async ($, on) => {
  let asked = ''
  on('env.get', () => ({ value: '/h' }))
  on('session.id', () => ({ value: 's' }))
  on('session.repo', () => ({ value: { root: '/r' } }) as never)
  on('clock.now', () => ({ value: 0 }))
  on('fs.list', () => ({ value: [{ name: 'p', kind: 'dir' }] }) as never)
  on('fs.exists', () => ({ value: false }))
  let marks = ''
  on('fs.write', (_, e) => {
    marks += JSON.stringify(e)
    return { value: undefined } as never
  })
  on('process.run', (_, e) => {
    const run = e as unknown as { argv?: string[]; command?: string[]; stdin?: string; options?: { stdin?: string } }
    if (!(run.argv ?? run.command ?? []).includes('decide')) return { value: { exitCode: 0, stdout: '{}', stderr: '' } } as never
    asked = run.stdin ?? run.options?.stdin ?? JSON.stringify(e)
    return { value: { exitCode: 0, stdout: JSON.stringify({ answers: { fit: { choice: 'overkill', confidence: 0.9 } } }), stderr: '' } } as never
  })
  on('prompt.submit', (_, e) => ({ text: e.text }) as never)
  on('tool.call', () => ({ result: {} }) as never)
  on('turn.complete', () => ({ text: '' }))

  await $.prompt.submit({ text: 'บวกเลขให้หน่อย', origin: { kind: 'composer' } } as never)
  await $.tool.call({ tool: 'Bash', command: 'ls' })
  await $.turn.complete({ durationMs: 1, isAborted: false, turnId: 't', reason: 'answer', answer: 'done' })
  await new Promise<void>(done => (globalThis as unknown as { setTimeout: (f: () => void, ms: number) => void }).setTimeout(done, 50))

  expect(asked).toContain('บวกเลขให้หน่อย')
  expect(asked).toContain('Bash×1')
  expect(marks).toContain('overkill')
})

test('the person rates a skill with a button', async ($, on) => {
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

test('a turn marked not worth is sent, labelled and added to the dataset', { options: { ld_client_id: 'c', ld_dataset_id: 'd' } }, async ($, on) => {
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
    if (argv.some(a => a.endsWith('send.mjs'))) sent = run.stdin ?? run.options?.stdin ?? JSON.stringify(e)
    const stdout = argv.some(a => a.endsWith('scan-cli.mjs')) ? LOAD : JSON.stringify(argv.includes('decide') ? { answers: { fit: { choice: 'fit', confidence: 1 } } } : { traceId: 't', spanId: 'p', at: '2026-01-01T00:00:00Z' })
    return { value: { exitCode: 0, stdout, stderr: '' } } as never
  })
  on('mcp.call', (_, e) => {
    calls.push(JSON.stringify(e))
    return { value: { content: [] } } as never
  })
  on('prompt.submit', (_, e) => ({ text: e.text }) as never)
  on('tool.call', () => ({ result: {} }) as never)
  on('turn.complete', () => ({ text: '' }))
  const wait = () => new Promise<void>(done => (globalThis as unknown as { setTimeout: (f: () => void, ms: number) => void }).setTimeout(done, 50))

  await $.prompt.submit({ text: 'ช่วยดูหน่อย', origin: { kind: 'composer' } } as never)
  await $.tool.call({ tool: 'Bash', command: 'ls' })
  await $.turn.complete({ durationMs: 1, isAborted: false, turnId: 't', reason: 'answer', answer: 'done' })
  await wait()
  await $.command.run({ command: 'skill-mark', args: 'โน้ต' } as never)
  await wait()

  expect(sent).toContain('ช่วยดูหน่อย')
  expect(calls.join()).toContain('create-trace-annotation')
  expect(calls.join()).toContain('create-trace-promotion')
})

test('the writer asks jev its own question about the turn', async ($, on) => {
  let asked = ''
  on('env.get', () => ({ value: '/h' }))
  on('session.id', () => ({ value: 's' }))
  on('session.repo', () => ({ value: { root: '/r' } }) as never)
  on('fs.list', () => ({ value: [] }) as never)
  on('fs.read', () => ({ value: 'write questions' }))
  on('model.complete', () => ({ value: { isAnswered: true, text: '```json\n{"used_it":{"type":"noul","instructions":"Was it read?","criteria":{"true":"a","false":"b"}}}\n```', usage: { input_tokens: 1, output_tokens: 1 } } }) as never)
  on('process.run', (_, e) => {
    const run = e as unknown as { argv?: string[]; stdin?: string; options?: { stdin?: string } }
    if ((run.argv ?? []).includes('decide')) asked = run.stdin ?? run.options?.stdin ?? JSON.stringify(e)
    return { value: { exitCode: 0, stdout: JSON.stringify({ answers: { fit: { choice: 'fit', confidence: 1 }, used_it: { noul: 0.1 } } }), stderr: '' } } as never
  })
  on('prompt.submit', (_, e) => ({ text: e.text }) as never)
  on('tool.call', () => ({ result: {} }) as never)
  on('turn.complete', () => ({ text: '' }))

  await $.prompt.submit({ text: 'อ่านสกิล', origin: { kind: 'composer' } } as never)
  await $.tool.call({ tool: 'Bash', command: 'ls' })
  await $.turn.complete({ durationMs: 1, isAborted: false, turnId: 't', reason: 'answer', answer: 'done' })
  await new Promise<void>(done => (globalThis as unknown as { setTimeout: (f: () => void, ms: number) => void }).setTimeout(done, 50))

  expect(asked).toContain('Was it read?')
})
