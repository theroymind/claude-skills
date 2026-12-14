---
type: idea
summary: A small deterministic CLI, called from Claude Code hooks, that turns review verdicts and corrections into scoped beliefs and picks what each session sees and which review lenses run.
created_at: 2026-12-11T20:25:21Z
updated_at: 2026-12-11T20:25:21Z
---

# Deterministic cognitive layer for Claude Code

Today the kit gets agents to do what Eric wants by running several review lenses on every feature and by tuning skill docs against costly evals. This idea replaces part of that with a layer that learns from evidence the sessions already produce: review findings and whether they were accepted, corrections typed in a session, and the difference between what an agent wrote and what was kept.

It comes from `docs/cognitive-runtime-handoff.md`, narrowed to what a Claude Code plugin can reach. A plugin can't schedule or swap the model's internal work. It can decide what goes into context and which agents run, so the layer does only that. The handoff's scheduler, attention service, parallel cognition and ECS layers are dropped, because hook events and the harness already do those jobs.

## How it works

One CLI over SQLite, called by hooks and by `kit:review` and `kit:deliver`. Every determination on the normal path is arithmetic or rule matching. A model is called in two places only: turning free-text corrections into structured observations, and settling a case no rule covers.

```mermaid
flowchart TD
  subgraph CC["Claude Code session"]
    UPS["UserPromptSubmit hook"]
    PTU["PostToolUse hook"]
    REV["kit:review and kit:deliver"]
    END["SessionEnd hook"]
    CTX["Session context"]
  end

  subgraph CLI["Deterministic CLI over SQLite"]
    LOG[("Evidence log")]
    BEL[("Belief store with justifications")]
    PREC["Precedence rules"]
    ACT["Activation scoring"]
    LENS["Lens statistics"]
    RULES["Rules"]
  end

  subgraph LLM["Model calls, off the normal path"]
    EXT["Haiku: extract free-text corrections"]
    IMP["Sonnet: settle an impasse"]
  end

  PTU -->|"kept versus written diffs"| LOG
  REV -->|"findings and verdicts"| LOG
  END -->|"transcript"| EXT
  EXT -->|"proposed observations"| LOG

  LOG -->|"new evidence"| RULES
  RULES -->|"rule matches"| BEL
  RULES -->|"no rule, or rules conflict"| IMP
  IMP -->|"answer saved as a new rule"| RULES
  BEL --> PREC
  PREC -->|"losing belief retracted, with what depended on it"| BEL

  UPS -->|"cues: paths, language, active skill"| ACT
  BEL --> ACT
  ACT -->|"beliefs above threshold"| CTX

  LOG --> LENS
  REV -->|"change type"| LENS
  LENS -->|"lenses worth running"| REV
```

## Parts

Each part is a pure function over the same tables, tested by replaying recorded logs with no model calls. Build order follows the numbers. Parts 2 and 3 don't depend on each other.

1. **Evidence log.** Immutable observations with source and time: review verdicts, corrections, kept-versus-written diffs. Everything else reads it.
2. **Lens statistics.** Accepted and rejected counts per review lens and change type decide which lenses run. Needs only the verdicts, so it is the first part that cuts review cost.
3. **Belief store with justifications.** Each belief points at the evidence that supports it. Retracting evidence retracts what depended on it (truth maintenance, after Doyle and de Kleer).
4. **Precedence rules.** One comparison over two beliefs that conflict: explicit beats inferred, narrower scope beats broader, newer beats older.
5. **Activation scoring.** Scores each belief by how recently and how often it was used, plus overlap with the current cues (after ACT-R). Beliefs above a threshold are injected. This is where the injection hook goes live.
6. **Rules and impasses.** Rules decide. The model is called only when no rule matches or rules conflict, and its answer is saved as a new rule (after Soar), so model calls shrink as usage grows. Built last, once the logs show which determinations recur.

## Guards

- **Recursion.** A headless `claude` started by a hook fires hooks itself, so hooks check an environment variable and exit.
- **Validated writes.** Models propose, and a deterministic step commits.
- **Spend cap.** A daily limit on background inference.
- **Provenance for rules.** A learned rule can overgeneralize from one case, so it carries evidence and can be retracted like a belief.
- **Tuned constants.** ACT-R's decay values were fitted to human memory, so they start as defaults and are tuned against the logs.

## How to tell it works

The baseline is Claude Code's own memory and `CLAUDE.md`, not raw conversation history. Two numbers the kit already produces should drop against it: corrections that repeat, and rejected review findings per feature. If parts 1 and 2 don't move them, the rest isn't worth building.

## Left out

Idle reflection, consolidation as a standing job, a vector index, fine-tuning, a dashboard, and anything that takes external actions.
