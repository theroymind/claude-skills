---
name: conduct
description: "Builds several planned features at once: one orchestrate session per feature, each on its own branch, then lands them one at a time and merges their run reports into one."
disable-model-invocation: true
argument-hint: "[epic or features]"
---

# Conduct

Runs one [orchestrate](../orchestrate/SKILL.md) session per feature, lands finished features and reports them together. Build nothing here. Send one feature, or several small ones under Direct delivery, to `orchestrate`: it already builds tasks of several features in one batch.

## Steps

1. **Pick features.** Take features or epic in the request. Otherwise ask which as choice from features with ready tasks ([asking](../../references/asking.md)). Steps name tracker actions by verb: [tix](../../references/tix.md) maps them. Read Delivery and Worktrees in [landing](../../references/landing.md). Done when every feature has its Delivery row and its tasks' files listed.
2. **Order.** Put features in waves (Waves). Tell user waves in a few lines, then go on.
3. **Launch** one orchestrator per feature of wave, each in its own worktree (Launching).
4. **Wait** on each report file with its own background command, as Wait per report in [dispatch](../orchestrate/dispatch.md) says. When orchestrator is blocked on question, tell user its terminal name and question. User answers there. Keep other features going.
5. **Check** each report as it arrives. When feature has open tasks, unproven criteria or failed gates, send its orchestrator what is missing and wait for new report. When only user can settle it, leave feature unlanded and list it in run report.
6. **Land** each checked feature, one at a time (Landing).
7. **Repeat** from step 3 for next wave, until every feature is landed, delivered by request, or listed as held.
8. **Report** run (Run report).

## Waves

- **Dependency.** Put feature in later wave when one of its tasks depends on another feature's task.
- **Shared files.** Put features whose tasks list same file in different waves. Feature others build on goes first.
- **Request and Stack.** Dependency there clears when user merges request, not when it opens. Hold dependent feature and name request it waits on.

## Launching

- **Commit notes.** When git tracks notes, check that feature's doc and tasks are committed. Worktree starts from commit and lacks uncommitted ones.
- **Worktree.** Make `<first worktree>/.claude/worktrees/<feature>` as Worktrees in landing says, forked from this session's branch. With Request or Stack, fork from project's default branch.
- **Branch.** With Direct, name branch after feature. With Request or Stack, use pattern `CLAUDE.md` names, else feature's external id: `orchestrate` stops to ask when branch names no ticket or another one.
- **Harness.** Use invoking harness for orchestrator and every worker it launches. Keep same harness on retries.
- **Terminal.** Follow [Herdr launch steps](../../references/herdr.md) to resolve parent and check child. Launch plain session in feature worktree. Choose command for invoking harness.
- **Codex.** Start Astra at medium effort.

  ```sh
  hc run --bg --json --parent "$parent" --name "$name" --cwd "$worktree" --label "task=$feature" \
    codex --model gpt-6.3-astra --config 'model_reasoning_effort="medium"' \
    --sandbox workspace-write --add-dir "$(dirname "$report")" \
    "\$kit:orchestrate $feature. First read brief at $brief. It overrides skill where they differ."
  ```

- **Claude Code.** Start Opus at medium effort.

  ```sh
  hc run --bg --json --parent "$parent" --name "$name" --cwd "$worktree" --label "task=$feature" \
    claude --model opus --effort medium --permission-mode auto --strict-mcp-config \
    "/kit:orchestrate $feature. First read brief at $brief. It overrides skill where they differ."
  ```

  When feature needs MCP tool, omit `--strict-mcp-config`.
- **No terminals.** When harness cannot launch sessions with their own workers, stop. Give one command and worktree per feature. In Codex, use `$kit:orchestrate FEATURE`. In Claude Code, use `/kit:orchestrate FEATURE`.

## Brief

Write one file per orchestrator, outside repo. It holds:

- **Scope.** This feature alone. Other features running beside it, and their files, which it leaves alone.
- **Session's tree.** Its worktree. Tasks land on its branch, from that tree.
- **Task trees.** Include [worktree rules](../../references/landing.md#worktrees) for each affected repo. Keep worker directories separate from brief and report directories.
- **Workers.** Name invoking harness for all implementors, reviewers and verifiers. Include matching launch rule in brief.
  - In Codex, launch implementors with `codex --model gpt-6.2-sol --config 'model_reasoning_effort="medium"'`.
  - In Claude Code, launch workers with `claude --model opus --effort medium`.
  - Keep remaining Herdr arguments for each role.
  - At most two implementors run at once, unless user sets another number.
- **Push.** With Direct, push nothing: this session pushes after landing. With Request or Stack, push and open requests as `orchestrate` says.
- **Merged requests.** Skip Finish merged. This session leaves other features' requests alone.
- **Report.** Write whole run report to named file, once, as last action. Then end turn and keep session open for follow-up.

## Landing

Direct only. Request and Stack features stay on their branches, and user merges their requests.

1. **End** orchestrator's terminal once its report is checked. End its leftover workers first.
2. **Land** feature from this session's tree: `sh ${CLAUDE_PLUGIN_ROOT}/scripts/land.sh <feature> <gate command>`. Always pass gates: features that pass alone can break together. For conflict or failed gate, follow Failure in landing.
3. **Run** slow checks once on landed branch (Gates in landing).
4. **Verify again** each Drive check that commits landed since feature forked can affect, as [feature verify](../orchestrate/feature-verify.md) says.
5. **Push** when `CLAUDE.md` says to push.

## Run report

Merge orchestrators' reports into one, in order Run report in [orchestrate](../orchestrate/SKILL.md#modes) gives. Name feature on every line.

- **First line.** Each feature with its state: landed, request URL, or held with reason.
- **Commits.** List them again by trailer after landing. Rebase changes hashes in orchestrators' reports.
- **Numbers.** Renumber hand checks and Refactor notes across features, so each number is unique.
- **Replies.** Handle user's answers as Replies to run report in `orchestrate` says.

## Done when

Every picked feature is landed, has its requests open, or is listed as held with reason. No terminal this session launched for landed feature is left. One run report covers every feature.
