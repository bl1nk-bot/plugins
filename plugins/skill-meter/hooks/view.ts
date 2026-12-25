import type { Skills, Verdicts } from '../types'

export type Row = { name: string; by: string; size: string; turn: string; verdict: string; uses: string; reason: string }

const LABEL: Record<string, string> = { 'คุ้ม': '✓ worth', 'ไม่คุ้ม': '✗ not worth', 'บอกไม่ได้': '? unsure' }
const HEAD = ['SKILL', 'BY', 'SIZE', 'TURN', 'VERDICT']

const short = (n: number) => (n < 1000 ? String(n) : n < 1e6 ? `${(n / 1000).toFixed(1)}k` : `${(n / 1e6).toFixed(1)}M`)

// shortcut: 4 chars per token is an English estimate (Thai runs higher); use the token-count API if exact numbers matter.
export const tokens = (chars: number) => `~${short(Math.round(chars / 4))}`

// Newest load first: the counter keeps its keys in load order.
export const tableRows = (skills: Skills, verdicts: Verdicts): Row[] =>
  Object.entries(skills)
    .reverse()
    .map(([name, s]) => {
      const v = Object.hasOwn(verdicts, name) ? verdicts[name] : undefined
      return {
        name,
        by: s.by,
        size: tokens(s.chars),
        turn: s.turn > 0 ? short(s.turn) : '-',
        uses: String(s.uses),
        verdict: v ? (LABEL[v.verdict] ?? v.verdict) : '-',
        reason: v?.reason ?? '',
      }
    })

const cells = (r: Row) => [r.name, r.by, r.size, r.turn, r.verdict]
const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;')
const fit = (s: string, max: number) => (s.length > max ? `${s.slice(0, max - 1)}…` : s)

// The table, lined as ponytail's band is: one rule under the head, hairlines between columns, no box.
export function tableText(rows: Row[]): string {
  const table = [HEAD, ...rows.map(r => cells(r).map(c => fit(c, 28)))]
  const widths = HEAD.map((_, i) => Math.max(...table.map(r => r[i]?.length ?? 0)))
  const line = (r: string[]) => r.map((c, i) => c.padEnd(widths[i] ?? 0)).join(' │ ')
  return [line(HEAD), widths.map(w => '─'.repeat(w)).join('─┼─'), ...table.slice(1).map(line)].join('\n')
}

const X = [0, 390, 490, 600, 720]
const WIDTH = 920
const HEAD_H = 26
const ROW = 28
const STYLE =
  'text{font:13px -apple-system,BlinkMacSystemFont,"Segoe UI",system-ui,sans-serif;fill:#1f1e1d}.h{font-size:11px;fill:#87867f}.d{stroke:#1f1e1d;stroke-opacity:.12}.worth{fill:#2e7d32}.not{fill:#c62828}@media (prefers-color-scheme:dark){text{fill:#ecebe6}.h{fill:#87867f}.d{stroke:#fff;stroke-opacity:.14}.worth{fill:#6abf69}.not{fill:#ef6a5a}}'

export function tableSvg(rows: Row[]): string {
  const height = HEAD_H + ROW * rows.length + 4
  const tone = (v: string) => (v === '✓ worth' ? ' class="worth"' : v === '✗ not worth' ? ' class="not"' : '')
  const text = (s: string, i: number, y: number, attr = '') => `<text x="${(X[i] ?? 0) + (i > 0 ? 14 : 0)}" y="${y}"${attr}>${esc(s)}</text>`
  return [
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${WIDTH} ${height}" width="${WIDTH}" height="${height}"><style>${STYLE}</style>`,
    `<line class="d" x1="0" x2="${WIDTH}" y1="${HEAD_H - 0.5}" y2="${HEAD_H - 0.5}"/>`,
    ...X.slice(1).map(x => `<line class="d" x1="${x}" x2="${x}" y1="4" y2="${height - 4}"/>`),
    ...HEAD.map((h, i) => text(h, i, 17, ' class="h"')),
    ...rows.flatMap((r, n) => cells(r).map((c, i) => text(i === 0 ? fit(c, 52) : c, i, HEAD_H + ROW * n + 19, i === 4 ? tone(c) : ''))),
    '</svg>',
  ].join('')
}

export function boardHtml(rows: Row[], marks: string): string {
  const body = rows.map(r => `<tr>${[...cells(r), r.uses, r.reason].map(c => `<td>${esc(c)}</td>`).join('')}</tr>`).join('')
  return `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Skill board</title><style>
:root{color-scheme:light dark}body{font:14px/1.5 system-ui,sans-serif;margin:32px auto;max-width:1000px;padding:0 16px}
table{width:100%;border-collapse:collapse}th,td{border:1px solid #8886;padding:6px 10px;text-align:left}th{font-size:12px;text-transform:uppercase}pre{white-space:pre-wrap}
</style></head><body><h1>Skill board</h1><table><tr>${[...HEAD, 'USES', 'REASON'].map(h => `<th>${h}</th>`).join('')}</tr>${body}</table><h2>Marks</h2><pre>${esc(marks)}</pre></body></html>`
}
