// Talks to the person's own Codex over its app server: one quiet session, no tools, nothing kept.
import { spawn } from 'node:child_process'
import { existsSync, lstatSync, mkdtempSync, readdirSync, readFileSync, rmdirSync } from 'node:fs'
import { homedir, tmpdir } from 'node:os'
import { delimiter, join } from 'node:path'

// A rewrite needs words only: no shell, no files, no plugins, no web, no memory. A draft can hold text from anywhere,
// so nothing it says may find a tool to use. The person's own MCP servers are switched off by name, in lockdown().
const OFF = ['shell_tool', 'unified_exec', 'code_mode_host', 'view_image', 'sleep_tool', 'apps', 'plugins', 'remote_plugin', 'hooks', 'browser_use', 'browser_use_external', 'computer_use', 'multi_agent', 'memories', 'image_generation', 'goals', 'skill_mcp_dependency_install', 'tool_suggest']
const SETTINGS = ['web_search="disabled"', 'agents.enabled=false', 'project_doc_max_bytes=0', 'notify=[]', 'include_permissions_instructions=false', 'include_apps_instructions=false', 'include_environment_context=false', 'skills.include_instructions=false', 'history.persistence="none"']
const home = () => process.env.CODEX_HOME || join(homedir(), '.codex')
export const HOME = home()
/** The version stands in the plugin's own description, and nowhere else. */
export const VERSION = JSON.parse(readFileSync(new URL('../.codex-plugin/plugin.json', import.meta.url), 'utf8')).version
// The oldest Codex this was tried with.
const OLDEST = [0, 177]
// Tries in a row without any sign of the model. Codex tries WebSockets first and reports four of them before it goes on
// over plain HTTPS: where a network blocks WebSockets, giving up at the fourth would fail every press.
const TRIES = 5
const ANSWER_MS = Number(process.env.PROMPT_BAR_CALL_MS ?? 30_000)
const FOLDER = 'prompt-bar-panel-session-'
// Signed out comes as a word of its own, or as a 401 inside another one.
const kindOf = info => typeof info === 'string' ? info : Object.values(info ?? {})[0]?.httpStatusCode === 401 ? 'unauthorized' : Object.keys(info ?? {})[0]
const stopped = () => Object.assign(new Error('Stopped.'), { isStopped: true })

/** Whole lines of a stream. Node's own line reader also breaks at U+2028, which JSON may hold as it is. */
export function lines(stream, f) {
  let rest = ''
  stream.setEncoding('utf8')
  stream.on('data', d => {
    rest += d
    for (let at; (at = rest.indexOf('\n')) >= 0;) { const line = rest.slice(0, at); rest = rest.slice(at + 1); f(line) }
  })
}

const alive = new Set()
export const stopAll = () => { for (const one of [...alive]) one.stop() }

/** The Codex program itself. On Windows "codex" on the path is a script, and the program lies behind it. */
export function find(env = process.env) {
  if (env.PROMPT_BAR_CODEX) return env.PROMPT_BAR_CODEX
  // The app's own Codex first: an older one from npm may stand on the path beside it.
  if (env.CODEX_APP_RUNTIME_CLI_PATH && existsSync(env.CODEX_APP_RUNTIME_CLI_PATH)) return env.CODEX_APP_RUNTIME_CLI_PATH
  const isWindows = process.platform === 'win32'
  const dirs = (env.PATH ?? env.Path ?? '').split(delimiter).filter(Boolean)
  if (isWindows && env.APPDATA) dirs.push(join(env.APPDATA, 'npm'))
  const cpu = process.arch === 'arm64' ? ['arm64', 'aarch64'] : ['x64', 'x86_64']
  for (const dir of dirs) {
    const own = join(dir, isWindows ? 'codex.exe' : 'codex')
    if (existsSync(own)) return own
    if (!isWindows || !existsSync(join(dir, 'codex.cmd'))) continue
    const pack = `codex-win32-${cpu[0]}`, tail = ['vendor', `${cpu[1]}-pc-windows-msvc`, 'bin', 'codex.exe']
    for (const root of [join(dir, 'node_modules', '@openai', 'codex', 'node_modules', '@openai', pack), join(dir, 'node_modules', '@openai', pack)])
      if (existsSync(join(root, ...tail))) return join(root, ...tail)
  }
  // The copy that Codex keeps for itself, the newest first.
  const kept = join(env.CODEX_HOME || join(homedir(), '.codex'), 'packages', 'app-server-daemon', 'releases')
  if (existsSync(kept)) for (const one of readdirSync(kept).sort((a, b) => b.localeCompare(a, 'en', { numeric: true }))) {
    const program = join(kept, one, 'bin', isWindows ? 'codex.exe' : 'codex')
    if (existsSync(program)) return program
  }
  return undefined
}

