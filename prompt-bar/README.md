# prompt-bar

One bar above the Claude Code prompt box, in the terminal, the desktop app's Code tab and VS Code. Two buttons improve what you typed before you send it, and the gauges show how much of your usage is gone. The buttons only change the text in the box: your message goes to the chat only when you press Enter.

## The buttons

**Fix Text** fixes spelling and grammar and splits several requests into clear points. It adds nothing. If a link, path, number, quote or piece of code would change, or a "don't" would go missing, your draft stays as it is. The new text is shown in the chat, with the reason.

**Master prompt** rewrites the draft into a fuller prompt and fills in things you left out, like where to start and how to check the result. It has two modes:

- **Standard**: a short, clear prompt. It also leaves a few short notes in the chat about things you may not have thought of; they're just for you and don't get sent.
- **Advanced**: a full expert brief, often about twice as long, without the notes. It takes about the same time or a little longer. It works best on Fable or Opus. I don't recommend Haiku at `low`. For a small fix, Standard does just as well.

How to choose:

- **First press**: the bar asks once which mode you want. In the terminal, or where there is no room to ask, it starts with Standard.
- **Desktop app without the frame**: the arrow at the right end of the Master prompt button opens the two modes.
- **Desktop app with the frame, VS Code, phone**: the small arrow to the right of Master prompt changes the buttons into Standard, Advanced and ✕, which goes back. They change back by themselves after ten seconds (the first time, after thirty).
- **Terminal**: `⇄` beside Master prompt, or its key `a`. This only switches the mode, it doesn't start a rewrite.

Everywhere else, picking a mode starts the rewrite right away, unless the box is empty. The bar remembers your choice in every chat. With Standard the button says Master prompt, with Advanced it says Advanced. No arrow? Make the window a bit wider.

**If the rewrite forgets something.** When it leaves out a "don't", an "ask me first" or an attachment, or says the opposite of what you asked, the bar adds yours back at the end. If a link or a number is missing, it tells you which one. I tested this in English, German, Spanish, French and Arabic. It works best in English. The bar can still miss a "don't", and now and then it adds one that the prompt already has in other words. So read the prompt before you send it. If there's nothing to work with, Master prompt says why. Press again and it tries anyway, from what the chat is about.

**■ Stop**: while a button works, it says this. Press it and your draft stays as it is. Sending the message stops it too. If a rewrite takes too long, it stops by itself and your draft stays as it is.

**Undo**, on the left of each button, goes back one press at a time until you send. If you typed after the rewrite, it leaves your newer text alone. It's dim when it can't do anything right now. In the desktop app it's a small button with an arrow on it, in VS Code and on phones a `↶` button. The terminal has one `↶` for both, beside the button you used last.

**When the new text can't go in the box**, you'll see it in the chat instead. That happens if you typed while the button worked, or if Fix Text changed something it shouldn't. The terminal also keeps it behind `↷` beside its button: press that to put it in the box, and Undo brings your own text back.

**Side chat**, beside the bar in the desktop app, puts `/btw` in front of your draft; press Enter and it opens in a side chat. A second press takes `/btw` off again. It needs free room to the right of the prompt box; Ctrl+; (Cmd+; on a Mac) opens a side chat too.

**▾** at the left folds the bar down to that arrow; **▸** brings it back. The bar remembers it.

## The gauges

- **Rings**: how full the context window is, and how much of the 5-hour and 7-day limits is used. Green up to 50%, yellow past 50%, red from 80%. A dash means Claude Code has no number yet. If your account doesn't have these limits, for example with an API key, the two rings go away after the first answer. If it has a spending limit, you get a ring for that (`spend` or `$`). The bar shows two limits at most, the ones you've used the most.
- **Prompt cache**: `warm` with the minutes left, or `cold` (without the frame `cache 53m` or `cache cold`). The line that goes with it gets shorter as the time runs out. With the one-hour cache it's green at first, yellow when 25 minutes are left and red when 10 are left. The time comes from Claude Code itself.

In a narrow window the bar shortens its words ("context" becomes "ctx"), then drops parts, and the two buttons go last. In the terminal it's always one row. In VS Code and on phones it wraps, and so does the framed bar in a very narrow desktop window. Nothing gets cut in half.

## Models and options

The bar only calls a model when you press a button, and it runs on your own Claude plan. Fix Text sends just your draft. Master prompt also sends up to six recent messages of the chat, so it knows what "it" means.

