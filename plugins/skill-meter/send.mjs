// Sends one turn to LaunchDarkly as an OTLP trace. Turn JSON on stdin, {traceId, spanId, at} on stdout.
import { randomBytes } from 'node:crypto'
import { text } from 'node:stream/consumers'

const turn = JSON.parse(await text(process.stdin))
const traceId = randomBytes(16).toString('hex')
const spanId = randomBytes(8).toString('hex')
const at = Date.now()
const attr = (key, value) => ({ key, value: { stringValue: value } })
const messages = (role, content) => JSON.stringify([{ role, parts: [{ type: 'text', content }] }])
const body = { resourceSpans: [{
  resource: { attributes: [attr('launchdarkly.project_id', turn.clientId), attr('service.name', 'skill-meter')] },
  scopeSpans: [{ scope: { name: 'skill-meter' }, spans: [{
    traceId, spanId, name: 'claude-code.turn', kind: 1,
    startTimeUnixNano: `${at - 1}000000`, endTimeUnixNano: `${at}000000`,
    attributes: [
      attr('gen_ai.operation.name', 'chat'), attr('gen_ai.system', 'anthropic'),
      attr('gen_ai.input.messages', messages('user', turn.request)),
      attr('gen_ai.output.messages', messages('assistant', turn.answer)),
      attr('skill_meter.tools', turn.used), attr('skill_meter.skill', turn.skill), attr('skill_meter.jev', turn.jev),
    ],
  }] }],
}] }
const res = await fetch('https://otel.observability.app.launchdarkly.com/v1/traces', {
  method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(body), signal: AbortSignal.timeout(20000),
})
if (!res.ok) throw new Error(`HTTP ${res.status}`)
console.log(JSON.stringify({ traceId, spanId, at: new Date(at).toISOString() }))
