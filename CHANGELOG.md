# Changelog

This list is for the bar in Claude Code. The panel for Codex has its own versions: [prompt-bar-codex/CHANGELOG.md](prompt-bar-codex/CHANGELOG.md).

## 0.9.12

**Fixed: Master prompt**
- A point like "delete files without asking me" under "Do not:" keeps its "Do not" when it's added back. A rewrite that contains such a list is no longer refused.

## 0.9.11

**Fixed: Master prompt**
- Numbers with a comma stay whole in your rules. If a rewrite forgot "spend at most 10,000 credits", it could be added back as "spend at most 10".
- Points in a list under "Do not:" are added back in full if the rewrite forgets them. Until now only the words "Do not:" came back.

**Fixed: Fix Text**
- A draft with the word "constructor" could end in an error.

## 0.9.10

**Changed: the bar in the desktop app**
- A fresh install now looks like the demo: no frame around the bar, and with the **Model/Effort** button. Until now you had to turn the frame off yourself.
- If you never changed the `frame` option, your bar changes too. App in light mode? Press **Model/Effort** (**≡** in a smaller window), then **Light**. The bar also tells you this once in the chat.
- Want the frame back, or do you use the keyboard instead of a mouse? Turn the `frame` option on and start a new chat.
- The terminal and VS Code look the same as before.

**Better**
- The GitHub page is a lot shorter. The details moved to the [full guide](prompt-bar/README.md).

## 0.9.9

Small fixes for Fix Text and Master prompt. Nothing looks different.

**Fixed: Master prompt**
- Fewer false warnings about a missing number. "Sent 2x" can become "twice", "the 2 buttons" can become "both buttons", and "1.5k" can be written out as "1,500".
- "It works in chrome but not in safari" tells what's wrong. It isn't a rule, so it no longer gets added at the end of the prompt.
- Spanish and Portuguese rules typed without the accent, like "jamas borres mis archivos" or "nao apague meus arquivos", now get added back too if the rewrite forgets them.

**Fixed: Fix Text**
- "I didnt right that" can be fixed to "I didn't write that".
- It notices when a "jamas" or "nao" typed without the accent goes missing.

**Better**
- Clearer messages and option texts.
- The bar now looks for updates at the project's new address, `LegacyGH7/prompt-bar`. The old address still leads there, so you don't have to change anything.

## 0.9.8

Small fixes. Nothing looks different.

**Fixed: Master prompt**
- A rule typed as a dash or star bullet, like "- no new libraries", now gets added back too if the rewrite forgets it. Bullets that start with "no", "avoid" or "skip" used to be missed.
- "You can change anything except the api" now counts as a rule.
- German: rules like "Das Design nicht ändern" and "nichts löschen" are no longer missed.
- Folder patterns like `src/**/index.ts` keep their stars.
- A line that gets added back now starts with a capital, also when it begins with "make" or "go".

**Fixed: Fix Text**
- Sentences that start like code, such as "function getUser(id) dosnt work", can be fixed now. Before, Fix Text took them for code and left them alone.

**Fixed: the bar**
- With the frame off and two chats open, the fold arrow could need a second press.

**Better**
- Clearer option texts and README.

## 0.9.7

Advanced can have its own model now, and Master prompt is better at sticking to what you asked for.

**Fixed: Master prompt**
- **Catches more rewrites that say the opposite of what you asked.** If you wrote "no javascript" and the rewrite says "use a little JavaScript", your "no javascript" now gets added back at the end. The same goes for "keep it under 150 words" that became "at least 150", and "keep the coupon field" that became "remove the coupon field".
- **Only the missing part comes back.** On a draft typed as one long line, a forgotten limit used to bring the whole draft back with it. Now you only get that limit, with the words that belong to it: "On mobile, no big images", "No dairy, but butter is ok". If there's no comma or "and" before the limit, the whole line can still come back.
- **Advanced stretches your limits less often.** "Don't mention the price" should now stay about the price, instead of growing into a list of other things to avoid.

**New**
- **Advanced can have its own model and reasoning level.** Model/Effort (desktop app, frame off) has a third row for it. There are also two new options that work everywhere, `advancedModel` and `advancedEffort`. Until you pick something there, Advanced uses what Master prompt uses, as before. The panel is one row taller now, so it needs a little more free space above the message box.

**Better**
- **Fable can follow its newest version too.** `fable` is now a choice for both buttons, beside `opus`, `sonnet` and `haiku`. The defaults have not changed.
- **Important warnings stay in the chat.** If a link or number is missing from the rewrite, or Fix Text thought a "no" was a typo, the message no longer disappears after ten seconds.
- **More time for the first choice** between Standard and Advanced: thirty seconds instead of ten.
- **Clearer messages.** If your plan doesn't include a model, the message now says how to change it. If a rewrite wasn't used, it says what you can do with it. Standard's notes now say they're only for you.
- **New pictures, a new demo and a clearer README**, with the way back from an older version.

