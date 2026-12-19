---
name: pitch
description: "Writes a one-page before and after architecture pitch for the team and publishes it as a tracker doc."
disable-model-invocation: true
argument-hint: [idea, ticket or chosen shape]
---

# Pitch

Writes one page that sells change to team: what is split today, shape that joins it, and rules that keep it joined. Readers are team's devs and later agent sessions, so code names are fine. Pitch shares idea at one point in time; send plan with tasks to `spec`.

## Steps

1. **Research.** When `align` ran in this session, skip reading and finding: only count sites. Otherwise read ticket and docs ask names, and find every site change touches. Count each group of sites with search: every number in pitch comes from search, never from guess. Done when you can name each source of split, sites that use it, and what fails when site gets it wrong.
2. **Pick sections.** Start from core in [template](references/template.md). Add each optional section whose condition change meets. When session settled caller sketches in `align` or `refactor`, use them for Before and After as template says. Done when each optional section is in or out for reason you can state in one line.
3. **Draft.** Write pitch to location [artifacts](../../references/artifacts.md) gives for pitches, in shape template and its example show. Done when draft fits about one screen and passes every check in template's Checks section.
4. **Review.** Show full draft in chat and end turn as review ([asking](../../references/asking.md)). On changes, revise and show it again.
5. **Publish.** Read help of tracker CLI project's instructions name. Ask which project or issue doc belongs to, as choice, with ticket from step 1 recommended. Create doc through that CLI. Done when doc URL is in chat.

## Published pitches

- **Frozen.** Published pitch records idea as it was pitched. Leave it as it is when code or plan moves on.
- **Edit on request only.** When user asks for edit, pull doc to file, change only what they asked for, and push it back.

## Done when

User approved draft, and published doc URL is in chat.
