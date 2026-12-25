#!/usr/bin/env bun
// pluginspector [repo] [plugin] [--fix]: test a marketplace repo by running it.
// ERROR = a requirement (it cannot load or install), WARN = a convention, NOTE = advice.
import { spawn, spawnSync } from 'node:child_process'
import { existsSync, mkdtempSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { basename, join, resolve } from 'node:path'

const args = process.argv.slice(2)
const fix = args.includes('--fix')
const [path = '.', only] = args.filter(a => a !== '--fix')
const repo = resolve(path)
const count = { pass: 0, ERROR: 0, WARN: 0, NOTE: 0 }
const COLOR = { ERROR: 31, WARN: 33, NOTE: 34 }
type Level = keyof typeof COLOR

function say(level: Level, text: string) {
  count[level]++
  console.log(process.env.NO_COLOR ? `  ${level}  ${text}` : `  \x1b[${COLOR[level]}m${level}\x1b[0m  ${text}`)
}

const json = (path: string) => JSON.parse(readFileSync(path, 'utf8'))
const dirs = (path: string) => (existsSync(path) ? readdirSync(path, { withFileTypes: true }).filter(d => d.isDirectory()).map(d => d.name) : [])

// claude plugin validate passes with warnings: the directory ones are advice, the rest are conventions.
function findings(name: string, output: string) {
  let level: Level | undefined
  for (const line of output.split('\n')) {
    if (/the plugin directory refuses a submission/.test(line)) level = 'WARN'
    else if (/Found \d+ plugin directory warning/.test(line)) level = 'NOTE'
    else if (/Found \d+ warning/.test(line)) level = 'WARN'
    else if (level && line.startsWith('  > ')) say(level, `${name}: ${line.slice(4, 204)}`)
    else if (/^\S/.test(line)) level = undefined
  }
}

function check(name: string, command: string[], env = process.env) {
  const ran = spawnSync(command[0], command.slice(1), { cwd: repo, env, encoding: 'utf8' })
  const output = `${ran.stdout ?? ''}${ran.stderr ?? ''}${ran.error?.message ?? ''}`
  if (ran.status === 0) {
    count.pass++
    console.log(`  PASS  ${name}`)
  } else {
    say('ERROR', name)
    console.log(output.trimEnd().split('\n').slice(-20).join('\n'))
  }
  findings(name, output)
}

// --fix copies the license the repo already declares into each plugin.json that has none.
function addLicense(dir: string) {
  const declared = ['.claude-plugin', '.codex-plugin'].map(d => join(repo, d, 'plugin.json')).filter(existsSync).map(f => json(f).license).find(Boolean)
  const file = join(repo, dir, '.claude-plugin/plugin.json')
  const manifest = json(file)
  if (!declared || manifest.license || readdirSync(join(repo, dir)).some(f => /^(licen[sc]e|copying)(\.\w+)?$/i.test(f))) return
  writeFileSync(file, `${JSON.stringify({ ...manifest, license: declared }, null, 2)}\n`)
  console.log(`  FIX   ${dir}: license ${declared}`)
}

// One MCP session, in the order the spec asks: initialize, then initialized and tools/list.
function listTools(command: string, args: string[], env: NodeJS.ProcessEnv) {
  return new Promise<{ answered: boolean; error: string }>(done => {
    const child = spawn(command, args, { cwd: repo, env })
    const send = (message: object) => child.stdin.write(`${JSON.stringify({ jsonrpc: '2.0', ...message })}\n`)
    let out = ''
    let err = ''
    const finish = (answered: boolean) => {
      clearTimeout(timer)
      child.kill()
      done({ answered, error: err })
    }
    const timer = setTimeout(() => finish(false), 20000)
    child.on('error', e => {
      err = e.message
      finish(false)
    })
    child.on('close', () => finish(false))
    child.stdin.on('error', () => {})
    child.stderr.on('data', d => (err += d))
    child.stdout.on('data', d => {
      const lines = (out + d).split('\n')
      out = lines.pop()!
      for (const line of lines) {
        let reply: any
        try {
          reply = JSON.parse(line)
        } catch {
          continue
        }
        if (reply.id === 1 && reply.result) {
          send({ method: 'notifications/initialized' })
          send({ id: 2, method: 'tools/list' })
        } else if (reply.id === 2) finish(Array.isArray(reply.result?.tools))
      }
    })
    send({ id: 1, method: 'initialize', params: { protocolVersion: '2025-06-18', capabilities: {}, clientInfo: { name: 'pluginspector', version: '0' } } })
  })
}

// Start every stdio server in .mcp.json and ask for its tools.
async function probe(dir: string) {
  const root = join(repo, dir)
  const expand = (text: string) => String(text).replace(/\$\{([^}:]+)(?::-([^}]*))?\}/g, (_, name, fallback = '') =>
    name === 'CLAUDE_PLUGIN_ROOT' ? root : name.startsWith('user_config.') ? '' : process.env[name] ?? fallback)
  const file = join(root, '.mcp.json')
  const manifest = join(root, '.claude-plugin/plugin.json')
  const inline = existsSync(manifest) ? json(manifest).mcpServers : undefined
  // mcpServers is an object, a JSON file path, or a list of either. A file may hold the map with or without the wrapper.
  const fromFile = (path: string) => { const config = json(path); return 'mcpServers' in config ? config.mcpServers : config }
  let servers: Record<string, any> = existsSync(file) ? { ...fromFile(file) } : {}
  for (const entry of [inline ?? []].flat()) {
    if (typeof entry !== 'string') Object.assign(servers, entry)
    else if (entry.endsWith('.json') && existsSync(join(root, entry))) Object.assign(servers, fromFile(join(root, entry)))
    else say('NOTE', `${dir}: MCP config ${entry} was not checked`)
  }
  for (const [name, server] of Object.entries<any>(servers)) {
    if (!server.command) {
      say('NOTE', `${dir}: MCP ${name} is remote and was not checked (needs sign-in)`)
      continue
    }
    const env = { ...process.env, ...Object.fromEntries(Object.entries<string>(server.env ?? {}).map(([k, v]) => [k, expand(v)])) }
    const { answered, error } = await listTools(expand(server.command), (server.args ?? []).map(expand), env)
    if (answered) {
      count.pass++
      console.log(`  PASS  ${dir}: MCP ${name} lists its tools`)
    } else say('ERROR', `${dir}: MCP ${name} listed no tools. ${error.slice(-300)}`)
  }
}

