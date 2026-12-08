# Asking the user

Every question to user is **choice** or **review**. Ask it the way its type says.

Question dialog collapses any text written before it in same turn into one-line summary, so user never sees that text while dialog is open. Put anything user must read before answering in review, which ends your turn.

## Choice

Question user can answer from card alone: assumption to confirm, decision between options, where to go next.

- **Tool.** Ask with `AskUserQuestion`, recommended option first, its reasoning in description.
- **Stands alone.** Name in question the items it asks about, never "the above" or "option 2".
- **Short.** Write one-line question and one-line option descriptions, so card works on phone. Add `preview` only to compare short code shapes.
- **Confidence.** When skill tracks confidence, open question text with it ("~40% · Who opens this dashboard first?").
- **Options.** Put options in card only, never as lettered list in text.

## Review

Question whose answer depends on content user must read: document, report, overview, layout tree, or list of candidates.

1. **Show** content in chat as plain text, in full. User may not open file.
2. **End your turn** with one line saying how to answer. Open no `AskUserQuestion` in that turn: dialog would cover content. Stop even when ask says to decide or to write result somewhere. Skip stop only when ask says nobody is around to answer; then state in reply each call made in user's place.
   - Approval: name each item being approved and where to read it, as file path or command such as `git show HASH`. Then: "Reply approve, or tell me what to change."
   - Selection, with items numbered: "Reply with the numbers to apply."
   - Read before choices: "Reply when you've read it, or comment on it." Choices follow as cards in next turn.
3. **Act on reply.** For changes, revise and run review again.
