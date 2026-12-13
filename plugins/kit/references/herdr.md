# Herdr agent sessions

When `HC_TERMINAL_ID` is set, launch authorized implementors, reviewers, and other delegated workers in Herdr terminals. The user can attach to each terminal. Use the harness's built-in agent tool for short searches.

## Launch

1. Write a brief in the scratchpad. Include the role instructions and the absolute report path.
2. For concurrent edits to the same files, give each worker a separate Git worktree.
3. Set `name` to a unique terminal name, `workdir` to the repo or worktree, and `task` to the task reference. Set `brief` and `report` to absolute paths.
4. Start the worker with the command for its harness.

   Claude Code uses its named agent, for example `kit:implementor` or `kit:reviewer`.

   ```sh
   hc run --bg --name "$name" --cwd "$workdir" --label "task=$task" \
     claude --agent "$agent" --permission-mode auto --strict-mcp-config \
     "Read the brief at $brief and write your report to $report."
   ```

   Omit `--strict-mcp-config` when the brief requires an MCP tool.

   Codex takes the role from the brief. When a workflow supplies a role file, give its absolute path in the brief.

   ```sh
   hc run --bg --name "$name" --cwd "$workdir" --label "task=$task" \
     codex exec --sandbox workspace-write --add-dir "$(dirname "$report")" \
     "Read the brief at $brief and write your report to $report."
   ```

## Collect results

- Wait for the report file. `hc wait` can return while the worker is still running. If the terminal exits without a report, inspect its output.
- After reading the report, keep the terminal if follow-up work is pending. Otherwise, end a running worker with `hc kill "$name"` and remove its terminal with `hc rm "$name"`.
- Before finishing, list this session's workers. Clean up only terminals and worktrees created by this session.

  ```sh
  hc ls --all | jq -r --arg parent "$HC_TERMINAL_ID" \
    '.terminals[] | select(.parent == $parent) | "\(.name // .address) \(.state) \(.status // "")"'
  ```
