# Privacy

Prompt Bar sends nothing to me. You need no account for it, and it does not track you.

**What is sent.** When you press Fix Text or Master prompt (Standard or Advanced), your draft goes to OpenAI through your own Codex sign-in. Master prompt also sends up to six recent messages of the chat beside the panel, so that a draft like "do the second one" can be understood. Untick **Master prompt may read the last messages of this chat** to stop that. Fix Text never sends chat messages.

If you keep standing instructions for Codex in `AGENTS.md` in your Codex folder, Codex adds them to each request, as it does in your chats. The model is told to ignore them here.

**What is kept on your computer**, in your Codex folder:

- `prompt-bar.json`: your choice of models, efforts, mode and the tick above. No drafts.
- `prompt-bar-drafts`: the text in the panel, one file per chat, so that it is still there when you reopen the panel. After **Clear** or **Send now**, your last text stays on your computer so that Undo can bring it back. To erase it now, close the panel and delete this folder. Files older than a week are removed when the panel starts.

**What the rewriting model can do.** It can only answer with text. It has no tools, no access to your files, no web and none of your other plugins.

How OpenAI treats what Codex sends is set by your OpenAI account and its terms.
