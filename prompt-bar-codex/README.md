# Prompt Bar for Codex

A panel beside your chat in the ChatGPT desktop app. Write a rough draft in it, press a button, read the result, then put it in the message box.

| Button | What it does |
|---|---|
| **Fix Text** | Corrects typos, grammar and punctuation, and puts several requests in a numbered list. It keeps your own words. |
| **Master prompt**, Standard | Rewrites a rough draft as a short, clear prompt and adds a few notes for you. |
| **Master prompt**, Advanced | Writes a full brief. It is longer and takes more time. The button then says **Advanced prompt**. |
| **Undo, Redo, Clear** | Go back, go forward, or start empty. Undo also brings back a draft you sent or cleared. |
| **Model/Effort** | Choose the model and effort for each of the three. |

Nothing is sent to your chat until you press a button for it.

**Read a rewrite before you send it.** Fix Text tells you if it lost a "don't", a number, a link or a `$skill` name. Master prompt tells you about a missing link, `$skill` name and most numbers, but not about a missing "don't". The warning stands under the result.

Keys: in the draft, Ctrl+Enter runs Master prompt and Ctrl+Shift+Enter runs Fix Text. In the result, Ctrl+Enter puts it in the message box. On a Mac, use Cmd.

## What you need

- An up-to-date ChatGPT desktop app with Codex, signed in. You do not need to install Node.js.
- It has been tried on Windows. The Mac version is written but has not been tried on a Mac.
- It shows nothing in the Codex command line or in editor extensions, because they have no side panel for plugins.

## Install

1. In the ChatGPT app, open **Plugins** and choose **Add plugin marketplace**.
2. Enter `LegacyGH7/prompt-bar` as the source and add it.
3. Install **Prompt Bar** from that marketplace.
4. Restart the app.

If you use the command line:

```
codex plugin marketplace add LegacyGH7/prompt-bar
codex plugin add prompt-bar-panel@prompt-bar-share
```

Then restart the app.

## Open it

Open a chat, press **+** at the top of the side panel and choose **Prompt Bar**. The app does not open it by itself.

## What it cannot do in Codex

Codex does not let a plugin read or replace the text in the message box. So you write your draft in the panel, and **Put in message box** adds the text after anything that is already there. Attach pictures and files in the message box, not in the panel.

## Usage and cost

Each press is one request on your own Codex account. It counts towards your Codex limits, which the panel shows. Advanced and a higher effort use more. If you are signed in with an API key, OpenAI bills each press to that key.

## Your data

Read [PRIVACY.md](PRIVACY.md). In short: your draft goes to OpenAI through your own Codex sign-in. Master prompt also sends up to six recent messages of the chat, unless you untick that in the panel. Nothing goes to me or anyone else.

## Update

The app looks for new versions when it starts. If it finds one, restart the app again to use it. By hand: `codex plugin marketplace upgrade prompt-bar-share`, then restart.

## If the panel does not appear

1. Update the ChatGPT app and restart it.
2. Check under **Plugins** that Prompt Bar is installed and switched on.
3. Open a chat first, then look under **+** in the side panel.
4. If the app says the server did not start (that is the small program behind the panel, on your own computer), [open an issue](https://github.com/LegacyGH7/prompt-bar/issues) with that message and your app version.

## Remove it

Uninstall Prompt Bar under **Plugins**, or run `codex plugin remove prompt-bar-panel@prompt-bar-share`. To remove the marketplace too, run `codex plugin marketplace remove prompt-bar-share`. Then delete `prompt-bar.json` and the folder `prompt-bar-drafts` in your Codex folder (`.codex` in your user folder).

MIT licence. Made by LegacyGH7. Not affiliated with OpenAI.
