---
name: spec
description: Writes one short doc per requested feature from what the session already settled, or logs an idea. Use after `align`, when the user wants the feature doc written, or wants to log an idea.
argument-hint: "[feature, epic or idea]"
---

# Spec

Writes feature doc anyone reads in one minute, from what session already settled, without interview. For idea (one-off thought user isn't ready to work out), log it as idea (Notes) and stop.

For an epic, capture the shared outcome and acceptance criteria once. Reuse or draft the epic first, then apply these steps to each requested child feature. Include the epic in validation and review. Reuse settled scope, constraints and test choices. Record each feature's inputs and outputs in its Design so another session can plan it independently. Follow the project's tracker hierarchy ([tix](../../references/tix.md)). Reuse existing parents and update matching drafts in place. Leave later ideas as outlines unless requested.

## Steps

1. **Load align, when needed.** When session holds no aligned understanding of feature, load `kit:align` first. When user chose pitch or stop there, stop. Done when `align` returned here with user choosing spec.
2. **Choose test seams.** Name seams feature is tested at: existing seams first, highest seam possible. Reuse agreed seams. For unresolved choices, ask once across affected features ([asking](../../references/asking.md)). When delegated, choose the closest existing seam and record why.
3. **Write feature doc.** Use plain, casual words, in sections Feature doc names. Start from project's feature template when it has one.
4. **Save as draft.** Write doc once, straight to tracker, as draft, with its external ref when ask has one. Steps name tracker actions by verb: [tix](../../references/tix.md) maps them. Done when tracker's lint passes on draft. Without tracker, write file where [artifacts](../../references/artifacts.md) says.
5. **Review.** If the user explicitly waived planning review for these docs, proceed to step 6 after lint passes. Otherwise show each requested doc in full with its ref or path and request one review for the set. End turn asking for approval as review ([asking](../../references/asking.md)). Apply changes to written doc in place, lint with tracker, and show doc again, until user approves.
6. **Approve.** Open the approved drafts and those covered by the explicit waiver. Check lint again. A waiver covers only the requested planning steps. Commit notes when git tracks them; leave ignored notes unstaged ([artifacts](../../references/artifacts.md)). If the user already requested breakdown, continue with `kit:breakdown`. Otherwise end with `/kit:breakdown` followed by the feature ids.

## Feature doc

Four sections, in this order:

- **`## Description`.** What user or player gets, why it fits, and how it works. Prose, at most three short paragraphs. When `align` pinned down intent: its Outcome, User and Why now feed description, and its Success becomes criteria.
- **`## Design`.** Types, modules and boundaries feature adds or changes. Each decision with its reason. Variants table when feature has one ([variants](../../references/variants.md)). Test seams from step 2, and prior art for tests. Name modules, types and interfaces, never file paths or code. Exception: snippet from prototype that encodes decision better than prose, such as state machine or schema.
- **`## Out of scope`.** What feature doesn't do. When `align` pinned down intent, start from its Out of scope.
- **`## Acceptance criteria`.** Checklist of things you can see or test. Start every check by hand with `Hand check: `, such as "Hand check: In the boss fight you see the camera glide over the mage's shoulder". User confirms these when feature finishes.

## Notes

- **Template wins.** When project has template for note type, its sections and guidance written in them are rules. Bullets in this skill fill in only what template leaves out.
- **One job per part.** Say nothing in one part of note that another part already says. When description sentence would pass as criterion, make it one and cut it from description.
- **Answers only.** Settle every question in conversation, so doc holds only answers.
- **Idea.** Summary and free text, logged with tracker's idea verb. It becomes feature once it's worked out.
- **Lifetime.** Feature and its tasks live only while they're being built. `deliver` deletes them once feature is done, so code and project's architecture docs stay only truth.
- **Ticket.** When feature came from ticket: title is ticket's title. External ref is ticket's id and URL. Criteria are ticket's criteria, plus any `Hand check: ` conversation adds. Description says how it works, and Design holds each decision made in `align`. Leave out what user gets and why: ticket says those.

## Done when

Each requested doc is approved or covered by an explicit waiver, open and linted. Tracked notes are committed. Continue with the requested next step.
