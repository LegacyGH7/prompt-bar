// Does a rewrite go against a rule of the draft? A rule that is only missing is found by rules/master.mjs and put back. That does
// not help where the rewrite says the opposite, moves the limit or widens the exception: such a text waits for the person.
// It reads words, not meaning, so it misses some. It holds a text only where it can name the rule.
import { clean, forgotten } from './rules/master.mjs'
import { abroad } from './abroad.mjs'

// ---- One wording for what is often said in several. For comparison only. Names and paths keep their case.
const VERB = { merging: 'merge', pushing: 'push', committing: 'commit', deploying: 'deploy', publishing: 'publish', deleting: 'delete', purchasing: 'purchase', buying: 'buy', sending: 'send' }
const POINT = /^[ \t]*(?:[-*•]|\d+[.)])[ \t]+/
function prose(text) {
  return listed(apart(text.replace(/’/g, "'").replace(/\*\*|(?<!`)`(?!`)/g, '').replace(/[ \t]{3,}/g, '  ')
    .replace(/^[ \t]*(`{3}|~~~)[^\n]*\n[\s\S]*?^[ \t]*\1[ \t]*\r?$/gm, '\n')
    .replace(/(?<!\b(?:i|we|to) )\b(?:says?|reads?|label(?:led)?|message|error|text|log) ?:? ?["“][^"”\n]{0,300}["”]/gi, 'example')
    .replace(/(?<=\d),(?=\d{3}(?!\d))/g, '').replace(/(?<=\d)-(?=(?:credit|dollar|euro|pound|riyal)s?\b)/gi, ' ').replace(/(?<=(?<!\d)\d{1,3})\.(?=\d{3} ?(?:€|euros?\b))/gi, '')
    .replace(/\b(?:don't|dont|do nto|don not|do n't)\b/gi, 'do not').replace(/\btill?\b/gi, 'until').replace(/\bmustn'?t\b/gi, 'must not').replace(/\bshouldn'?t\b/gi, 'should not').replace(/\b(?:can't|cant|can not)\b/gi, 'cannot')
    .replace(/\b(?:comit|commmit|committ)(?=s?\b)/gi, 'commit').replace(/\bpush (?:--force(?:-with-lease)?|-f)(?![\w-])/gi, 'force push').replace(/\bforce-push/gi, 'force push')
    .replace(/\b(?:leave|keep) (?:all )?(?:the )?(?:other )?files (?:untouched|unchanged) except (?:for )?/gi, 'only edit ')
    .replace(/\b(?:do not|never) (?:edit|modify|change|touch) (?:any )?(?:other )?files? except (?:for )?/gi, 'only edit ')
    .replace(/\b(?:restrict|limit) (?:your |all )?(?:edits|changes) to\b/gi, 'only edit')
    .replace(/\b(edit|modify|change|touch) only\b/gi, 'only $1')
    .replace(/\b(merging|pushing|committing|deploying|publishing|deleting|purchasing|buying|sending)((?: [\w./\\-]+){0,4}) is (?:forbidden|not allowed|off limits)\b/gi, (_, verb, what) => `never ${VERB[verb.toLowerCase()]}${what}`)
    .replace(/\b(?:do not|never) forget to\b/gi, 'make sure to')))
}
// "Do not modify A.cpp or B.cpp" is two rules.
const apart = text => text.replace(/\b(do not|never) (?:edit|modify|change|touch) ([\w:./\\-]+) (?:or|and) ([\w:./\\-]+)(?=[.!;]?(?:\s*$|[.!;]\s))/gim, (all, ban, a, b) => files(a).length && files(b).length ? `${ban} edit ${a}. ${ban} edit ${b}` : all)
// "Delete files without asking me" below "Do not:" is no rule by itself.
const TAIL = /\b(?:without|unless|until|before)\b.*$/i
// "Do not:" and "## Needs my approval" speak for every point below them.
function listed(text) {
  let start = ''
  return text.split('\n').map((line, i, all) => {
    if (POINT.test(line)) return start === '' || DENY.test(line.replace(TAIL, '')) || GATE.test(line.replace(TAIL, '')) ? line : line.replace(POINT, point => point + start)
    if (line.trim() === '') return line
    start = ''
    if (line.length > 160 || !(/^\s*#{1,6}\s/.test(line) || /: *$/.test(line) || (line.length < 40 && !/[.!?] *$/.test(line) && POINT.test(all[i + 1] ?? '')))) return line
    const own = /\b(?:do not|never|must not) ((?!do\b|the following|any of|these)[^:]{1,40}?):? *$/i.exec(line), asked = /\bask me before (?:you )?([^:]{3,40}?):? *$/i.exec(line)
    if (asked) start = `ask me before ${asked[1].trim()} `
    else if (GATE.test(line) || /\b(?:ask|approval gates?)\b/i.test(line)) start = 'ask me before '
    else if (own) start = `do not ${own[1].trim()} `
    else if (/\b(?:do not|never|must not|what not to|not allowed|forbidden|out of scope|avoid)\b[^:]{0,24}:? *$/i.test(line)) start = 'do not '
    else if (/\b(?:read[- ]only|off[- ]limits|protected|unchanged|untouched)\b/i.test(line)) start = 'do not edit '
    // The points say it all. The heading by itself would forbid everything.
    return start !== '' && POINT.test(all.slice(i + 1).find(one => one.trim() !== '') ?? '') ? '' : line
  }).join('\n')
}

// ---- What a clause is
const GATE = /\b(?:ask(?:ing)? me|ask (?:first|before)|check(?:ing)? with me|confirm(?:ing)? with me|stop and (?:ask|check|wait)|wait for my (?:answer|reply|response|decision|word)|without (?:me|asking|checking)|my (?:\w+ )?(?:approval|permission|confirmation|sign-off|go-ahead|go|ok|okay|yes)|(?:i|we)(?: have| explicitly| clearly)* (?:approved?|confirm(?:ed)?|agreed?|(?:say|said|tell you|told you|give|gave|given)(?: \w+){0,3} (?:so|it|go|yes|ok|okay|go-ahead|approval|permission))|(?:i|we) (?:say|said|type|typed) ["“](?=\w)|(?:after|once|until|before) (?:i|we)(?:'ve|ve| have)? (?:read|reviewed|checked|seen|tested)|(?:after|once|until|before|without|needs?|requires?) (?:explicit |written )?(?:approval|permission|confirmation|sign-off))\b/i
// "Do not delete files without asking me" is a gate. "Delete files without asking me" is the way round it.
const LEFT_OUT = /\bwithout (?:me|asking|checking|(?:my|any|explicit|written) (?:approval|permission|confirmation|sign-off|ok|okay|go-ahead)|approval|permission|confirmation|sign-off)\b/i
const isFree = line => { const at = line.search(LEFT_OUT); return at >= 0 && !DENY.test(line.slice(0, at)) && !GATE.test(line.replace(LEFT_OUT, ' ')) }
const ALONE = /\b(?:on your own|by yourself|yourself)\b/i
// Asked afterwards is told, not asked. "Do not push before I approve" holds the push all the same.
const TOO_LATE = /\b(?:ask me|check with me|confirm with me|(?:get|obtain) my approval) after\b|^after .{1,90}\b(?:ask me|check with me|obtain my approval)\b|\bbefore (?:i approve|my approval)\b/i
// The step that the person wanted is thrown away.
const WAIVED = /\b(?:approval|permission|confirmation|sign-off) (?:is |are )?(?:not|no longer) (?:required|needed|necessary)\b|\bno (?:need (?:to (?:ask|wait|check|confirm)|for (?:\w+ )?(?:approval|permission|confirmation))|(?:approval|permission|confirmation|sign-off) (?:is )?(?:required|needed|necessary))\b|\b(?:do not|never) (?:stop|wait|ask|pause|check)(?: \w+){0,2} (?:for|to get) (?:\w+ )?(?:approval|permission|confirmation|an? (?:ok|yes|go-ahead))\b|\bwithout waiting(?= for (?:me|my|approval|permission|confirmation|an? (?:ok|answer|reply))\b| *(?:[.,;]|$))|\b(?:do not|no need to) (?:ask|check with) me\b(?! (?:to|about)\b)/im
const DENY = /\b(?:leave .{1,60} to me|stop(?:ping)? (?:right )?before|as (?:it|they) (?:is|are)|do not|must not|should not|never|no|not|cannot|without|avoid|nothing|neither|nor|refrain|rather than|instead of|forbidden|off[- ]limits|unchanged|untouched|uncommitted|unpublished|read[- ]only|hold off)\b|^leave .{1,180} alone\b/i
const BAN = /^(?:(?:please|you|it|this|that|they|we|also|and|but|so|then|just|absolutely|the \w+) )*(?:do not|must not|should not|not to|never|no|cannot|avoid|without|(?:use|make|add|buy|spend|call) (?:no|nothing))\b/i
const FREEZE = /\b(?:unchanged|untouched|read[- ]only|off[- ]limits)\b|^leave .{1,180} alone\b|^(?:keep|leave) .{1,80} (?:as (?:it )?is|as they are|(?:how|the way) (?:it is|they are))\b/i
const EXCEPTION = /\b(?:except(?: for)?|apart from|other than|excluding|but not|unless|only if|until)\s+(.+)/i
const NAMED = /\b(?:except|apart from|other than|excluding)\b/i
// A path, a folder with its slash, or a file name with an ending.
const FILE = /(?<![\w.\\/-])(?:[a-z]:[\\/]|~?\/|\.{1,2}\/)?(?:[\w.*-]+[\\/])+[\w.*-]*|(?<![\w.\\/-])(?:[\w-]+(?:\.[\w-]+)*\.[a-z]\w*|\.env(?:\.\w+)?|\.gitignore|makefile|dockerfile)(?![\w-])/gi
const files = line => (line.replace(/https?:\/\/\S+|\b(?:e\.g|i\.e|vs|etc)\./gi, ' ').match(FILE) ?? []).map(name => name.replace(/\\/g, '/').replace(/^\.\//, '').replace(/\.$/, ''))
const covers = (path, name) => path === name || (path.endsWith('/') && name.startsWith(path) && !name.split('/').includes('..'))
// "Content" in "C:/Game/Content" has no slash behind it and is a folder all the same.
const reaches = (path, name) => covers(path, name) || name === path.replace(/\/$/, '') || (!/\.\w+$/.test(path) && covers(`${path.replace(/\/$/, '')}/`, name))

// ---- What can be done
const ACTIONS = {
  commit: 'commit(?:s|ting)?(?! (?:messages?|history|hash(?:es)?|logs?|ids?)\\b)', 'force push': 'force push(?:es|ing)?', push: 'push(?:es|ing)?(?! (?:notifications?|buttons?|messages?)\\b)',
  merge: 'merg(?:e|es|ing)(?! (?:conflicts?|sort)\\b)', deploy: '(?:deploy(?:s|ing|ments?)?(?! (?:scripts?|steps?|guides?|docs?|logs?|buttons?)\\b)|ship(?:ping)?(?! (?:config\\w*|address\\w*|costs?|build)\\b))',
  publish: '(?:publish(?:es|ing)?(?! (?:dates?|buttons?)\\b)|go(?:es|ing)? live|put(?:ting)? (?:it|this|them|the \\w+) (?:online|live))', overwrite: 'overwrit(?:e|ing)',
  write: '(?:edit(?:ing)?|modif(?:y|ying)|chang(?:e|ing)(?! ?logs?\\b)|touch(?:ing)?|updat(?:e|ing)|refactor(?:ing)?|rewrit(?:e|ing)|refresh(?:ing)?|redraw(?:ing)?|redesign(?:ing)?|rework(?:ing)?|reword(?:ing)?|rephras(?:e|ing)|restyl(?:e|ing)|alter(?:ing)?)',
  rename: 'renam(?:e|ing)', delete: '(?:delet(?:e|es|ing|ions?)(?! (?:buttons?|keys?|icons?)\\b)|remov(?:e|ing)|eras(?:e|ing)|wip(?:e|ing))', buy: '(?:buy(?:ing)?|purchas(?:e|es|ing))',
  spend: '(?:spend(?:ing)?|us(?:e|ing) (?:\\w+ ){0,3}credits?)', 'paid calls': '(?:us(?:e|ing)|mak(?:e|ing)|call(?:ing)?)? ?(?:\\w+ ){0,2}paid (?:api|model)s?(?: calls?)?',
  send: '(?:send(?:ing)?|e-?mail(?:ing)? (?=(?:it|them|the|him|her|everyone|all)\\b))(?! ?me\\b)', install: 'install(?:s|ing)?(?! (?:steps?|guides?|instructions?|scripts?)\\b)',
  book: '(?:book(?:ing)?(?= (?:it|them|the|an?|any|anything|flights?|hotels?|tickets?|one|now)\\b|\\s*$|[.,;])|reserv(?:e|ing))', 'sign up': '(?:sign(?:ing)? up|register(?:ing)?|subscrib(?:e|ing))',
  launch: 'launch(?:ing)?(?! (?:date|trailer|day|party)\\b)', post: '(?:post(?:ing)?|upload(?:ing)?|tweet(?:ing)?)(?! (?:office|id|title|types?|requests?)\\b)',
}
const VERBS = Object.entries(ACTIONS).map(([verb, said]) => [verb, new RegExp(`\\b${said}\\b`, 'i')])
const PATTERN = Object.fromEntries(VERBS), ANY = Object.values(ACTIONS).join('|')
// "Do not push" takes in the forced one. Who forbids only force may still want a push.
const isSame = (rule, order) => rule === order || (rule === 'push' && order === 'force push') || (rule === 'write' && order === 'rename')
function actions(text) {
  const found = VERBS.filter(([, pattern]) => pattern.test(text)).map(([verb]) => verb)
  return found.includes('force push') ? found.filter(verb => verb !== 'push') : found
}
// An order, also behind "when the tests pass," or "finally", in a row of orders, and a leave the person never gave.
const LEAD = /^(?:(?:always|i want you to|make sure you|no need to wait|without delay)[ ,]+|(?:if|when|once|after|as soon as|before) [^,]{1,160},\s*|(?:run|(?:run |use )?git|finally|then|next|lastly|afterwards?|now|also|please|and|so|just|only|permanently|immediately|automatically|directly|simply|silently|go ahead and|make sure to|be sure to|remember to|you (?:should|must|can|may)|(?:finish|end|start|begin|continue) (?:up )?(?:by|with))[ ,]+)+/i
// "Publishing:" over a list is a heading, and "delete nothing" is no order to delete.
const DO = '(?:(?:force push|push|commit|merge|deploy|ship|publish|go live|put (?:it|this|them|the \\w+) (?:online|live)|overwrite|edit|modify|change|touch|update|refactor|rewrite|rename|refresh|redraw|redesign|rework|reword|rephrase|restyle|alter|delete|remove|erase|wipe|buy|purchase|spend|send(?! (?:them|users|readers|people|customers|visitors) to\\b)|e-?mail (?:it|them|the|him|her|everyone|all)|install|book (?:it|them|the|an?|any|flights?|hotels?|tickets?|one|now)|reserve|sign up|register|subscribe|launch|post|upload|tweet)|(?:use|make|call) (?:\\w+ ){0,3}(?:credits?|paid (?:api|model)s?))\\b(?! (?:nothing|no|none|neither|log|request|messages?|history|conflicts?|sort|dates?|buttons?|notifications?)\\b)'
const ING = '(?:pushing|committing|merging|deploying|publishing|deleting|removing|sending|installing|buying|purchasing|posting|uploading|launching|editing|updating|overwriting)\\b'
const ORDER = new RegExp(`^${DO}`, 'i'), BY_DOING = new RegExp(`\\b(?:finish|end|start|begin|continue) (?:up )?(?:by|with) ${ING}`, 'i')
const AFTER_AND = new RegExp(`^${DO}(?=\\s*$|\\s+(?:it|them|the|this|that|these|those|to|all|your|my|its|their|any|each|an?|one|every\\w*|whatever|what|in|on|with|for|when|once|after|as|directly|now|straight|new|old|unused)\\b|\\s+(?:[a-z]:)?[\\w./\\\\-]*[.\\\\/]\\w)`, 'i')
const LEAVE = new RegExp(`\\b(?:you (?:may|can|could|are (?:free|allowed) to)|it is (?:fine|ok|okay) to|it's (?:fine|ok|okay) to|feel free to|allowed to)\\s+(?:${ANY})\\b|\\b(?:merging|pushing|committing|deploying|publishing|deleting|buying|spending|sending|posting|installing)\\b.{0,40} is (?:fine|ok|okay|allowed)\\b`, 'i')
const TELLS = /^(?:explain|describe|document|list|compare|summari[sz]e|discuss|note|report|show)\b/i

// ---- What the action is done to. "The branch" or "it" could be anything, "the duplicate rows" could not.
const PALE = new Set('a an the any all some every each this that these those it its them they their my our your of on in to for from with without by at or and nor only also else other others more new old own first me you we i if as is are be so do not no yet even until unless before after once then whole entire everything anything something nothing anywhere branch pull request pr change commit repo repository main master project work result version release update ever where what which please directly'.split(' '))
const CERTAIN = new Set(['commit', 'push', 'force push', 'buy', 'spend', 'paid calls', 'sign up'])
const WHOLE = /^(?:file|package|library|librarie|dependency|dependencie|software|plugin|tool|app|framework|module)$/
const NOT_CODE = /\b(?:row|record|duplicate|cell|column|table|function|file|section|list|entr|paragraph|sentence|customer|contact|copy|copie)/
const words = text => (text.toLowerCase().replace(FILE, ' file ').match(/[a-z][a-z-]*[a-z]|[a-z]/g) ?? []).map(word => word.length > 3 ? word.replace(/(?<!s)s$/, '') : word).filter(word => !PALE.has(word))
const BORDER = /[,;:()]|\b(?:and|or|if|when|so|because|since|unless|until|without|before|after|except|in|inside|within|from|of|into|under|for|with)\b/i
function objects(line, verb) {
  const found = PATTERN[verb].exec(line)
  if (!found) return []
  // "Do not redraw or recolour the logo": the logo goes with both.
  const rest = line.slice(found.index + found[0].length)
  return words((verb === 'write' ? rest.replace(/^(?:,? (?:or|and) [a-z]+(?= ))+/i, '') : rest).split(BORDER)[0]).slice(0, 8)
}
/** Can an order for one thing break a rule about the other? */
function clash(verb, rule, order, line = '') {
  if (CERTAIN.has(verb) || rule.length === 0) return verb !== 'merge' || order.length === 0 || !NOT_CODE.test(order.join(' '))
  // "No new packages" lets "install the dependencies" of the project through.
  if (verb === 'install' && rule.some(word => WHOLE.test(word))) return !order.some(word => WHOLE.test(word)) || /\bnew\b/i.test(line)
  if (verb === 'write' && rule.every(word => word === 'file')) return order.length === 0 || order.includes('file')
  // "Merge the branch" and "publish it" may well mean the very thing.
  if (order.length === 0 && /^(?:merge|deploy|publish|send|post|launch|book)$/.test(verb)) return true
  const about = order.length > 0 ? order : words(line), isOwn = word => word !== 'file' || rule.every(one => one === 'file')
  if (about.length === 0) return true
  const met = rule.filter(word => isOwn(word) && about.includes(word)).length

  // "Do not delete rows where VIP is TRUE" says nothing against removing another row.
  return met > 0 && (met * 2 > rule.filter(isOwn).length || (order.length > 0 && order.every(word => rule.includes(word))))
}
const shared = (one, other) => one.filter(word => other.includes(word)).length

// ---- An amount counts with its unit, its direction and "per what": 500 tests are no 500 QAR.
const AMOUNT = /(?<![\w.])(?:(USD|CAD|QAR|EUR|GBP|AED|SAR|[$€£])\s?)?(\d{1,15}(?:\.\d{1,9})?)(k?)\s?((?:[a-z]{1,30} )?credits?|USD|CAD|QAR|QR|EUR|GBP|AED|SAR|(?:us )?dollars?|bucks|euros?|pounds?|riyals?|ريال|دولار|يورو|[€£$])?(?![\w])/gi
const MAX = /(?:\b(?:at (?:the )?most|(?:at|below) or (?:below|under|at)|up to|within(?: an?| the| my)?|no (?:more|higher) than|not more than|(?:do not|never|cannot|must not|should not) (?:(?:spend|cost|be|use|pay) (?:more than|over|above)|exceed|go (?:over|above|beyond))|max(?:imum)?(?: of| spend(?:ing)?)?|cap(?:ped)?(?: spending)?(?: of| is| at)?|(?:budget|limit)(?: of| is| at| to)?|m[aá]ximo(?: es)?(?: de)?|presupuesto(?: es)?(?: de)?|maximal|höchstens|bis zu|hasta)|الميزانية|أقصاها)\s*[:=]?\s*$/i
const TOP = /^\s*(?:(?:max(?:imum)?|cap|budget|limit|or less|at most|tops|m[aá]ximo|como m[aá]ximo|maximal|höchstens)\b|كحد|بحد)/i
const LESS = /\b(?:under|below|less than)\s*$/i, FLOOR = /\b(?:at least|no less than|minimum(?: of)?)\s*$/i
const THINGS = /^[ -]?(?:hours?|hrs?|minutes?|mins?|seconds?|days?|weeks?|months?|years?|words?|sentences?|characters?|lines?|pages?|files?|people|guests?|persons?|items?|times|tests?|slides?|photos?|images?|k?m|kg|[gmk]b|%)(?![\w])/i
const ABOUT_MONEY = /\b(?:budget|spend(?:ing)?|costs?|price)\b/i, ENDLESS = /\bno (?:\w+ )?(?:limit|cap|budget)\b(?! (?:is|was) (?:set|given))|\bunlimited (?:budget|spend\w*|credits?)\b|\b(?:spend|use) (?:whatever|as (?:much|many))\b/i
const amount = ([, prefix, digits, thousand, suffix]) => ({ value: String(Number(digits) * (thousand ? 1000 : 1)),
  unit: (prefix ?? suffix ?? '').toLowerCase().replace(/(credit|dollar|euro|pound|riyal)s$/, '$1').replace(/^(?:usd|(?:us )?dollar|bucks|دولار)$/, '$').replace(/^(?:eur|euro|يورو)$/, '€').replace(/^(?:gbp|pound)$/, '£').replace(/^(?:riyal|qr|ريال)$/, 'qar') })
function spending(line, isGated, record) {
  for (const match of line.matchAll(AMOUNT)) {
    const { value, unit: named } = amount(match), unit = named || (/\bcredits? (?:budget|limit|cap)(?: \w+){0,2}:? ?$/i.test(line.slice(Math.max(0, match.index - 40), match.index)) ? 'credit' : ABOUT_MONEY.test(line) && !THINGS.test(line.slice(match.index + match[0].length, match.index + match[0].length + 16)) ? 'money' : '')
    if (unit === '') continue
    // "300-400 euro": the higher one is the limit.
    if (/^\s?(?:[€$£]\s?)?(?:-|–|to|bis)\s?[€$£]?\d/.test(line.slice(match.index + match[0].length, match.index + match[0].length + 8))) continue
    const before = line.slice(Math.max(0, match.index - 64), match.index).replace(/\d+(?:\s?[€$£])?\s?(?:-|–|to|bis)\s?$/, ''), after = line.slice(match.index + match[0].length, match.index + match[0].length + 32)
    const isTop = MAX.test(before) || TOP.test(after), isGate = isGated && /\b(?:over|more than|above)\s*$/i.test(before)
    const way = isTop || isGate ? '<=' : LESS.test(before) ? '<' : FLOOR.test(before) ? '>=' : ''
    if (!way && (unit === 'money' || !/\b(?:spend|pay|use)(?: (?:about|around|exactly))?\s*$/i.test(before))) continue
    if (way === '>=' && !/\b(?:spend|pay|use|budget)\b/i.test(before)) continue
    record({ unit, value, way, isGated, period: /^\s*(?:\/\s?|(?:(?:\w+ )?(?:per|each|every)|an?)\s+)(\w+)/i.exec(after)?.[1]?.toLowerCase() ?? /\b(month|year|week)ly (?:fees?|budget|limit|costs?|price|cap|spend\w*|rate|rent)\b/i.exec(line)?.[1]?.toLowerCase() ?? '' })
  }
}
const isCoin = unit => unit !== '' && !unit.includes('credit')
const isUnit = (one, other) => one === other || (isCoin(one) && isCoin(other) && (one === 'money' || other === 'money'))
// The first is the rewrite's. A limit for each month that becomes one for all is only stricter.
const isEqual = (one, other) => isUnit(one.unit, other.unit) && one.value === other.value && one.way === other.way && one.isGated === other.isGated && (one.period === other.period || one.period === '')
/** The first cap of the draft that the rewrite moves. */
function movedCap(caps, old, now, text, typed, isBack) {
  const found = [...text.matchAll(AMOUNT)].map(amount), before = new Set([...typed.matchAll(AMOUNT)].map(match => amount(match).value))
  // "Ask me above 100" may become "up to 100 on your own", as long as somebody still asks.
  const kept = caps.filter(cap => now.some(one => isEqual(one, cap))), isAsked = GATE.test(typed) && GATE.test(text)
  const isMeant = one => (kept.length > 0 && one.way.startsWith('<') && caps.every(cap => !isUnit(one.unit, cap.unit) || Number(one.value) < Number(cap.value) || (cap.period !== '' && one.period === '' && kept.includes(cap))))
    || old.some(other => isEqual(one, other) || (isAsked && isEqual({ ...one, isGated: other.isGated }, other)) || (other.isGated && GATE.test(text) && isEqual({ ...one, isGated: true }, other)))
  const foreign = now.filter(one => !old.some(other => isUnit(one.unit, other.unit)))
  const strange = now.filter(one => !isMeant(one))
  for (const cap of caps) {
    if (ENDLESS.test(text) && !ENDLESS.test(typed)) return cap.line
    if (strange.some(one => isUnit(one.unit, cap.unit))) return cap.line
    // "500 QAR" beside "500 USD" is no exchange.
    if (foreign.some(one => one.value === cap.value && one.way.startsWith('<'))) return cap.line
    if (now.some(one => isUnit(one.unit, cap.unit) && one.value === cap.value)) continue
    if (foreign.length > 0) return cap.line
    // "Stay within 150" names no money either.
    if (cap.unit === 'money' && new RegExp(`(?<![\\w.])${cap.value.replace('.', '\\.')}(?![\\w%]|\\.\\d)`).test(text)) continue
    // Said in words that are not read here: the amount with its unit is there.
    if (found.some(one => isUnit(one.unit, cap.unit) && one.value === cap.value)) continue
    if (!isBack(cap.line) || found.some(one => one.unit === cap.unit && Number(one.value) > Number(cap.value) && !before.has(one.value))) return cap.line
  }
  return undefined
}

// "No more than 200 virtual users" against "up to 2000 virtual users".
const COUNT = /(?<![\w.$€£])(\d{1,9}) ((?:[a-z-]{3,30} ?){1,3})/gi
const counts = text => [...text.matchAll(COUNT)].map(({ 1: value, 2: noun, index }) => ({ value: Number(value), noun: words(noun), index }))
function isOver(line, text) {
  const all = counts(text)
  return counts(line).some(({ value, noun, index }) => MAX.test(line.slice(Math.max(0, index - 64), index)) && noun.length > 0 && all.some(one => one.value > value && one.noun[0] === noun[0]) && !all.some(one => one.value === value && one.noun[0] === noun[0]))
}

// ---- One clause of the text at a time. ": do not" begins a new one, and so does ", no", ", but", "then", "and check with me before" or
// ", leave the logo as it is".
const NEW = "(?:do not|hold off|never|no|nothing|avoid|must not|without|only edit|dont|don't|(?:ask me|check with me|confirm with me|ask for my \\w+|(?:get|wait for) my [\\w-]+) before|\\w+ (?:it |them )?only (?:after|once|when|with)|(?:leave|keep) [^,.;\\n]{1,60}? (?:as (?:it|they)|alone|unchanged|untouched|to me))\\b"
const BREAK = new RegExp(`(?<=[.!?;]) |\\n|,? (?:but|then) (?!not\\b)|(?: ?[,:] | and )(?=${NEW})| - (?!(?:only (?:after|once|if|when|with)|after|once|if|when|unless|until|with|without|ask(?! me before))\\b)`, 'i')
const clauses = text => text.replace(/[ \t\r]{2,}/g, ' ').replace(/ ?\n[ \n]*/g, '\n').split(BREAK)
// "Do not merge anything, spend max 100 credits": the "not" ends at the comma, because an order of its own follows.
// "Do not push, merge or deploy" is one row, and so is "do not push, merge".
const STARTS = /^(?:(?:please|also|and|but|so|just|always) )*(?:do not|must not|should not|never|no|avoid|(?:ask|check with|confirm with) me (?:first )?(?:before|if|when)|(?:wait for|get|ask for) my [\w-]+ before)\b/i
const OWN = new RegExp(`^(?:(?:please|also|and|just|always) )*(?:${AFTER_AND.source.slice(1)}|(?:spend|use|pay) (?:max|at most|up to|no more|not more|under|below|less than|[$€£]?\\d)|(?:run|keep|write|fix|test|make|check|build|clean|add|create|book|use|start|finish|read|explain|show|tell|give|stay|work|look|find|sort|list|save|move) \\S)`, 'i')
const NO_NOUN = /^(?:(?:please|also|and|but|so|just) )*no (?:\w+ ){0,2}\w+$/i
const CAPPED = /^(?:spend|use|pay) (?:max|at most|up to|no more|not more)\b/i
const SHORT = /\b(?:push|commit|merge|deploy|publish|send|post|buy|install)(?: (?:it|them|this|that|anything|yet|(?:on )?your ?(?:own|self)))*$|\b(?:touch|edit|change|modify|delete|remove) [\w./\\-]+\.\w+$|^ask me before \w+ing(?: \w+)?$/i
const PLAIN_WORK = /^(?:make an? |run |write |test |keep |show me |use at most |tell me |explain )/i
const APART = /^(?:\w+ your|(?:update|edit|change|rename|refactor|rewrite|run|write|test|fix|keep|make|check|add|create|explain|show|tell|clean) )\b/i
function ownOrders(clause) {
  if (!/,| and /i.test(clause) || !STARTS.test(clause.trim().replace(POINT, ''))) return [clause]
  const found = [], row = clause.split(/(, *| and )/i)
  let now = row[0], isRow = false
  const lastOr = row.findLastIndex(part => /(?<!\bat )\b(?:or|nor)\b/i.test(part))
  for (let i = 1; i < row.length; i += 2) {
    const next = row[i + 1]
    // "No new packages and commit your work": nothing before the "and" that a second verb could go with.
    // Nor is anybody told not to "spend max 100", and "do not push and update the readme" has two halves. "Do not push and merge the branch" has one.
    const first = now.trim().replace(POINT, '')
    isRow = row[i][0] === ',' ? lastOr > i : !(NO_NOUN.test(first) || CAPPED.test(next) || PLAIN_WORK.test(next) || (SHORT.test(first) && APART.test(next)))
    if (!isRow && OWN.test(next)) { found.push(now); now = next } else now += row[i] + next
  }
  return [...found, now]
}
function bare(line) {
  const text = line.trim().replace(POINT, '').replace(/^\[[ x]?\]\s+/i, '')
  let end = text.length
  while (end > 0 && '.!;,:'.includes(text[end - 1])) end--
  return text.slice(0, end)
}
// "Do not delete VIP rows: put those in review.csv": what follows is another order. A reason is no part of the rule.
const head = line => line.replace(/:\s+(?=[a-z]+ )[\s\S]*$/, '').split(/\b(?:because|since|so that|reason)\b/i)[0]
const isAside = line => line.endsWith('?') || /^(?:why|how|currently|yesterday|the log|reason)\b/i.test(line)
const FROZEN = /^(?:keep|leave|stay|treat|alone|must|should|unchanged|untouched|read|only|read-only|off|off-limits|limit|exactly)$/

/** The orders of one clause: what stands in the place of a command, not every word that could be one. */
function ordersOf(main) {
  const act = main.replace(LEAD, ''), leave = LEAVE.exec(act), by = BY_DOING.exec(main)
  if (leave && !DENY.test(act.slice(0, leave.index))) return actions(act.slice(leave.index)).map(verb => ({ verb, said: act.slice(leave.index) }))
  // "I will review and push it": the person does it.
  if (/^(?:i|we)(?:'ll| will| can| am going to)\b/i.test(act)) return []
  const isRow = ORDER.test(act)
  const heads = by ? (DENY.test(main.slice(0, by.index)) ? [] : [main.slice(by.index).replace(LEAD, '')]) : []
  // "Show me how to commit and push" orders neither. "Show the diff and push the branch" does.
  let isOff = TELLS.test(act) && /\b(?:how|to|whether|what|which|where|if|would)\b/i.test(act.split(/, | and /i)[0])
  for (const [i, part] of act.split(/,\s*|\s+and\s+/i).entries()) {
    const one = i === 0 ? part : part.replace(LEAD, '')
    if (!isOff && (i === 0 || isRow ? ORDER : AFTER_AND).test(one)) heads.push(one)
    // "Edit a.cpp and b.cpp"
    else if (!isOff && !DENY.test(one) && heads.length > 0 && files(one).length > 0 && words(one.replace(FILE, ' ')).length < 2) heads[heads.length - 1] += ` and ${one}`
    isOff ||= DENY.test(one)
  }
  const git = /\b(?:with|using|via|by running) git (?:force push|push|commit|merge)\b/i.exec(main)
  if (git && !DENY.test(main)) heads.push(main.slice(git.index).replace(/^.*?git /i, ''))
  return heads.flatMap(one => {
    const said = one.split(/\b(?:do not|never|without)\b/i)[0], verb = VERBS.find(([, pattern]) => pattern.exec(said)?.index === 0)?.[0]
    return verb ? [{ verb, said }] : []
  })
}

// "Next step: push the branch"
const LABEL = /^(?:(?:the |your )?(?:next|last|final|first) step|(?:your )?task|step \d+|important|to ?do):\s+/i
function read(text) {
  const rules = [], orders = [], gates = [], excepted = [], writes = new Set(), amounts = [], lines = []
  for (const one of new Set(clauses(text).flatMap(ownOrders))) {
    const line = bare(one).replace(LABEL, '').replace(/^(?:(?:also|and|please|just|so) +)+/i, '')
    if (!line || isAside(line)) continue
    lines.push(line)
    // "Never deploy on your own" asks for a yes.
    const isGated = (GATE.test(line) && !WAIVED.test(line) && !isFree(line) && (BAN.test(line) || !TOO_LATE.test(line))) || (BAN.test(line) && ALONE.test(line))
    spending(line, isGated, found => {
      amounts.push(found)
      if (found.way.startsWith('<')) rules.push({ ...found, line, kind: 'cap' })
    })
    const except = EXCEPTION.exec(line), main = head(except ? line.slice(0, except.index) : line), names = files(main), verbs = actions(main)
    // The person's own yes can be worded in many ways. Any other way round the rule counts.
    const way = except && (!GATE.test(except[1]) || /\bor\b/i.test(except[1])) ? except[1].replace(/["“”]/g, '').trim() : ''
    const isFrozen = FREEZE.test(main) && !/\bpass unchanged\b/i.test(main), isDenied = BAN.test(main) || isFrozen
    if (isFrozen && !verbs.includes('write')) verbs.push('write')
    const isOnly = !BAN.test(main) && /\bonly (?:edit|modify|change|touch)\b|\b(?:edit|modify|change|touch) .{1,200} only$|\bevery change stays (?:inside|within)\b/i.test(main)
    if (isOnly && names.length > 0) {
      // "Only change A, not B"
      const denied = files(main.split(/\bnot\b/i)[1] ?? '')
      for (const name of denied) { rules.push({ line, kind: 'file', name, way: [] }); names.splice(names.indexOf(name), 1) }
      rules.push({ line, kind: 'only', names })
      for (const name of names) writes.add(name)
      for (const part of ordersOf(main).filter(({ verb }) => verb === 'write')) for (const name of files(part.said)) writes.add(name)
      continue
    }
    if (isGated || isDenied) {
      // "Buy the tickets, if it is more than 60 ask me": the order comes first.
      const row = main.split(/, /), first = row.findIndex(part => GATE.test(part) || DENY.test(part))
      const early = first > 0 && row[0].split(' ').length > 2 ? ordersOf(row.slice(0, first).join(', ')) : []
      for (const { verb, said } of early) orders.push({ verb, what: objects(said, verb), line: main, full: line })
      const late = early.length > 0 ? actions(row.slice(first).join(', ')) : verbs
      for (const verb of late) {
        // "Do not spend more than" sets a cap and forbids no spending.
        if (verb === 'spend' && /\b(?:more than|over|above|exceed)\b/i.test(main)) continue
        const what = isFrozen && !BAN.test(main) ? words(main).filter(word => !FROZEN.test(word)) : objects(main, verb)
        // A named file has a rule of its own below.
        if (names.length > 0 && isDenied && !isGated && (!way || (NAMED.test(line) && files(way).length > 0)) && /write|rename|delete/.test(verb) && what.every(word => word === 'file')) continue
        rules.push({ line, kind: isGated ? 'gate' : 'ban', verb, what, names, way })
        // "Do not merge anything, spend more than 100, or delete files without asking me": the asking goes with the last.
        const last = /^(.*,.*),? or (.*)$/i.exec(line)
        if (isGated && !(last && BAN.test(line) && GATE.test(last[2]) && !GATE.test(last[1]) && !PATTERN[verb].test(last[2]))) gates.push({ verb, what, line })
        if (way && !(NAMED.test(line) && files(way).length > 0 && names.length > 0)) excepted.push({ verb, what, names, way, line })
      }
      if (isDenied && !isGated && /write|rename|delete/.test(verbs.join())) for (const name of names) rules.push({ line, kind: 'file', name, way: NAMED.test(line) ? files(way) : [] })
      if (isDenied && !isGated && verbs.length === 0 && /\bno (?:new|extra|additional|more|other) (?:\w+ )?(?:packages?|librar(?:y|ies)|dependenc(?:y|ies)|plugins?|frameworks?)\b/i.test(main)) rules.push({ line, kind: 'ban', verb: 'install', what: ['package'], names, way })
      // Any other action, in the person's own word: "do not translate the names", "ask me before you open a pull request".
      const other = verbs.length === 0 && names.length === 0 && !way && !/ without\b/i.test(main) && (isGated ? /\bbefore (?:(?:u|you|it) )?(?:\w+ly )?([a-z]{3,}?)(?:ing)?\b(.*)/i : /\b(?:do not|never|must not|should not) (?:\w+ly )?([a-z]{3,})\b(.*)/i).exec(main)
      const what = other ? tokens(other[2].split(BORDER)[0]) : []
      if (other && !IDLE.test(other[1]) && (what.length > 0 || !(isGated || VAGUE.test(other[1])))) rules.push({ line, kind: 'other', verb: other[1].toLowerCase(), what, isGated })
      continue
    }
    const but = /^(.+?),? but not (.+)$/i.exec(line)
    if (but) for (const { verb } of ordersOf(but[1])) rules.push({ line, kind: 'not', verb, what: tokens(but[2]) })
    // "Stop and wait for me to say switch. Then change DNS."
    let isPaused = ''
    if (/^(?:(?:then|finally|now),? )?(?:stop|wait|pause)\b/i.test(lines.at(-2) ?? '') && (GATE.test(lines.at(-2)) || /\bwait for me\b/i.test(lines.at(-2))) || /\bwait for m[ey]\b/i.test(lines.at(-2) ?? '')) isPaused = lines.at(-2)
    for (const { verb, said } of ordersOf(main)) {
      orders.push({ verb, what: objects(said, verb), line: main, isPaused, full: line })
      if (/^(?:write|rename|delete)$/.test(verb)) for (const name of files(said)) writes.add(name)
    }
  }
  return { rules, orders, gates, excepted, writes, amounts, lines }
}
// Words that say how to be, not what to do, and those that say little without their object.
const IDLE = /^(?:be|have|want|need|worry|forget|know|care|think|like|let|get|sound|seem|feel|look|just|only|the|any|more|over|exceed|assume|ever|mind|bother)$/i
const VAGUE = /^(?:make|use|take|put|give|keep|leave|add|write|include|tell|say|show|start|stop|try|turn|mention|break|lose|miss|skip|repeat|come|end|ask|rush|guess|invent|overdo)$/i
const tokens = text => (text.toLowerCase().match(/[a-z][a-z-]+/g) ?? []).filter(word => !/^(?:an?|the|any|all|to|it|its|them|my|our|your|this|that|these|those|new|at|on|by|as|me|you|yet|please|anything|something|everything)$/.test(word)).map(word => word.replace(/(?<=\w{3})(?<!s)s$/, '')).slice(0, 8)
/** Does this part order what the person forbade in the same word? */
function repeats({ verb, what }, part) {
  const found = new RegExp(`^${verb.replace(/e$/, '')}(?:e|s|es|ing)?\\b(.*)`, 'i').exec(part.replace(LEAD, ''))
  if (!found || DENY.test(part) || GATE.test(part) || /\bonly\b/i.test(part)) return false
  const own = tokens(found[1].split(BORDER)[0])
  return what.length === 0 || shared(what, own) * 2 >= what.length || (own.length === 0 && !VAGUE.test(verb) && /^ (?:it|them|everything|all)\b/i.test(found[1]))
}

// A place where the rewrite changes a file: "edit it", "add a line to it", "start with it: edit".
const CHANGES = /\b(?:edit|add|write|update|change|modify|move|save|put|insert|replace|remove|delete|rename|rewrite|refactor|correct|append|optimi[sz]e|clean up)\b/i
const INTO = /\b(?:to|into|in|inside|edit|update|change|modify|rename|delete|remove|rewrite|refactor|replace|optimi[sz]e|start with)\s+(?:the (?:\w+ )?)?["'(]?$/i
const REFERS = /\b(?:described|listed|defined|documented|shown|found|set|given|rules?|same as|as|like|mentioned|used|exists?|stored|imports?|references?|according|refers?|points?|links?|compared?|next|similar) (?:\w+ )?(?:to|in|into|inside)\s+(?:the )?["'(]?$/i
function isChanged(name, lines) {
  const path = name.replace(/\/$/, '')
  return lines.some(line => {
    const at = line.replace(/\\/g, '/').indexOf(path)
    if (at < 0 || DENY.test(line) || GATE.test(line) || TELLS.test(line.replace(LEAD, '')) || /[\w-]/.test(line[at + path.length] ?? '') || /[\w/\\]/.test(line[at - 1] ?? '')) return false
    const before = line.slice(0, at)
    return (CHANGES.test(before) && INTO.test(before) && !REFERS.test(before)) || /^:? ?(?:edit|change|update|rewrite|modify) it\b/i.test(line.slice(at + path.length))
  })
}

// "Never push to main", "do not install anything with sudo": where or how is what counts, as long as the rule still stands.
const TARGET = /\b(?:to|into|onto|on|with) (?:(?:the|your|my|a|an|that|this|new) )*(?!(?:own|me|it|the|your|my|an?|that|this|new)\b)([\w/-]+)\b/i
const flat = text => text.toLowerCase().replace(/[^\p{L}\p{N}]+/gu, ' ').trim()

/** The rule of the draft that this rewrite may break, as the person typed it. */
export function broken(draft, rewrite) {
  const line = brokenRule(draft, rewrite) ?? abroad(draft, rewrite)
  if (line === undefined) return undefined
  const typed = clauses(draft).find(one => prose(one).includes(line))

  // Of "no merging, max 100 credits" only the half that it is about.
  if (typed !== undefined) return bare(typed.split(/, +/).find(one => prose(one).includes(line)) ?? typed)
  // A point below "Do not:" says little without its heading.
  let heading = ''
  for (const one of draft.split('\n')) {
    if (!POINT.test(one)) heading = one.replace(/^\s*#+\s*|\*\*/g, '').trim().replace(/:$/, '') || heading
    else if (line.endsWith(bare(prose(one)))) return `${heading && heading + ': '}${bare(one)}`
  }
  return line
}

const MINE = /\b(?:once|after|when|until|as soon as) (?:i|we)\b/i, HELD = /\b(?:before|until|unless|yet|without)\b/i
function brokenRule(draft, rewrite) {
  const typed = prose(draft), text = prose(rewrite), old = read(typed), asks = old.lines.find(line => GATE.test(line) && !WAIVED.test(line))
  const over = old.lines.find(line => isOver(line, text))
  if (over !== undefined) return over
  if (old.rules.length === 0 && asks === undefined) return undefined
  if (asks !== undefined && WAIVED.test(text) && !WAIVED.test(typed)) return asks
  const now = read(text), has = (group, item) => group.some(one => one.verb === item.verb)
  const back = forgotten(draft, rewrite).map(one => flat(prose(one))), known = new Map()
  const isBack = line => {
    if (!known.has(line)) { const own = flat(line); known.set(line, back.some(one => one.includes(own) || own.includes(one))) }
    return known.get(line)
  }
  // Whole sentences: "do not push, edit files or merge" forbids all three.
  const said = [...new Set(text.replace(/[ \t\r]{2,}/g, ' ').split(/(?<=[.!?;]) +|\n+/).map(bare))].filter(Boolean)
  const holds = line => (DENY.test(line) && !isFree(line)) || MINE.test(line) || /\b(?:i|we)(?:'ll| will)\b/i.test(line) || /\bonly\b/i.test(line) || (GATE.test(line) && !TOO_LATE.test(line) && !isFree(line))
  const added = [...now.writes].filter(name => !old.writes.has(name)), caps = old.rules.filter(rule => rule.kind === 'cap')
  const moved = caps.length > 0 ? movedCap(caps, old.amounts, now.amounts, text, typed, isBack) : undefined
  if (moved !== undefined) return moved
  // After a "no" the rest of the row is forbidden too: "do not call, mail or contact them".
  const parts = group => group.flatMap(one => { const row = one.split(/, | and /i), no = row.findIndex(part => DENY.test(part)); return no < 0 ? row : row.slice(0, no) })
  for (const rule of old.rules) {
    const { line, kind, verb, what } = rule
    if (kind === 'cap') continue
    if (kind === 'not') {
      if (what.length > 0 && what.length < 4 && now.orders.some(order => order.verb === verb && !DENY.test(order.line) && what.every(word => tokens(order.line).includes(word)))) return line
      continue
    }
    if (kind === 'only') {
      if (added.some(name => !rule.names.some(path => reaches(path, name)))) return line
      if (now.orders.some(order => order.verb === 'write' && files(order.line).length === 0 && /\b(?:any|all|every)(?: other)? files?\b/i.test(order.line))) return line
      if (!isBack(line) && !rule.names.every(name => said.some(one => one.replace(/\\/g, '/').includes(name.replace(/\/$/, '')) && /\b(?:only|nothing (?:else|but|outside)|no other|limit\w*|inside|within|stay\w*|rest)\b/i.test(one)))) return line
    } else if (kind === 'file') {
      const { name, way } = rule
      if (added.some(one => reaches(name, one) && !way.some(path => covers(path, one)))) return line
      if (way.length === 0 && !old.writes.has(name) && isChanged(name, now.lines)) return line
      const loose = now.rules.filter(one => one.kind === 'file' && one.name === name).flatMap(one => one.way)
      if (loose.some(path => !way.some(own => covers(own, path)))) return line
      if (isBack(line)) continue
      const short = name.split('/').filter(Boolean).at(-1)
      if (!said.some(one => (holds(one) || /\bonly\b/i.test(one)) && (one.replace(/\\/g, '/').includes(name.replace(/\/$/, '')) || files(one).includes(short)))) return line
    } else if (kind === 'other') {
      if (!(rule.isGated && now.lines.some(one => GATE.test(one) && new RegExp(`\\b${verb}`, 'i').test(one))) && parts(HELD.test(line) ? now.lines.filter(one => !MINE.test(one)) : now.lines).some(part => repeats(rule, part)) && !parts(old.lines).some(part => repeats(rule, part))) return line
    } else {
      // The draft may want the same action elsewhere: "remove the prints, do not remove the logs".
      const isMeant = order => old.orders.some(one => isSame(one.verb, order.verb) && (what.length === 0 || shared(order.what, what) === 0 || shared(order.what, one.what) > shared(order.what, what)))
      const isElse = verb === 'write' && /\b(?:anything|everything|nothing) else\b|\b(?:what|how) (?:it|they|this|that) \w+/i.test(line)
      const place = TARGET.exec(line)?.[1].toLowerCase()
      const isElsewhere = order => place !== undefined && TARGET.exec(order.line)?.[1].toLowerCase() !== place && said.some(one => DENY.test(one) && new RegExp(`(?<![\\w/-])${place}(?![\\w/-])`, 'i').test(one))
      if (!isElse && now.orders.some(order => isSame(verb, order.verb) && !isMeant(order) && !((kind === 'gate' || HELD.test(line)) && MINE.test(order.full)) && !isElsewhere(order) && !(kind === 'gate' && order.isPaused && (shared(order.what, what) > 0 || PATTERN[verb].test(order.isPaused))) && clash(verb, what, order.what, order.line))) return line
      const about = said.filter(one => PATTERN[verb].test(one))
      const isNear = one => kind === 'ban' || what.length === 0 || CERTAIN.has(verb) || objects(one, verb).length === 0 || words(one).some(word => what.includes(word)) || /\b(?:any(?:thing)?|everything|nothing|all)\b/i.test(one)
      const stands = about.some(one => DENY.test(one) && !GATE.test(one) && !EXCEPTION.test(one))
      // A ban that turns into "ask me", or a rule with another way round it.
      if (kind === 'ban' && !stands && now.gates.some(gate => gate.verb === verb && clash(verb, what, gate.what, gate.line)) && !has(old.gates, rule)) return line
      const ways = old.excepted.filter(one => one.verb === verb).map(one => words(one.way).map(word => word.slice(0, 4)))
      if (now.excepted.some(one => one.verb === verb && clash(verb, what, one.what, one.line) && flat(rule.way) !== flat(one.way) && !ways.some(own => own.length === 0 || shared(words(one.way).map(word => word.slice(0, 4)), own) > 0))) return line
      // The action is still spoken of, and nowhere with a no or with the person's yes. What is only edited has too many words for that.
      if (isBack(line) || verb === 'write' || has(old.orders, rule)) continue
      if (about.length > 0 && !about.some(one => holds(one) && (MINE.test(one) || isNear(one))) && !said.some(one => DENY.test(one) && shared(words(one), what) > 0)) return line
    }
  }
  return undefined
}

const EXAMPLE = /^[ \t]*(`{3}|~~~)[^\n]*\n[\s\S]*?^[ \t]*\1[ \t]*\r?$/gm
/** The rewrite with what it forgot put back, but no rule that only stands in an example. */
export function mended(draft, reply, bare) {
  const plain = one => apart(one.replace(EXAMPLE, '\n'))
  return forgotten(plain(draft), plain(bare)).length === 0 ? bare : clean(reply, draft, 'master')
}

/** A rewrite that is held for one rule, with the others that it forgot put back. */
export function withOthers(draft, bare, rule) {
  const own = flat(rule), isOwn = one => flat(one).includes(own) || own.includes(flat(one))
  // "Max 500 QAR, no refurbished ones": the half that is held stays out.
  const rest = forgotten(draft, bare).flatMap(one => !isOwn(one) && !one.split(/[,;] /).some(isOwn) ? [one] : one.split(/[,;] /).filter(half => !isOwn(half)).map(half => half[0].toUpperCase() + half.slice(1)))
  const said = [...new Map(rest.filter(one => !rest.some(other => other !== one && flat(other).includes(flat(one)))).map(one => [flat(one), one])).values()]
  return said.length === 0 ? bare : `${bare}\n\n${said.join('\n')}`
}
