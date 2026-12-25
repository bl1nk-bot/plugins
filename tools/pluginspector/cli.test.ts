import { expect, test } from 'bun:test'
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { dirname, join } from 'node:path'

test('a broken plugin gets an error, warns and a note, and exits 1', () => {
  const repo = mkdtempSync(join(tmpdir(), 'fixture-'))
  const write = (path: string, text: string) => {
    mkdirSync(dirname(join(repo, path)), { recursive: true })
    writeFileSync(join(repo, path), text)
  }
  write('.claude-plugin/marketplace.json', '{"name":"fx","owner":{"name":"x"},"plugins":[{"name":"loose","source":"./loose","strict":false}]}')
  write('loose/.mcp.json', '{"y":{"command":"node","args":["missing.mjs"]}}')
  write('plugins/Bad_one/.claude-plugin/plugin.json', '{"name":"bad-one","version":"0.1.0","description":"d","mcpServers":"./null.json"}')
  write('plugins/Bad_one/null.json', '{"mcpServers":null}')
  write('plugins/Bad_one/skills/a/SKILL.md', '---\nname: b\ndescription: d\n---\nx\n')
  write('plugins/Bad_one/.mcp.json', '{"mcpServers":{"x":{"command":"node","args":["missing.mjs"]}}}')
  const ran = Bun.spawnSync([process.execPath, join(import.meta.dir, 'cli.ts'), repo], { env: { ...process.env, NO_COLOR: '1' } })
  const out = ran.stdout.toString()
  rmSync(repo, { recursive: true, force: true })
  expect(out).toContain('ERROR  plugins/Bad_one: MCP x listed no tools')
  expect(out).toContain('ERROR  loose: MCP y listed no tools')
  expect(out).toContain('WARN  plugins/Bad_one/skills/a: name does not match its folder')
  expect(out).toContain('NOTE  plugins/Bad_one: no README.md')
  expect(out).toContain('WARN  plugins/Bad_one: plugin.json has no network.hosts')
  expect(out).toMatch(/WARN  claude plugin validate: plugins\/Bad_one: LICENSE/)
  expect(ran.exitCode).toBe(1)
}, 120000)
