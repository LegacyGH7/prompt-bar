// The panel's own small MCP server. It speaks JSON lines, runs on this computer only and opens no port.
import { randomUUID } from 'node:crypto'
import { lstatSync, mkdirSync, readdirSync, readFileSync, renameSync, unlinkSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { HOME, VERSION, lines, open, stopAll } from './codex.mjs'
import { NAMES, work } from './work.mjs'

const PAGE = 'ui://prompt-bar/panel'
const read = name => readFileSync(new URL(name, import.meta.url), 'utf8')
const icons = [{ src: 'data:image/svg+xml,' + encodeURIComponent(read('./icon.svg')), mimeType: 'image/svg+xml', sizes: ['any'] }]

// ---- Codex: started at the first press, stopped after five quiet minutes
const IDLE_MS = 5 * 60_000
let link, idle, busy = 0
async function codex() {
  const mine = link ??= open(process.env.PROMPT_BAR_FAKE ? { command: process.execPath, args: [process.env.PROMPT_BAR_FAKE] } : undefined)
  let one
  try { one = await mine } catch (e) { if (link === mine) link = undefined; throw e }
  if (!one.isDead) return one
  // Two presses can find the same dead one: only the first may put it away, or a live one would be lost.
  if (link === mine) link = undefined
  return codex()
}
async function using(f) {
  clearTimeout(idle); busy++
  try { return await f(await codex()) } finally {
    if (--busy === 0) { idle = setTimeout(async () => { const one = await link?.catch(() => undefined); link = undefined; one?.stop() }, IDLE_MS); idle.unref() }
  }
}

// ---- The person's choices
const FILE = join(HOME, 'prompt-bar.json')
const FIRST = { fix: { model: 'gpt-6.2-sol', effort: 'low' }, master: { model: 'gpt-6.3-astra', effort: 'medium' }, advanced: { model: 'gpt-6.3-astra', effort: 'medium' } }
const saved = () => { try { const it = JSON.parse(readFileSync(FILE, 'utf8')); return it && typeof it === 'object' ? it : {} } catch { return {} } }
/** Written beside it first: a file cut off halfway would lose what was there. */
const replace = (path, text) => { const own = `${path}.${process.pid}.tmp`; writeFileSync(own, text); renameSync(own, path) }
const choose = some => { mkdirSync(HOME, { recursive: true }); replace(FILE, JSON.stringify({ ...saved(), ...some }, null, 2)) }
/** A model the person chose and that is no longer offered is said, never swapped for another one. A level is fitted. */
function pick(models, job, wanted = saved()[job]) {
  const fits = one => one && models.find(m => m.model === one.model)
  if (typeof wanted?.model === 'string' && !fits(wanted)) return { model: wanted.model, effort: String(wanted.effort ?? ''), isGone: true }
  const model = fits(wanted) ?? fits(FIRST[job]) ?? models.find(m => m.isDefault) ?? models[0]
  const effort = [wanted?.effort, FIRST[job].effort, model?.defaultReasoningEffort].find(e => model?.efforts.includes(e)) ?? model?.efforts[0]
  return { model: model?.model, effort }
}

// ---- What stands in the panel of each chat. The app itself forgets it when the tab closes. One file for each chat, gone
// after a week, and at once when the panel is emptied.
const KEPT = join(HOME, 'prompt-bar-drafts'), WEEK = 7 * 86_400_000, MOST_KEPT = 400_000
const fileOf = chat => join(KEPT, `${/^[\w-]{6,80}$/.test(chat ?? '') ? chat : 'other'}.json`)
try {
  for (const one of readdirSync(KEPT)) {
    const path = join(KEPT, one)
    try { const it = lstatSync(path); if (it.isFile() && /\.(?:json|tmp)$/.test(one) && Date.now() - it.mtimeMs > WEEK) unlinkSync(path) } catch {}
  }
} catch {}
let known, knownAt = 0
async function models(isFresh = false) {
  if (known && !isFresh && Date.now() - knownAt < 3_600_000) return known
  // "ultra" and "persistent" are ways to work for hours, not to rewrite a draft.
  const list = (await using(c => c.models())).filter(m => !m.hidden).map(m => ({ model: m.model, name: m.displayName, isDefault: m.isDefault, defaultReasoningEffort: m.defaultReasoningEffort, efforts: m.supportedReasoningEfforts.map(e => e.reasoningEffort).filter(e => ['minimal', 'low', 'medium', 'high', 'xhigh', 'max'].includes(e)) }))
  if (list.length === 0) throw new Error('No models')
  knownAt = Date.now()
  return known = list
}

const KIND = {
  usageLimitExceeded: 'limit', rateLimitExceeded: 'limit', apiKeySpendLimitExceeded: 'limit', projectSpendLimitExceeded: 'limit', organizationSpendLimitExceeded: 'limit', sessionBudgetExceeded: 'limit',
  unauthorized: 'login', serverOverloaded: 'busy', flexUnavailable: 'busy', policyCapacityUnavailable: 'busy', contextWindowExceeded: 'long', modelNotFound: 'model',
  silent: 'silent', offline: 'offline', old: 'old', start: 'start', cyberPolicy: 'policy', bioPolicy: 'policy', misalignmentPolicyViolation: 'policy',
}
const WORDS = {
  limit: 'Your Codex limit is used up for now. Your draft is unchanged.',
  login: 'Codex is not signed in. Sign in to the ChatGPT app, then press it again.',
  busy: 'This model is too busy right now. Try again in a minute, or choose another one.',
  long: 'This draft is too long for this model. Shorten it, or choose another one.',
  model: 'Codex refused this model. Choose another one.',
  policy: 'The model would not work on this draft. Your draft is unchanged.',
  settings: 'Codex cannot read its settings file (config.toml). Correct it there, then try again.',
  silent: 'Codex did not answer. Your draft is unchanged. Press it again.',
  start: 'Codex could not be started from the panel. Update the ChatGPT app, then try again.',
  slow: 'It took too long, so it was stopped. Try a lower effort or a faster model.',
  offline: 'Codex cannot reach OpenAI. Check the internet connection, or your company\'s proxy. Your draft is unchanged.',
  old: 'This Codex is too old for the panel. Update the ChatGPT app, then open this tab again.',
  key: 'OpenAI refused your API key. Check it in Codex. Your draft is unchanged.',
  credit: 'Your OpenAI account has no credit left. Your draft is unchanged.',
  other: 'It could not finish. Check the connection, then press it again. Your draft is unchanged.',
}
let isKey = false // signed in with an API key, not with ChatGPT
const friendly = e => {
  const text = String(e?.message ?? e)
  const guess = [[/not found on this computer|did not start|^spawn\b/i, 'start'], [/configuration layers|invalid configuration|load configuration|config is no longer supported|settings could not be read/i, 'settings'], [/too many requests|\b429\b/i, 'busy'], [/usage limit|rate limit|quota|out of credits/i, 'limit'], [/at capacity|overloaded/i, 'busy'], [/context window|too long for/i, 'long'],
    [/not logged in|log ?in again|sign ?in again|unauthorized|\b401\b/i, 'login'], [/too long to answer/i, 'slow'], [/model .*(?:not (?:found|supported|exist)|does not exist)|unknown model|unsupported model/i, 'model']].find(([words]) => words.test(text))?.[1]
  const kind = KIND[e?.kind] ?? guess ?? 'other'
  return WORDS[isKey ? { login: 'key', limit: 'credit' }[kind] ?? kind : kind]
}

// ---- Presses. The page asks again and again how far one is, so no call stays open for long. A press goes on when its tab
// is closed: it is paid for, so its answer waits for the tab to come back.
const KEEP_MS = 600_000
const presses = new Map()
async function said(chat) {
  if (!chat || saved().chat === false) return []
  let timer
  // The clock starts when Codex is ready.
  const all = await using(c => Promise.race([c.said(chat), new Promise(r => { timer = setTimeout(r, 4000, []) })])).catch(() => [])
  clearTimeout(timer)
  return all.filter(one => typeof one.text === 'string' && one.text.trim() !== '')
}
const choices = () => { const mine = saved(); return { mode: mine.mode === 'advanced' ? 'advanced' : 'standard', readsChat: mine.chat !== false } }
const TOOLS = {
  async bar_info() {
    const [list, l, a] = await Promise.all([models(), using(c => c.limits()).catch(() => undefined), using(c => c.account()).catch(() => undefined)])
    isKey = a?.account?.type === 'apiKey'
    const cap = l?.individualLimit
    const limits = [l?.primary, l?.secondary].filter(Boolean).map(w => ({ used: Math.round(w.usedPercent), minutes: w.windowDurationMins, resetsAt: w.resetsAt }))
    if (cap && cap.limit !== 'unlimited') limits.push({ used: 100 - cap.remainingPercent, isSpend: true, resetsAt: cap.resetsAt })
    // Three do not fit beside the buttons: the emptiest says the least.
    if (limits.length > 2) limits.splice(limits.indexOf(limits.reduce((least, one) => one.used < least.used ? one : least)), 1)
    const mine = saved()
    return { models: list, picks: Object.fromEntries(Object.keys(NAMES).map(job => [job, pick(list, job)])), limits, version: VERSION,
      ...choices(), isSignedOut: a !== undefined && !a.account && a.requiresOpenaiAuth === true }
  },
  async bar_pick({ job, model, effort }) {
    if (!Object.hasOwn(NAMES, job)) throw new Error('Unknown button')
    const now = pick(await models(), job, { model, effort })
    if (now.isGone) throw Object.assign(new Error('Gone'), { kind: 'modelNotFound' })
    choose({ [job]: now })
    return { job, ...now }
  },
  async bar_set({ mode, readsChat }) {
    choose({ ...(['standard', 'advanced'].includes(mode) && { mode }), ...(typeof readsChat === 'boolean' && { chat: readsChat }) })
    return {}
  },
  async bar_kept(_, chat) { const own = choices(); try { return { ...own, state: JSON.parse(readFileSync(fileOf(chat), 'utf8')) } } catch { return own } },
  async bar_keep({ state }, chat) {
    const path = fileOf(chat)
    if (!state || typeof state !== 'object') { try { unlinkSync(path) } catch {} return {} }
    const text = JSON.stringify(state)
    if (text.length > MOST_KEPT) throw new Error('Too long to keep')
    mkdirSync(KEPT, { recursive: true, mode: 0o700 })
    replace(path, text)
    return {}
  },
  async bar_start({ job, draft, isForced, readsChat }, chat) {
    if (!Object.hasOwn(NAMES, job)) throw new Error('Unknown button')
    const id = randomUUID(), stop = new AbortController(), at = Date.now()
    const one = { stop, result: undefined, note: undefined }
    presses.set(id, one)
    const rewriting = (async () => {
      let chosen = pick(await models(), job)
      if (chosen.isGone) chosen = pick(await models(true), job)
      if (chosen.isGone) return { how: 'none', isChoice: true, say: `${NAMES[job]} is set to ${chosen.model}, which your Codex does not offer any more. Choose another one here. Nothing was sent.` }
      let read = 0
      const done = await work({ job, draft, isForced: isForced === true, recent: async () => { const all = readsChat === false ? [] : await said(chat); read = Math.min(6, all.length); return all } }, async (system, text) =>
        (await using(c => c.ask({ system, text, model: chosen.model, effort: chosen.effort, signal: stop.signal, onRetry: isTrying => { one.note = isTrying ? 'No answer from OpenAI yet, still trying…' : undefined },
          timeoutMs: !/low|medium/.test(chosen.effort) ? 600_000 : job === 'advanced' ? 300_000 : 180_000 }))).text)
      return { ...done, read, with: `${chosen.model} ${chosen.effort}` }
    })().catch(e => {
      if (KIND[e?.kind] === 'model') knownAt = 0
      return stop.signal.aborted || e?.isStopped ? { how: 'stopped', say: 'Stopped. Your draft is unchanged.' } : { how: 'none', say: friendly(e) }
    })
    const halted = new Promise(r => stop.signal.addEventListener('abort', () => r({ how: 'stopped', say: 'Stopped. Your draft is unchanged.' }), { once: true }))
    one.done = Promise.race([halted, rewriting]).then(result => { one.result = { ...result, ms: Date.now() - at }; setTimeout(() => presses.delete(id), KEEP_MS).unref() })
    return { id }
  },
  async bar_wait({ id }) {
    const one = presses.get(String(id))
    if (!one) return { how: 'none', isLost: true, say: 'The rewrite that was running is gone. Press the button again.' }
    let timer
    await Promise.race([one.done, new Promise(r => { timer = setTimeout(r, one.note ? 2000 : 6000) })])
    clearTimeout(timer)
    return one.result ?? { how: 'busy', note: one.note }
  },
  async bar_stop({ id }) { presses.get(String(id))?.stop.abort(); return {} },
}
const text = { type: 'string' }, flag = { type: 'boolean' }
const inner = (name, properties, required = Object.keys(properties), readOnlyHint = true) => ({
  name, description: 'Used by the Prompt Bar panel itself.', inputSchema: { type: 'object', properties, required, additionalProperties: false },
  annotations: { readOnlyHint, destructiveHint: false, openWorldHint: false }, _meta: { ui: { visibility: ['app'] } },
})
const LIST = [
  { name: 'prompt_bar', title: 'Prompt Bar', description: 'Opens the Prompt Bar panel, where the user tidies or rewrites a draft before sending it. Only for the user to open: do not call it by yourself.', icons,
    inputSchema: { type: 'object', properties: {} }, annotations: { readOnlyHint: true, destructiveHint: false, openWorldHint: false },
    _meta: { ui: { resourceUri: PAGE, visibility: ['app'], entrypoints: [{ type: 'thread' }] }, 'openai/ui': { entrypoints: [{ type: 'thread' }] } } },
  inner('bar_info', {}), inner('bar_pick', { job: text, model: text, effort: text }, undefined, false), inner('bar_set', { mode: text, readsChat: flag }, [], false),
  inner('bar_kept', {}), inner('bar_keep', { state: { type: ['object', 'null'] } }, undefined, false),
  inner('bar_start', { job: text, draft: text, isForced: flag, readsChat: flag }, ['job', 'draft']), inner('bar_wait', { id: text }), inner('bar_stop', { id: text }),
]
// Read once: an update may take this version's folder away while the panel is open.
const HTML = read('./panel.html').replaceAll('{{VERSION}}', VERSION)
const page = () => ({ uri: PAGE, name: 'Prompt Bar', mimeType: 'text/html;profile=mcp-app' })
const LOOK = { ui: { prefersBorder: false, permissions: { clipboardWrite: {} } }, 'openai/ui': { availableDisplayModes: ['fullscreen'], preferredDisplayMode: 'fullscreen' } }

async function handle(method, params = {}) {
  if (method === 'initialize') return { protocolVersion: ['2025-06-18', '2025-11-25'].includes(params.protocolVersion) ? params.protocolVersion : '2025-11-25', capabilities: { tools: {}, resources: {} }, serverInfo: { name: 'prompt-bar', title: 'Prompt Bar', version: VERSION, icons } }
  if (method === 'ping') return {}
  if (method === 'tools/list') return { tools: LIST }
  if (method === 'resources/list') return { resources: [page()] }
  if (method === 'resources/templates/list') return { resourceTemplates: [] }
  if (method === 'resources/read') {
    if (params.uri !== PAGE) throw Object.assign(new Error('Not found'), { code: -32002 })
    return { contents: [{ ...page(), text: HTML, _meta: LOOK }] }
  }
  if (method === 'tools/call') {
    if (params.name === 'prompt_bar') return { content: [{ type: 'text', text: 'The Prompt Bar panel is open.' }] }
    if (!Object.hasOwn(TOOLS, params.name)) throw Object.assign(new Error('Unknown tool'), { code: -32602 })
    try {
      // The chat beside the panel is named by Codex. The page cannot name another one.
      const out = await TOOLS[params.name](params.arguments ?? {}, params._meta?.threadId)
      return { content: [{ type: 'text', text: 'ok' }], structuredContent: out }
    } catch (e) { return { isError: true, content: [{ type: 'text', text: friendly(e) }] } }
  }
  throw Object.assign(new Error('Method not found'), { code: -32601 })
}
const write = m => process.stdout.write(JSON.stringify({ jsonrpc: '2.0', ...m }) + '\n')
lines(process.stdin, async line => {
  let m
  try { m = JSON.parse(line) } catch { return }
  if (m?.id === undefined || !m.method) return
  try { write({ id: m.id, result: await handle(m.method, m.params) }) } catch (e) { write({ id: m.id, error: { code: e.code ?? -32603, message: e.code ? e.message : 'Internal error' } }) }
})
const leave = () => { stopAll(); process.exit(0) }
process.stdin.on('end', leave); process.stdin.on('close', leave); process.stdout.on('error', leave); process.on('SIGTERM', leave); process.on('SIGINT', leave)