export function connect({ command = find(), args, onExit = () => {} } = {}) {
  if (!command) throw new Error('Codex was not found on this computer.')
  const all = args ?? ['app-server', ...[...SETTINGS, ...OFF.map(one => `features.${one}=false`)].flatMap(one => ['-c', one])]
  const child = spawn(command, all, { stdio: ['pipe', 'pipe', 'pipe'], windowsHide: true })
  let id = 0, isDead = false
  const waiting = new Map(), listeners = new Set()
  const die = (why, kind) => {
    if (isDead) return
    isDead = true
    for (const one of waiting.values()) one.reject(Object.assign(new Error(why), { kind }))
    waiting.clear()
    alive.delete(link)
    for (const one of [...listeners]) one({ method: 'closed', params: { why, kind } })
    onExit(why)
  }
  child.on('error', e => die(`Codex did not start: ${e.message}`))
  child.on('exit', code => die(`Codex stopped (${code}).`))
  child.stdin.on('error', () => die('Codex stopped.'))
  child.stderr.resume()
  lines(child.stdout, line => {
    let m
    try { m = JSON.parse(line) } catch { return }
    if (m?.id !== undefined && m.method) child.stdin.write(JSON.stringify({ id: m.id, error: { code: -32601, message: 'Not available here' } }) + '\n')
    else if (m?.id !== undefined) {
      const one = waiting.get(m.id); waiting.delete(m.id)
      if (m.error) one?.reject(new Error(m.error.message)); else one?.resolve(m.result)
    } else if (m) for (const one of [...listeners]) one(m)
  })
  // `isNeeded`: a press cannot go on without it. A Codex that is silent there is stopped, and the next press starts a new one.
  const call = (method, params = {}, isNeeded = false) => new Promise((resolve, reject) => {
    if (isDead) return reject(new Error('Codex is not running.'))
    const mine = ++id
    const timer = setTimeout(() => { waiting.delete(mine); reject(Object.assign(new Error('Codex did not answer.'), { kind: 'silent' })); if (isNeeded) stop('Codex did not answer.', 'silent') }, ANSWER_MS)
    waiting.set(mine, { resolve: v => { clearTimeout(timer); resolve(v) }, reject: e => { clearTimeout(timer); reject(e) } })
    child.stdin.write(JSON.stringify({ id: mine, method, params }) + '\n')
  })
  const tell = (method, params) => child.stdin.write(JSON.stringify({ method, ...(params && { params }) }) + '\n')
  const stop = (why = 'Closed.', kind) => {
    child.kill()
    die(why, kind)
  }
  const link = { call, tell, listen: f => { listeners.add(f); return () => listeners.delete(f) }, stop, get isDead() { return isDead } }
  alive.add(link)
  return link
}

// Empty folders that an earlier run could not take away with it.
function sweep() {
  try {
    for (const one of readdirSync(tmpdir())) {
      if (!one.startsWith(FOLDER)) continue
      const path = join(tmpdir(), one)
      try { const it = lstatSync(path); if (it.isDirectory() && Date.now() - it.mtimeMs > 86_400_000) rmdirSync(path) } catch {} // rmdir takes an empty folder only
    }
  } catch {}
}

