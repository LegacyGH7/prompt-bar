# Prompt Bar for Codex

A panel beside your chat in the ChatGPT desktop app. Write a rough draft in it, press a button, read the result, then put it in the message box.

| Button | What it does |
|---|---|
| **Fix Text** | Corrects typos, grammar and punctuation, and puts several requests in a numbered list. It keeps your own words. |
| **Master prompt**, Standard | Turns a rough draft into a short, clear prompt and adds a few notes for you. |
| **Master prompt**, Advanced | Writes a full brief. It's longer and takes more time. In this mode the button says **Advanced prompt**. |
| **Undo, Redo, Clear** | Go back, go forward, or start over. Undo also brings back a draft you sent or cleared. |
| **Model/Effort** | Pick a model and effort for Fix Text, Master prompt and Advanced. |

Nothing goes to your chat until you press a button for it.

**Read a rewrite before you send it.** Fix Text tells you if it lost a "don't", a number, a link or a `$skill` name. Master prompt tells you if a link, a `$skill` name or a number is missing. If it forgets a rule from your draft, it adds the rule at the end. If the rewrite goes against a rule, it waits until you press **Use it anyway**. It doesn't catch everything. You'll see the warning under the result.

Keys: in the draft, Ctrl+Enter runs Master prompt and Ctrl+Shift+Enter runs Fix Text. In the result, Ctrl+Enter puts it in the message box. On a Mac, use Cmd.

## What you need

- The ChatGPT desktop app with Codex, up to date and signed in. You don't need to install Node.js.
- I use it on Windows. There's a Mac version too, but nobody has tried it yet. Tell me if it works.
- It doesn't work in the Codex command line or in editor extensions. They have no side panel for plugins.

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

Open a chat where you've already sent a message. Press **Show tabs** at the top right. If you see other tabs there, press **+**. On the **New tab** page, choose **Prompt Bar**. If it isn't there, look under **…**. The app won't open it for you.

## What it can't do in Codex

Codex doesn't let a plugin read or replace the text in the message box. So you write your draft in the panel, and **Put in message box** adds it after whatever is already there. Pictures and files go in the message box, not in the panel.

## Usage and cost

Each press is one request on your own Codex account, so it uses some of your Codex limits. You can see them in the panel. Advanced and a higher effort use more. If you're signed in with an API key, you pay OpenAI for each press.

## Your data

Your draft goes to OpenAI through your own Codex sign-in. Master prompt also sends up to six recent messages of the chat, unless you untick that in the panel. Nothing goes to me or anyone else. The details are in [PRIVACY.md](PRIVACY.md).

## Update

The app looks for a new version when it starts. If it finds one, restart the app once more to use it. To do it by hand, run `codex plugin marketplace upgrade prompt-bar-share` and restart.

## If the panel doesn't show up

1. Update the ChatGPT app and restart it.
2. Look under **Plugins** and check that Prompt Bar is installed and switched on.
3. Send a message in the chat first. Then press **Show tabs**. If you see other tabs there, press **+**. Look for Prompt Bar on the **New tab** page, also under **…**.
4. Does the app say the server did not start? That's the small program behind the panel, on your own computer. [Open an issue](https://github.com/LegacyGH7/prompt-bar/issues) with that message and your app version.

## Remove it

Uninstall Prompt Bar under **Plugins**, or run `codex plugin remove prompt-bar-panel@prompt-bar-share`. To remove the marketplace too, run `codex plugin marketplace remove prompt-bar-share`. Your settings and drafts stay on your computer. To remove them too, delete `prompt-bar.json` and the folder `prompt-bar-drafts` in your Codex folder (`.codex` in your user folder).

MIT licence. Made by LegacyGH7. Not affiliated with OpenAI.
