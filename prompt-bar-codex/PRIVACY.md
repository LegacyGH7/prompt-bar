# Privacy

Prompt Bar sends nothing to me. It doesn't track you, and you don't need an extra account for it.

**What gets sent.** When you press Fix Text or Master prompt (Standard or Advanced), your draft goes to OpenAI through your own Codex sign-in. Master prompt also sends up to six recent messages of the chat beside the panel, so it knows what you mean by something like "do the second one". Untick **Master prompt may read the last messages of this chat** to stop that. Fix Text never sends chat messages.

Do you have an `AGENTS.md` file with your own rules in your Codex folder? Codex adds those rules to every request, just like in your chats. Prompt Bar tells the model to ignore them.

**What gets saved on your computer**, in your Codex folder:

- `prompt-bar.json`: the models, efforts and mode you picked, and whether Master prompt may read the chat. No drafts.
- `prompt-bar-drafts`: the text in the panel, one file per chat, so it's still there when you open the panel again. After **Clear** or **Send now**, your last text stays on your computer so Undo can bring it back. If you want it gone right away, close the panel and delete this folder. Files older than a week are deleted when the panel starts.

**What the rewriting model can do.** It can only answer with text. It can't use tools, open your files, go on the web or use your other plugins.

What OpenAI does with your text after that depends on your OpenAI account and on OpenAI's terms.
