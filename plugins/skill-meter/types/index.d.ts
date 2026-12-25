export type Skills = Record<string, { uses: number; chars: number; turn: number; by: 'you' | 'agent' }>
// The person's own call on each skill.
export type Verdicts = Record<string, { verdict: string; reason: string }>
// jev's call on whether the last turn's skills and tools suited the request.
export type Fit = { verdict: string; confidence: number; used: string; more: string[]; reason?: string }

declare module 'claude-code' {
  interface PluginState {
    'skill-meter': { loaded: Skills; verdicts: Verdicts; fit: Fit | null }
  }
}