const marketplace = join(repo, '.claude-plugin/marketplace.json')
if (!existsSync(marketplace)) {
  console.log(`no .claude-plugin/marketplace.json in ${repo}`)
  process.exit(1)
}
const market = json(marketplace)
const listed: string[] = (market.plugins ?? []).map((p: any) => p.name)

const scripts = join(repo, 'scripts')
for (const file of existsSync(scripts) ? readdirSync(scripts).filter(f => /^validate-.*\.mjs$/.test(f)) : []) {
  check(`scripts/${file}`, ['node', `scripts/${file}`])
}
check('claude plugin validate: marketplace', ['claude', 'plugin', 'validate', '.'])

// Listed local sources, wherever they sit, plus anything under plugins/ that was never listed.
const found = new Map<string, string>(dirs(join(repo, 'plugins')).map(name => [`plugins/${name}`, name]))
for (const p of market.plugins ?? []) if (typeof p.source === 'string') found.set(p.source.replace(/^\.\//, '').replace(/\/$/, '') || '.', p.name)
for (const [dir, plugin] of [...found].filter(([, name]) => !only || name === only)) {
  // A listed source needs no plugin.json (strict: false), and its tests and servers still count.
  const manifest = join(repo, dir, '.claude-plugin/plugin.json')
  const hasManifest = existsSync(manifest)
  if (!hasManifest && !(listed.includes(plugin) && existsSync(join(repo, dir)))) continue
  if (hasManifest) {
    if (fix) addLicense(dir)
    check(`claude plugin validate: ${dir}`, ['claude', 'plugin', 'validate', dir])
  }
  const tests = [...new Bun.Glob('**/*.test.mjs').scanSync({ cwd: join(repo, dir) })].filter(f => !f.includes('node_modules'))
  if (tests.length) check(`node tests: ${dir}`, ['node', '--test', ...tests.map(f => join(dir, f))])
  if (existsSync(join(repo, dir, 'hooks/register.test.tsx'))) check(`claude plugin test: ${dir}`, ['claude', 'plugin', 'test', dir])
  await probe(dir)
  if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(basename(resolve(repo, dir)))) say('WARN', `${dir}: plugin folder name is not kebab-case`)
  if (hasManifest && !Array.isArray(json(manifest).network?.hosts)) say('WARN', `${dir}: plugin.json has no network.hosts (use [] when it calls nothing)`)
  if (!listed.includes(plugin)) say('WARN', `${dir}: not registered in marketplace.json`)
  if (!existsSync(join(repo, dir, 'README.md'))) say('NOTE', `${dir}: no README.md`)
  for (const skill of dirs(join(repo, dir, 'skills'))) {
    const file = join(repo, dir, 'skills', skill, 'SKILL.md')
    if (!existsSync(file)) continue
    const declared = readFileSync(file, 'utf8').match(/^name:[ \t]*["']?([^"'\r\n]+)/m)?.[1].trim()
    if (declared !== basename(skill)) say('WARN', `${dir}/skills/${skill}: name does not match its folder`)
  }
}

const config = mkdtempSync(join(tmpdir(), 'pluginspector-'))
const env = { ...process.env, CLAUDE_CONFIG_DIR: config }
check('add marketplace', ['claude', 'plugin', 'marketplace', 'add', repo], env)
for (const plugin of only ? [only] : listed) check(`install ${plugin}@${market.name}`, ['claude', 'plugin', 'install', `${plugin}@${market.name}`], env)
rmSync(config, { recursive: true, force: true })

console.log(`=== ${count.pass} passed, ${count.ERROR} error, ${count.WARN} warn, ${count.NOTE} note ===`)
process.exit(count.ERROR ? 1 : 0)
