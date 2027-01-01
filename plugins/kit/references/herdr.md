# Herdr agent sessions

When `HC_TERMINAL_ID` is set, launch authorized implementors, reviewers, and other delegated workers in Herdr terminals. The user can attach to each terminal. Use the harness's built-in agent tool for short searches.

## Launch

1. Write a brief in the scratchpad. Include the role instructions and the absolute report path.
2. For concurrent edits to the same files, give each worker a separate Git worktree.
   Keep source edits, builds and reproduction work in repository worktrees. Never launch workers from scratchpad.
3. Set `name` to a unique terminal name, `workdir` to the repo or worktree, and `task` to the task reference. Set `brief` and `report` to absolute paths.
4. Resolve the parent before launching. Run `hc get --json "$HC_TERMINAL_ID"`.
   Use the returned terminal address as `parent` if the terminal is live.
   If the ID is missing, unknown, or points to a finished terminal, list live
   candidates with `hc ls --all --json`. For each live terminal, run
   `hc get --json "$address"` and compare `foreground.cwd` with the
   dispatching session's workspace. Use the terminal's `cwd` only when
   `foreground.cwd` is missing or empty. A shell started in `~/Development`
   can run Codex in a project subdirectory, so check the foreground process
   before excluding any terminal. Use the address only if there is exactly
   one match. If there are multiple matches or no match, ask which
   parent to use before launching. If Herdr itself is unavailable, resolve
   that error before selecting a parent.
5. Start the worker with the command for its harness.

   Claude Code uses its named agent, for example `kit:implementor` or `kit:reviewer`.

   ```sh
   hc run --bg --json --parent "$parent" --name "$name" --cwd "$workdir" --label "task=$task" \
     claude --agent "$agent" --permission-mode auto --strict-mcp-config \
     "Read the brief at $brief and write your report to $report."
   ```

   Omit `--strict-mcp-config` when the brief requires an MCP tool.

   Start Codex interactively so Herdr can track its status and the user can steer it.
   Codex takes the role from the brief. When a workflow supplies a role file, give its absolute path in the brief.

   For Codex implementors, set `reasoning_effort=medium` by default. A task
   can explicitly select a different effort. Add the reasoning override below
   for implementors. For other worker roles, omit the `--config` argument.

   ```sh
   hc run --bg --json --parent "$parent" --name "$name" --cwd "$workdir" --label "task=$task" \
     codex --config "model_reasoning_effort=\"$reasoning_effort\"" \
       --sandbox workspace-write --add-dir "$(dirname "$report")" \
     "Read the brief at $brief and write your report to $report."
   ```

6. Read the child address from the launch result and run
   `hc get --json "$child"`. Check that its `parent` equals the resolved
   parent address. If the link is missing or incorrect, report the child
   address and observed parent before launching more workers. Check the
   existing worker before retrying to avoid duplicate work.

## Collect results

- Wait for the report file. `hc wait` can return while the worker is still running. If the terminal exits without a report, inspect its output.
- After reading the report, keep the terminal if follow-up work is pending. Otherwise, end a running worker with `hc kill "$name"` and remove its terminal with `hc rm "$name"`.
- Before finishing, list this session's workers. Clean up only terminals and worktrees created by this session.

  ```sh
  hc ls --all | jq -r --arg parent "$parent" \
    '.terminals[] | select(.parent == $parent) | "\(.name // .address) \(.state) \(.status // "")"'
  ```