**Good to know**
- It can still miss a limit, mostly when the rewrite says the opposite in other words. Now and then it adds one the prompt already has. Read the prompt before you send it.
- Your settings and models stay as they are. Like 0.9.6, this version needs Claude Code 2.1.333 or newer.

## 0.9.6

Master prompt now has an Advanced mode, you can stop a button while it works, and if you turned the frame off, it stays off.

**New**
- **Standard or Advanced.** Standard writes a short, clear prompt. Advanced writes a full expert brief.
- The first press of Master prompt asks which one you want. The bar remembers it, and the arrow beside the button changes it (in the terminal: Ctrl+X, Tab, `a`). The terminal does not ask: it starts with Standard.
- Advanced takes about the same time or a little longer. It works best on Fable or Opus. I don't recommend it on Haiku at `low`.
- **Stop.** Press a working button again and it stops. Your draft stays as it was.
- Terminal: a new text that couldn't go in the box waits behind `↷`. One press puts it in.
- A draft that is only a folded paste or a picture is no longer sent. The bar tells you it can't read it.
- Fix Text, Undo, Fix Text again on the same draft gives the same answer without using your limits again.
- Accounts with a spending limit get a ring for it. Accounts without limits lose the two empty rings after the first answer.

**Fixed: the bar**
- Frame off: when a busy computer drops the bar, it comes back by itself within half a minute. The framed bar never takes its place.
- Terminal: the bar is one row at any width, so a long draft no longer hides its buttons in full-screen view.
- The buttons stay put when a rewrite starts, runs or ends. A running rewrite no longer pushes a ring off a narrow bar.
- The cache timer stays in view when an update is out, except in a narrow terminal.
- Model/Effort closes when you click next to it, send, or move the pointer away for two seconds.
- Model/Effort: when you move up to pick a model for Fix Text, the list for Master prompt no longer gets in the way.
- A model you change in the options now counts, also if you once picked another in Model/Effort.
- All three rings change color at the same points: yellow past 50%, red from 80%.

**Fixed: Fix Text**
- It blocks more bad answers: comments, translations, and texts that drop one of your requests.
- It refuses far fewer good corrections, also for lists typed as "1 do this 2 do that".
- "If the tests pass, merge it and delete the branch" now normally stays on one line, so the second part keeps its condition.
- When it leaves your draft alone, it says why in one short line.
- British and American spellings stay as you typed them.

**Fixed: Master prompt**
- It notices many more forgotten limits ("at most ten", "nowhere else", "ask me first") and puts them back, tested in English, German, Spanish, French and Arabic.
- A rewrite that lets Claude skip your "ask me first" is not used.
- Good answers are no longer thrown away as incomplete.
- If your organization has blocked a model, the message now says which one, instead of "check your connection".

**Fixed: Undo, keys and updates**
- Undo works after very long rewrites. If you edited the new text, Undo works again once you take that edit back.
- A double click on Undo, Stop or Side chat counts once.
- Terminal: after one key of the bar, the keyboard goes back to the message box.
- Terminal: no more "did not answer within 10000ms" after a slow rewrite.
- A window left open for days notices a new version.
- When an update doesn't go through, the message says what really happened.

**Good to know**
- In a terminal that draws Claude Code inline, a draft taller than the window still pushes the bar up out of view. `/tui fullscreen` avoids it.
- This version needs Claude Code 2.1.333 or newer. On an older one, update Claude Code first. If the bar says your marketplace does not have 0.9.6 yet, that is the reason: update Claude Code, then press Update again.
- Your settings and models stay as they are.

## 0.9.5

Mostly fixes this time. The two buttons do their job more reliably, and the bar stays put in long chats.

**Fix Text**
- If you type three things in one long sentence, it now splits them up properly.
- It keeps your "don't"s. If one goes missing, the new text isn't used.
- It used to refuse small fixes like "pc" to "PC". That's sorted.
- Works on long prompts now.
- If something goes wrong, your draft stays as it was and you still get to see the new text in the chat.

**Master prompt**
- Works on short prompts too. Something like "do the second one" gets filled in from what you were just talking about.
- If it leaves your text alone, it tells you why. Press again and it rewrites it anyway.
- If you said "just brainstorm" or "ask me first", that stays in.

**The bar**
- No more vanishing in long, busy chats, and it stays after `/clear`.
- Faster. It looks the same.
- Fits narrow windows without cutting anything in half.
- Pressed a button by mistake? Slide off it before you let go and nothing happens.

**Also**
- Undo never touches anything you typed after a rewrite.
- If a model you picked is gone, it tells you. It won't quietly use another one.
- Error messages now say what to do.
- The Update button should work on Macs and npm installs too. I could only test it on Windows, so tell me if it doesn't.

Your settings stay as they are.

## 0.9.1 and before

See the [releases](https://github.com/LegacyGH7/prompt-bar/releases).
