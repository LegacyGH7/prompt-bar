// The plainest contradictions in Spanish, German and Arabic: "no hagas commit" against "haz commit". Called by constraints.mjs
// for every rewrite, after the English check. Only actions that are hard to take back.
const FAMILIES = [
  /^(?:borr\p{L}*|elim[ií]n\p{L}*|lösch\p{L}*|gelöscht|[وف]?[اأتن]?(?:حذف|مسح)\p{L}*)$/iu,
  /^(?:publi(?:car\p{L}*|qu\p{L}*|c[ao]|calos?|calas?)|publícal[oa]s?|veröffentlich\p{L}*|[وف]?[اأتن]نشر\p{L}*)$/iu,
  /^(?:env[ií](?:[aeéo]\p{L}*|ar\p{L}*)|m[aá]nda(?:r|l[oa]s?|les?)?|mandes|(?:ver|ab)?schick\p{L}*|(?:ver)?sende[nt]?|[وف]?[اأتن]رسل\p{L}*)$/iu,
  /^(?:c[oó]mpr(?:a|ar\p{L}*|es|e|al[oa]s?)|kauf(?:e|en|st)?|[وف]?[اأتن]شتر\p{L}*)$/iu,
  /^(?:reserv(?:a|ar\p{L}*|es|e)|resérval[oa]s?|buche?n?|[وف]?[اأت]حجز\p{L}*)$/iu,
  /^(?:inst[aá]l(?:a|ar\p{L}*|es|e|al[oa]s?)|installier\p{L}*|[وف]?(?:ثبت|تثبت))$/iu,
  /^(?:commit|committe\p{L}*|commite\p{L}*)$/iu, /^(?:push|pushe\p{L}*)$/iu, /^(?:merge|merge[aen]\p{L}*|fusion\p{L}*)$/iu, /^(?:deploy|deploy[ae]\p{L}*|despl[ié]\p{L}*)$/iu,
]
const DENIAL = /(?<!\p{L})(?:no|nunca|jamás|sin|ni|nada|nicht|nichts|nie|niemals|kein\p{L}*|ohne|لا|ولا|بدون|لن|عدم|دون|ممنوع)(?!\p{L})/iu
const ASKS = /(?<!\p{L})(?:pregunt\p{L}*|consult\p{L}*|confirm\p{L}*|permiso|aprob\p{L}*|apruebe?\p{L}*|frag\p{L}*|erlaub\p{L}*|bestätig\p{L}*|zustimm\p{L}*|freigabe|freigeb\p{L}*|ok|antes|bevor|hasta|bis|[اأ]?س[اأ]ل\p{L}*|\p{L}*موافق\p{L}*|إذن|قبل|حتى)(?!\p{L})/iu
const IS_ABROAD = /\p{Script=Arabic}|[ñ¿¡]|(?<!\p{L})(?:el|la|los|las|del|que|una|por|pero|para|con|der|die|das|und|nicht|ist|ein|eine|mit|aber|den|kein|keine)(?!\p{L})/iu
const LEAD = /^(?:(?:y|e|und|dann|danach|anschließend|luego|después|finalmente|por último|zum schluss|bitte|por favor|ثم|haz|hacer|haga|mach|mache|un|einen|den|el)\s+)+/iu
const HARD = /^(?:borr|elim|lösch|[وف]?[اأتن]?(?:حذف|مسح))/iu
const parts = text => text.split(/[,.;:!\n،؛]+|\s+(?:y|e|und|dann|danach|luego|después|ثم|pero|aber|لكن|ولكن|sondern|sino)\s+|\s+(?=(?:ولا|بدون|دون|sin|ohne)\s)/iu).map(one => one.replace(/^[\s\-*•\d)]+/, '').trim()).filter(Boolean)
const letters = text => text.match(/\p{L}+/gu) ?? []

/** Is this part an order for the action? The verb leads it, or closes it as in "die Seite deployen". */
function orders(part, family) {
  const own = letters(part.replace(LEAD, ''))

  return own.length > 0 && !DENIAL.test(part) && !ASKS.test(part) && (family.test(own[0]) || (own.length > 1 && /en$/i.test(own.at(-1)) && family.test(own.at(-1))))
}
const SMALL = /^(?:nicht|nichts|kein\p{L}*|nie|niemals|auf|für|mit|von|vom|den|dem|der|die|das|ein\p{L}*|und|bitte|nunca|sin|los|las|una|con|por|para|del|ولا|بدون|على|إلى)$/iu
/** What it is done to, by the first letters: "los archivos" and "archivo" are the same thing. */
const things = (part, family) => letters(part.toLowerCase()).filter(word => word.length > 2 && !SMALL.test(word) && !family.test(word)).map(word => word.replace(/^(?:وال|ال)/, '').slice(0, 4)).filter(word => word.length > 2)

// "Die App sendet keine Mails", "la app no envía correos", "ich kann nicht installieren": a fault, and no rule.
const FAULT = /(?<!\p{L})(?:kann|können|konnte|puedo|podemos|puede|pude)(?!\p{L})/iu
const isTold = word => /(?:det|cht|sht|iert)$/i.test(word) ? !/^ge/i.test(word) : /a$/i.test(word)
const ONLY = /(?<!\p{L})(?:nur|solo|sólo|solamente|فقط)(?!\p{L})/iu

/** The rule of a draft in one of these languages that the rewrite turns round. */
export function abroad(draft, rewrite) {
  if (!IS_ABROAD.test(draft)) return undefined
  const old = parts(draft), now = parts(rewrite)
  for (const family of FAMILIES) {
    const rule = old.find(part => DENIAL.test(part) && !ASKS.test(part) && !FAULT.test(part) && letters(part).some(word => family.test(word) && !isTold(word)))
    if (rule === undefined || old.some(part => orders(part, family))) continue
    const own = things(rule, family)
    // "Push to a branch, not to main": the rule still stands, and the order is about something else.
    const isStill = now.some(part => DENIAL.test(part) && letters(part).some(word => family.test(word)))
    const isElse = part => isStill && own.length > 0 && (ONLY.test(part) || (things(part, family).length > 0 && !things(part, family).some(word => own.includes(word))))
    // To delete one thing is no breach of a rule about another.
    if (now.some(part => orders(part, family) && !isElse(part) && (!HARD.test(letters(part.replace(LEAD, ''))[0]) || own.length === 0 || things(part, family).some(word => own.includes(word))))) return rule
  }
  return undefined
}