| Option | What it does | Default |
|---|---|---|
| `fixModel` | the model for Fix Text | `claude-opus-5-6` |
| `model` | the model for Master prompt | `claude-fable-5-2` |
| `effort` | how hard the Master prompt model thinks: `low`, `medium`, `high`, `xhigh` or `max`. Higher is slower and uses more of your limits | `medium` |
| `advancedModel` | a separate model for Advanced | `same`: Master prompt's |
| `advancedEffort` | a separate reasoning level for Advanced | `same`: Master prompt's |
| `updates` | look for a new version once a day | on |
| `frame` | the frame around the bar in the desktop app | on |
| `look` | with the frame off: `dark` or `light`, to match the app | `dark` |

A model is `fable`, `opus`, `sonnet` or `haiku` (the newest of each) or one exact version such as `claude-opus-4-8`. Sonnet and Haiku use less of your limits.

To change an option, type `/plugin configure prompt-bar@prompt-bar-share` in Claude Code in a terminal, or `/plugins` in VS Code and click the gear beside prompt-bar. The desktop app on the same computer uses the same options, from your next chat. Without a terminal, ask Claude to set it in `~/.claude/settings.json`, under `pluginConfigs`, `prompt-bar@prompt-bar-share`, `options`.

## Without the frame (desktop app)

The app draws a frame around the bar. Turn the `frame` option off and the bar floats above the message box instead. A plugin can't see if your app is dark or light, so set `look` to match it. Chat text passes behind it as you scroll.

**Model/Effort** opens a small panel above the bar: one row each for Fix Text, Master prompt and Advanced, with the model and reasoning level, and Dark / Light on the right. Advanced uses the same as Master prompt until you pick something in its own row. In a smaller window the button is just `≡`, and in a narrow one it's gone.

- Rest the pointer on Fable, Opus, Sonnet or Haiku to see the exact versions, newest first. "Newest" moves on by itself when a new model comes out.
- A reasoning level the model doesn't have is faint. Opus 4.6 and Sonnet 4.6 have no `xhigh`, and Haiku 4.5 has no levels at all.
- The bar remembers what you pick here and uses it instead of the options. If you change that option later, the option wins again. Chats that were already open keep the old option, and what you then pick in one of those chats doesn't carry over to new chats. Once you've pressed Dark or Light, the `look` option doesn't count anymore. Press the other one to change it.
- The panel closes when you press Model/Effort again, click next to the panel, send your message, or move the pointer away for two seconds.

When the computer is very busy, the bar can disappear for a moment. It comes back by itself, usually within seconds. If the computer stays busy, it keeps trying every half minute. If the bar stays away, turn the `frame` option on.

The bar without a frame needs a mouse.

## In the terminal

Click a button, or press Ctrl+X, then Tab, then one key:

| Key | What it does |
|---|---|
| `f` | Fix Text |
| `m` | Master prompt |
| `a` | change between Standard and Advanced |
| `u` | Undo |
| `r` | put a waiting rewrite (`↷`) in the box |
| `c` | fold the bar |

The keys also work when there's no room for the button. After one key you're back in the message box, so you can keep typing and Enter sends as usual.

**Known limit:** in a terminal where Claude Code draws inline, as part of the normal scrolling text, a draft taller than the window pushes the bar up out of view. A plugin can't change that. In full-screen view (`/tui fullscreen`) the bar stays in sight.

**Pasted text:** a long paste shows up as `[Pasted text #1 +26 lines]`, and that's all the buttons can see. They work on the words around it. If your draft is only a paste like that, the buttons leave it alone and don't ask a model. Paste the same text again to unfold it.

## Install and update

```
claude plugin install prompt-bar --marketplace LegacyGH7/prompt-bar
```

Then restart Claude Code. You need version 2.1.333 or newer. I built and tested this on 2.1.355.

Once a day the bar asks GitHub if there's a new version. It sends nothing about you. If GitHub doesn't answer, it tries again in your next chat or within the hour. When there's a new version, **↑ Update** installs it with Claude Code's own `plugin update`. The terminal usually uses it right away. If a rewrite is running there, or you can still undo one, it waits for your next chat. VS Code and the desktop app always use it from your next chat. You can turn the check off with the `updates` option. To update by hand:

```
claude plugin marketplace update prompt-bar-share
claude plugin update prompt-bar@prompt-bar-share
```

Questions or problems? Tell me here: https://github.com/LegacyGH7/prompt-bar/issues
