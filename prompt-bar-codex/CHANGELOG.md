# Changelog

## 1.0.3

**Fixed: Master prompt**
- Rules in one row, like "dont merge anything, spend max 10,000 credits", no longer stop a rewrite that keeps them. In 1.0.2 the "dont" also counted for the part after the comma.
- A point like "delete files without asking me" under "Do not:" keeps its "Do not" when it's added back. A rewrite that contains such a list is no longer refused.
- It notices more rewrites that go against "nothing goes live without my ok", "leave the logo as it is" or "dont rename any files".

**Fixed: signing in**
- The note that you're not signed in goes away once you've signed in and come back to the panel.
- One kind of sign-in error was shown as a connection problem.

## 1.0.2

**Fixed: Master prompt**
- If a rewrite goes against a rule in your draft, it now waits and shows you the rule. For example, you wrote "do not merge" and the rewrite says to merge. This also covers spending limits, files you said not to touch, and steps where you want to be asked first.
- Numbers with a comma stay whole. "Spend at most 10,000 credits" could come back as "Spend at most 10".
- Points in a list under "Do not:" are added back in full if the rewrite forgets them. Until now only the words "Do not:" came back.

**Fixed: Fix Text**
- A draft with the word "constructor" could end in an error.

It can still miss something, so read the rewrite before you send it.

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
