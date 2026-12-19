---
name: align
description: Builds shared understanding of a feature before anything is written. Use when the user asks to plan or think through a feature, hands over a ticket URL to plan from, or wants requirements narrowed.
argument-hint: "[feature, ask or ticket URL]"
---

# Align

One conversation that ends with user and you agreeing on what feature is and how it works. Writes no note and no file: what it settles lives in session, so run `spec` or `pitch` in same session.

## Steps

1. **Research.** When ask is ticket URL or id from outside tracker, read that ticket first (Ticket path). Before asking anything, find what ask touches: project's intent and pillars; features, ideas and tasks in progress near it; architecture docs `CLAUDE.md` names for each module it would change; that code and its recent commits. Read notes through tracker `CLAUDE.md` names: list notes, then notes near each one close to ask. Without tracker, read files [artifacts](../../references/artifacts.md) locates. Steps name tracker actions by verb: [tix](../../references/tix.md) maps them. Done when you can name every note and file feature overlaps or contradicts.
2. **Align, when ask is fuzzy.** When ask leaves out who it's for, why it matters now, or what done looks like, and research doesn't answer, pin down intent as [intent](../../references/intent.md) says. Done when user has confirmed every line of it, Out of scope included.
3. **Talk it through.** When the ask contains several independently usable outcomes, propose an epic with one feature per outcome in chat. Name each outcome, how to verify it and what it needs from earlier work. Keep implementation steps inside their feature. Settle shared decisions once and confirm which features to plan now. Ask in rounds ([asking](../../references/asking.md)), with your best guess as each recommended answer. Research between rounds. Skip what intent from step 2 already settled. Cover:
   - who it's for and what they get
   - approach
   - how it fits project's pillars, when it has them (failing pillar cuts or softens feature)
   - types, modules and boundaries it adds or changes, sized against where project is heading
   - for feature that changes existing UI caller, such as dialog, page or toolbar: its sketch and what gets reshaped (Caller sketch)
   - for feature that adds variant beside existing ones, such as second way to run session, new payment method or another storage backend: table and shape from [variants](../../references/variants.md)

   Done when you can predict user's next three answers and nothing is left open.
4. **Choose next.** Follow the user's stated next step. If still open, ask one choice ([asking](../../references/asking.md)): spec, which writes feature doc (load `kit:spec`); pitch, which shares idea with team (load `kit:pitch`); or stop. Load chosen skill in this session. When `spec` or `pitch` loaded this skill, return to it and load nothing. Done when chosen skill is loaded, or user chose stop.

## Caller sketch

Settles where feature's change starts and ends in existing UI, before any code.

- **Reuse.** When `refactor` handed over chosen sketch, use it and skip to Boundary. Confirm boundary with user as choice ([asking](../../references/asking.md)).
- **Sketch.** [Sketch the caller](../../references/frontend-engineering.md#sketch-the-caller) as it stands, from its source. Sketch it again with feature placed where reader would look for it.
- **Lands cleanly.** When second sketch changes only parts feature is about, plan no reshaping. Change starts and ends at feature.
- **Needs reshaping.** When feature forces edits to parts it has nothing to do with, draw two or three alternative callers. For each, say what caller shows, which parts work together, and where one likely next edit lands. Show them as review ([asking](../../references/asking.md)) and ask user to pick one or redraw.
- **Boundary.** Reshape only what feature's edit passes through. Name each part that changes and each neighbour that stays. Leave other structural problems out, and name them to user as candidates for `refactor`.
- **Carry.** Chosen sketch, its predicted edit and boundary go to `spec` or `pitch`.

Done when user picked sketch, or feature lands cleanly in caller as it stands.

## Ticket path

- **Read.** Read ticket with session's tracker tools. Its title, description and criteria become ask. Its id and URL become feature's external ref. Read its sub-issues with same tools. With `linear`, read ticket ([upstream](../../references/upstream.md)) returns both.
- **When.** Take ticket path when ticket has acceptance criteria. Ticket then settles who it's for, why, and what done looks like.
- **Skip.** Skip step 2. In step 3, skip who it's for.

## Done when

User has answered every open question, no note or file is written, and user chose spec, pitch or stop.
