---
name: pitch
description: Writes a one-page architecture pitch for the team, a before and after view of a change that makes one concept that is built several ways into one shape, and publishes it as a tracker doc. Use when the user asks for a pitch, an architecture doc, a doc to share a refactor or cleanup idea, or a write-up of a shape chosen in `refactor`.
argument-hint: [idea, ticket or chosen shape]
---

# Pitch

Writes one page that sells a change to the team: what is split today, the shape that joins it, and the rules that keep it joined. The readers are the team's devs and later agent sessions, so code names are fine. A pitch shares an idea at one point in time. It is not a plan and it does not follow the build. A plan with tasks goes to `feature`.

## Steps

1. **Research.** Read the ticket and the docs the ask names. Then find every site the change touches. Count each group of sites with a search, because every number in the pitch comes from a search, never from a guess. Done when you can name each source of the split, the sites that use it, and what fails when a site gets it wrong.
2. **Pick the sections.** Start from the core in [template](references/template.md), then add each optional section whose condition the change meets. Done when each optional section is in or out for a reason you can state in one line.
3. **Draft.** Write the pitch to the location [artifacts](../../references/artifacts.md) gives for pitches, in the shape the template and its example show. Done when the draft fits about one screen and passes every check in the template's Checks section.
4. **Review.** Show the full draft in chat and end the turn as a review ([asking](../../references/asking.md)). On changes, revise and show it again.
5. **Publish.** Create the doc through the tracker CLI the project's instructions name, and read that CLI's help first. Ask which project or issue the doc belongs to as a choice, with the ticket from step 1 recommended. Done when the doc URL is in chat.

## Published pitches

- **Frozen.** A published pitch records the idea when it was pitched. Leave it as it is when the code or the plan moves on.
- **Edit on request only.** When the user asks for an edit, pull the doc to a file, change only what they asked for, and push it back.

## Done when

The user approved the draft, and the published doc URL is in chat.
