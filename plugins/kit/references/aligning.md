# Aligning

Pin down what user wants before how to build it: they ask for "a dashboard" when what they need is list of running experiments. Run it when ask leaves out who it's for, why it matters now, or what done looks like.

## Steps

1. **Hypothesize.** Open with your best read in one sentence and confidence. Below about 70%, name what's missing:
   ```markdown
   **Hypothesis:** You want a way to answer "how are we doing?" in standup.
   **Confidence:** ~30%, missing: who reads it, what "metrics" means, what success looks like
   ```
2. **Ask one question at a time**, as choice ([asking](asking.md)), opened with your current confidence. Update hypothesis after each answer. Now and then lead with guess you expect to be rejected, so agreeing is never easy answer.
3. **Probe "should want".** When answer sounds like best-practice talk ("scalable", "the standard way", "I should probably…"), ask what they'd want if they didn't have to justify it to anyone.
4. **Notice stall.** When several answers pass without your confidence rising, say so and offer to step back.
5. **Restate** intent as review ([asking](asking.md)) once you can predict next three answers. Always fill Out of scope: most misalignment is silent disagreement about what isn't being built.
   ```markdown
   | | |
   |---|---|
   | **Outcome** | <one line> |
   | **User** | <who benefits> |
   | **Why now** | <what changed> |
   | **Success** | <how we know it worked> |
   | **Constraint** | <the binding limit> |
   | **Out of scope** | <what we're not doing> |
   ```
6. **Confirm.** Fold in each correction and restate until confirmed. "Whatever you think" hands call back to you: re-ask it as choice between two concrete options.

Without live user (CI, scheduled job, `/loop`), report unclear ask as blocker and stop.

## Done when

User has confirmed every line of intent, Out of scope included.