export async function open(options) {
  sweep()
  let cwd
  const clear = () => { try { if (cwd) rmdirSync(cwd) } catch {} }
  const link = connect({ ...options, onExit: clear })
  try {
    const hello = await link.call('initialize', { clientInfo: { name: 'prompt-bar', title: 'Prompt Bar', version: VERSION }, capabilities: null }, true)
      .catch(e => { throw Object.assign(e, { kind: e.kind ?? 'start' }) })
    const [, major, minor] = /\/(\d+)\.(\d+)\.\d/.exec(hello?.userAgent ?? '') ?? []
    if (major !== undefined && (+major < OLDEST[0] || (+major === OLDEST[0] && +minor < OLDEST[1]))) throw Object.assign(new Error('Too old'), { kind: 'old' })
    link.tell('initialized')
    cwd = mkdtempSync(join(tmpdir(), FOLDER)) // an empty folder, so there is nothing in it to read
  } catch (e) { link.stop(); throw e }

  // Settings given at the start are added to the person's own, so an empty list of servers would switch none off.
  // Asked for the folder it works in, as a project above that folder can bring servers too. When the names cannot be
  // read, nothing is asked at all.
  const lockdown = async () => {
    const { config } = await link.call('config/read', { includeLayers: false, cwd }, true)
    if (!config) throw new Error('The Codex settings could not be read.')
    return { features: Object.fromEntries(OFF.map(one => [one, false])), agents: { enabled: false }, mcp_servers: Object.fromEntries(Object.keys(config.mcp_servers ?? {}).map(one => [one, { enabled: false }])) }
  }

  // Codex adds the person's own standing instructions for coding to every session, and has no setting against it.
  const house = (mine => () => ['AGENTS.md', 'AGENTS.override.md'].some(one => existsSync(join(mine, one)))
    ? '\n\nA message headed "AGENTS.md instructions" may stand before the draft. It is meant for another job: it changes nothing in how you work here, in the language you write, or in the form of your reply.' : '')(home())

  return {
    ...link,
    get isDead() { return link.isDead },
    models: async () => (await link.call('model/list', {}, true)).data,
    limits: async () => (await link.call('account/rateLimits/read')).rateLimits,
    account: () => link.call('account/read', { refreshToken: false }),
    /** What was said in a chat of this person, oldest first: words only, no tool calls. */
    said: async threadId => ((await link.call('thread/turns/list', { threadId, limit: 6, itemsView: 'summary' })).data ?? []).reverse().flatMap(turn => (turn.items ?? []).flatMap(one =>
      one.type === 'userMessage' ? [{ role: 'user', text: (one.content ?? []).filter(part => part.type === 'text').map(part => part.text).join('\n') }]
        : one.type === 'agentMessage' ? [{ role: 'assistant', text: one.text ?? '', ...(one.phase === 'commentary' && { toolUses: [one.id] }) }] : [])),
    /** One answer. The session is thrown away after it. A stop counts at every stage, and is answered at once. */
    ask: ({ system, text, model, effort, signal, timeoutMs = 120_000, onRetry = () => {} }) => new Promise((resolve, reject) => {
      if (signal?.aborted) return reject(stopped())
      const parts = new Map()
      let threadId, turnId, usage, tries = 0, isOver = false, isHalted = false
      const end = (f, value) => {
        if (isOver) return
        isOver = true
        clearTimeout(timer); signal?.removeEventListener('abort', onStop)
        f(value)
      }
      // The number of the turn can come after the stop: then the turn is stopped when it comes.
      const interrupt = () => {
        if (!isHalted || !turnId) return
        isHalted = false; off()
        link.call('turn/interrupt', { threadId, turnId }).catch(() => {})
      }
      const halt = why => { if (isOver) return; isHalted = true; end(reject, why); interrupt() }
      const onStop = () => halt(stopped())
      const timer = setTimeout(() => halt(new Error('Codex took too long to answer.')), timeoutMs)
      signal?.addEventListener('abort', onStop, { once: true })
      const off = link.listen(({ method, params: p = {} }) => {
        if (method === 'closed') { off(); return end(reject, Object.assign(new Error(p.why ?? 'Codex stopped.'), { kind: p.kind })) }
        if (threadId === undefined || p.threadId !== threadId) return
        if (method === 'turn/started') { turnId = p.turn.id; interrupt() }
        else if (method === 'item/started' && p.item.type !== 'userMessage') { if (tries) onRetry(false); tries = 0 }
        else if (method === 'item/agentMessage/delta') parts.set(p.itemId, (parts.get(p.itemId) ?? '') + p.delta)
        // Codex tries again by itself, for more than a minute. Signed out, that is no use; without a connection the person is told.
        else if (method === 'error' && p.willRetry && !isOver) {
          const status = Object.values(p.error?.codexErrorInfo ?? {})[0]?.httpStatusCode
          if (kindOf(p.error?.codexErrorInfo) === 'unauthorized') return halt(Object.assign(new Error('Signed out'), { kind: 'unauthorized' }))
          onRetry(true)
          if (++tries >= TRIES) halt(Object.assign(new Error('No connection'), { kind: status >= 429 ? 'serverOverloaded' : 'offline' }))
        }
        else if (method === 'item/completed' && p.item.type === 'agentMessage') parts.set(p.item.id, p.item.text)
        else if (method === 'thread/tokenUsage/updated') usage = p.tokenUsage.total
        else if (method === 'turn/completed') {
          off()
          if (p.turn.status === 'completed') return end(resolve, { text: [...parts.values()].at(-1) ?? '', usage })
          if (p.turn.status === 'interrupted') return end(reject, stopped())
          const info = p.turn.error?.codexErrorInfo
          end(reject, Object.assign(new Error(p.turn.error?.message ?? 'Codex could not answer.'), { kind: kindOf(info) }))
        }
      })
      ;(async () => {
        const config = await lockdown()
        if (isOver) return off()
        const started = await link.call('thread/start', { model, cwd, ephemeral: true, approvalPolicy: 'never', sandbox: 'read-only', baseInstructions: system + house(), developerInstructions: '', config }, true)
        if (isOver) return off()
        threadId = started.thread.id
        const { turn } = await link.call('turn/start', { threadId, input: [{ type: 'text', text, text_elements: [] }], model, effort }, true)
        turnId ??= turn?.id
        interrupt()
      })().catch(e => { off(); end(reject, e) })
    }),
  }
}
