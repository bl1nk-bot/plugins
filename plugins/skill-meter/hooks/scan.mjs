// Reads a session transcript and prints what each loaded skill was and cost, newest load last.
// Run as a process: the transcript outgrows what a mod may read, and it is the record that never forgets.
const MARK = 'Base directory for this skill: '

export function scan(text) {
  const all = Object.create(null) // a skill may be named "constructor"
  let turn = [] // skills loaded since the person last spoke
  const counted = new Map() // assistant message id -> tokens already added, its lines repeat the usage
  for (const line of text.split('\n')) {
    let row
    try {
      row = JSON.parse(line)
    } catch {
      continue
    }
    if (row.isSidechain) continue
    const content = row.message?.content
    const first = typeof content === 'string' ? content : content?.[0]?.text
    if (row.type === 'user' && row.isMeta && typeof first === 'string' && first.startsWith(MARK)) {
      const name = first.slice(MARK.length).split('\n')[0].split(/[\\/]/).filter(Boolean).pop()
      if (!name) continue
      const was = all[name] ?? { uses: 0, chars: 0, turn: 0 }
      delete all[name] // re-added, so keys stay in load order
      // A Skill tool call by the agent leaves its id; a typed command or a button does not.
      all[name] = { uses: was.uses + 1, chars: was.chars + first.length, turn: was.turn, by: row.sourceToolUseID ? 'agent' : 'you' }
      turn.push(name)
    } else if (row.type === 'user' && !row.isMeta && typeof first === 'string') {
      turn = [] // a real message from the person; tool results carry no text
    } else if (row.type === 'assistant' && row.message?.usage && turn.length > 0) {
      const u = row.message.usage
      const total = (u.input_tokens ?? 0) + (u.output_tokens ?? 0) + (u.cache_creation_input_tokens ?? 0) + (u.cache_read_input_tokens ?? 0)
      const id = row.message.id ?? row.uuid
      const extra = total - (counted.get(id) ?? 0)
      if (extra <= 0) continue
      counted.set(id, total)
      for (const name of new Set(turn)) all[name].turn += extra
    }
  }
  return all
}
