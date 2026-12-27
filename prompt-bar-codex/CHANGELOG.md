# Changelog

## 1.0.1

**Fixed: Master prompt**
- A rule that starts with "but not" could get lost without a word. "Alert me when the site fails but not on weekends" now keeps the weekend part.
- If the "2" in "retry 2 times" or "book 2 double rooms" goes missing, you're told again.
- A Portuguese sentence about what's broken, like "pq o pagamento nao passa", is no longer added at the end as if it were a rule.

**Better**
- Clearer messages in the panel.

## 1.0.0

The first version for Codex. It's a panel beside your chat in the ChatGPT desktop app.

- **Fix Text** fixes typos and puts several requests in a list. It keeps your own words.
- **Master prompt** writes a better prompt, short (Standard) or as a full brief (Advanced). It can read the last messages of the chat. You can switch that off.
- **Put in message box** puts the text in the Codex message box. You send it yourself, or press **Send now**.
- Undo, Redo and Clear. If you close the panel, your draft is kept for a week.
- Pick a model and an effort for each button, and see your Codex limits.
