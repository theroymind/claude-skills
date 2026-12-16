# Asking the user

Every question to user is **choice**, **review** or **round**. Ask it the way its type says.

Question dialog collapses any text written before it in same turn into one-line summary, so user never sees that text while dialog is open. Put anything user must read before answering in review, which ends your turn.

## Choice

Question user can answer from card alone: assumption to confirm, decision between options, where to go next.

- **Tool.** Ask with `AskUserQuestion`, recommended option first, its reasoning in description.
- **Stands alone.** Name in question the items it asks about, never "the above" or "option 2".
- **Short.** Write one-line question and one-line option descriptions, so card works on phone. Add `preview` only to compare short code shapes.
- **Confidence.** When skill tracks confidence, open question text with it ("~40% · Who opens this dashboard first?").
- **Options.** Put options in card only, never as lettered list in text. Rounds are exception.

## Review

Question whose answer depends on content user must read: document, report, overview, layout tree, or list of candidates.

1. **Show** content in chat as plain text, in full. User may not open file.
2. **End your turn** with one line saying how to answer. Open no `AskUserQuestion` in that turn: dialog would cover content. Stop even when ask says to decide or to write result somewhere. Skip stop only when ask says nobody is around to answer; then state in reply each call made in user's place.
   - Approval: name each item being approved and where to read it, as file path or command such as `git show HASH`. Then: "Reply approve, or tell me what to change."
   - Selection, with items numbered: "Reply with the numbers to apply."
   - Read before choices: "Reply when you've read it, or comment on it." Choices follow as cards in next turn.
3. **Act on reply.** For changes, revise and run review again.

## Round

Batch of open questions asked together in text, when skill asks for rounds. One reply settles many decisions at once.

1. **Build.** Put in round every open question that research can't answer and that no other open question decides. Hold dependent questions for next round.
2. **Look up facts.** Ask user for decisions only. When question needs fact from code, notes or docs, dispatch one `Explore` agent per fact and use its answer.
3. **Write** each question as one block: line opening with bold number such as `**1.**`, never markdown list marker, then lettered options on next lines, indented two spaces, with no dash or bullet. Put no blank line inside block. Put one blank line between blocks. Markdown lists drop blank lines between items, so questions run together. When user needs context to decide, add short lines directly under question, before options.
   - **Option line.** Write letter, bold label of two to five words, colon, then reason of at most eight words. Keep every option line short enough that it never wraps: wrapped text lines up under letters and hides where options start.
   - **Trade-offs.** Put trade-offs and detail that don't fit option line in context paragraph, never in option.
   - **Recommended.** Put recommended option first as `a`, marked **(recommended)** inside its bold label.
   ```markdown
   **Round 2** · ~60% confidence

   **1.** Who opens the dashboard first?
     a. **Team leads (recommended)**: your request mentions standup.
     b. **Engineers on call**: they watch failures.
     c. **Product managers**: they track experiments weekly.

   **2.** Refresh live or on load?
   Experiment results land once a day from nightly job. Live refresh needs websocket server, which project doesn't have.
     a. **On load (recommended)**: data changes daily.
     b. **Live**: only if data changes mid-session.
   ```
4. **End your turn** with: "Reply with number and letter to change, e.g. `2b`, or write your own answer. Unlisted numbers take `a`."
5. **Research** what answers opened before next round: dispatch `Explore` agents for code, notes and docs each answer points at. Drop questions research now answers. State in next round what research changed.
