// One press: ask, check the answer, and say in plain words what came of it. The checks are the bar's own.
import { FIX_SYSTEM, askFix, changed, isCommand, lost, slips, uncoded, uncountedDraft } from './rules/fix.mjs'
import { ADVANCED } from './rules/advanced.mjs'
import { SYSTEM, ask, candidate, clean, isCut, parts, same } from './rules/master.mjs'
import { broken, mended, withOthers } from './constraints.mjs'

export const NAMES = { fix: 'Fix Text', master: 'Master prompt', advanced: 'Advanced prompt' }
const WRONG = {
  longer: 'It added words of its own', talks: 'It added words of its own', added: 'It added words of its own',
  shorter: 'It left part of your draft out', dropped: 'It left part of your draft out', translated: 'It came back in another language',
  allows: 'It lost a "no" or a "don\'t"', forbids: 'It added a "no" or a "don\'t" that you did not write',
  swapped: 'It changed or swapped a word or number that matters', weakened: 'It lost or added a word like "only", "must" or "maybe"',
  unasked: 'It turned a question into a request, or a request into a question', respelled: 'It changed a spelling that was right', shuffled: 'It changed the order of things',
}
const head = (text, most) => text.length <= most ? text : text.slice(0, most).replace(/[\uD800-\uDBFF]$/, '').trimEnd() + '…'
const FENCE = /^(?:```|~~~)/
/** A lost part, short enough to say. For a code block its first line of code says more than its fence. */
function quoted(part) {
  const line = part.split(/\r?\n/).map(one => one.trim()).find(one => one !== '' && !FENCE.test(one)) ?? part.trim()
  const short = head(line.replace(/^(?:```|~~~)+|(?:```|~~~)+$/g, '').trim(), 60)
  return FENCE.test(part.trim()) && /\n/.test(part) ? `the code block starting "${short}"` : `"${short}"`
}
// Codex calls a skill by $name: "$image-gen" is another one than "$imagegen", or none.
const SKILL = /(?<![\p{L}\p{N}$\\])\$[A-Za-z][\w:-]*\w/gu
const skills = text => text.replace(/```[\s\S]*?(?:```|$)|`[^`\n]*`/g, ' ').match(SKILL) ?? [] // code is compared whole
const lostSkill = (draft, text) => { const kept = text.match(SKILL) ?? []; return skills(draft).find(one => !kept.includes(one)) }
// The model's reason for leaving a draft alone, in a script that the draft does not use: nobody may be able to read it.
const SCRIPTS = [/\p{Script=Arabic}/u, /\p{Script=Cyrillic}/u, /\p{Script=Greek}/u, /\p{Script=Hebrew}/u, /\p{Script=Hangul}/u, /[\p{Script=Han}\p{Script=Hiragana}\p{Script=Katakana}]/u, /\p{Script=Devanagari}/u, /\p{Script=Thai}/u]
const isForeign = (reason, draft) => SCRIPTS.some(script => script.test(reason) && !script.test(draft))
// What stands for a picture or a pasted block: the mark is all there is to read.
const CHIPS = /\[(?:Image|Pasted text|Attachment|File|PDF|Document|Audio|Video) #\d+[^\]\r\n]*\]/gi
/** A note that did not fit was left out: the others count on from it. */
const renumbered = notes => { let n = 0; return notes?.replace(/^\d+\.(?= )/gm, () => `${++n}.`) }
const MOST = 100_000

/**
 * `how`: done (a text to use), doubt (a text that a check stopped: it waits for the person's own yes), none (no text).
 * `check`: what to look at in the text before it goes out. It stands beside the text for as long as the text does.
 * `aside`: an answer that is no usable text. It is shown to read, and there is no way from there into a message.
 */
export async function work({ job, draft, isForced = false, recent = async () => [] }, answer) {
  const name = NAMES[job]
  if (typeof draft !== 'string' || draft.trim() === '') return { how: 'none', say: `Type a draft first, then press ${name}.` }
  if (draft.length > MOST) return { how: 'none', say: `This draft is too long for ${name}. Nothing was sent.` }
  if (isCommand(draft)) return { how: 'none', say: `That is a command, so ${name} left it as it is.` }
  if (!/[\p{L}\p{N}]/u.test(draft.replace(CHIPS, ''))) return { how: 'none', say: `There are no words in the draft for ${name} to work on.` }
  const reply = job === 'fix' ? await answer(FIX_SYSTEM, askFix(draft)) : await answer(job === 'advanced' ? ADVANCED : SYSTEM, ask(draft, await recent(), isForced))
  if (reply.trim() === '') return { how: 'none', say: `${name} came back empty. Press it again.` }

  if (job === 'fix') {
    const text = clean(reply, draft, 'fix')
    if (text === '') return { how: 'none', aside: reply.trim(), say: 'It came back in a form that cannot be used. Your draft is unchanged. Press it again.' }
    const part = lostSkill(draft, text) ?? lost(draft, text), wrong = part === undefined ? changed(draft, text) : undefined
    if (part !== undefined || wrong !== undefined) return { how: 'doubt', text, say: 'Compare it with your draft first.', check: `${part === undefined ? WRONG[wrong] ?? 'It changed what you asked for' : `It changed ${quoted(part)}`}. Check that before you use it.` }
    if (text === draft.trim()) return { how: 'none', say: 'Nothing to fix.' }
    return { how: 'done', text, say: 'Text fixed.', ...(slips(draft, text) > 0 && { check: 'It treated a "no" as a typo. Check that before you use it.' }) }
  }

  if (isCut(reply)) return { how: 'none', aside: reply.trim(), say: 'It came back incomplete, so it is not used. Your draft is unchanged. Press it again.', isAgain: true }
  const { notes, prompt, kept } = parts(reply)
  const nothing = { how: 'none', say: 'There is nothing here to rewrite. Add what you want done.' }
  if (kept !== undefined) {
    if (isForced) return nothing
    const reason = isForeign(kept, draft) ? '' : head(kept.trim(), 300).replace(/[\s.!…]+$/, '')
    // It may ask something back: the answer belongs in the draft.
    if (/[?؟？]$/.test(reason)) return { how: 'none', isAgain: true, say: `${name} left your draft as it is: ${reason} Add the answer to your draft, or press it again to rewrite it anyway.` }
    return { how: 'none', isAgain: true, say: `${name} left your draft as it is${reason && ': ' + reason}. Press it again to rewrite it anyway.` }
  }
  const bare = candidate(prompt, draft), rule = bare === '' ? undefined : broken(draft, bare)
  // A rule that was only forgotten is put back. Beside its opposite it would say both things at once, so then only the others are.
  const text = rule === undefined ? bare && mended(draft, prompt, bare) : withOthers(draft, bare, rule)
  if (text === '') return { how: 'none', aside: prompt.trim() || reply.trim(), say: 'It came back in a form that cannot be used. Your draft is unchanged. Press it again.', isAgain: true }
  if (same(text, draft)) return isForced ? nothing : { how: 'none', say: 'It came back the same as your draft. Press it again to rewrite it anyway.', isAgain: true }
  const absent = lostSkill(draft, text) ?? lost(uncountedDraft(uncoded(draft, text), text), text, true)
  // The Advanced brief stands by itself: it is asked for no notes, and shows none.
  const result = { text, ...(job === 'master' && { notes: renumbered(notes) }) }
  if (rule !== undefined) return { ...result, how: 'doubt', say: 'Compare it with your draft first.', check: `It may go against a rule in your draft: ${quoted(rule)}. Check that before you use it.${absent === undefined || [rule, rule.replace(/(?<=\d),(?=\d{3})/g, '')].some(one => one.includes(absent)) ? '' : ` It also leaves out ${quoted(absent)}.`}` }
  return { ...result, how: 'done', say: 'Your prompt is ready. Read it first.', ...(absent !== undefined && { check: `Your draft has ${quoted(absent)}, but this prompt leaves it out or has it fewer times. Add it if you need it.` }) }
}
