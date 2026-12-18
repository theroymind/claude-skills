# Forwarded props experiment

From the checkout root, run the fixtures with Node and TypeScript 5.9.3. The tests copy this project to a temporary directory and link the compiler behind npm’s `tsc` on PATH. No project install is needed.

```sh
npm exec --yes --package=typescript@5.9.3 -- node --test plugins/kit/scripts/trace-props.test.mjs
```

For a project with TypeScript already resolvable from its config directory, run the following from the kit checkout. Replace the example paths. Omit the file arguments to see all paths.

```sh
node plugins/kit/scripts/trace-props.mjs path/to/tsconfig.json src/thread/ThreadPanel.tsx
```

The CLI loads TypeScript via Node resolution from the config, including ancestor node_modules. It reads one compiler program, including imports. It traces non-library TSX files and lists other project sources under `ignored`. File arguments are relative to the config directory and select paths touching those files. The tracer skips branches that cannot reach the selection and follows matching paths through to their consumers. Check `analyzed`, config exclusion patterns and `incomplete` even when `paths` is empty. Missing tools, invalid compiler options, missing configured root files, unusable configs, project references and zero TSX files fail with exit 1. Advisory results including unresolved ordinary imports and partial coverage exit 0.

Repeated renders can multiply paths. Each extension counts all steps and local reads in the resulting path prefix against a shared budget of 8,192. If the next extension would exceed it, the tracer keeps completed paths and reports the stopping location in `incomplete`. Later paths may be absent. The budget applies to traversal only. The compiler still loads the project.

In this fixture, selecting Workspace.tsx keeps App’s call and Row’s button read. Direct.tsx has a different Row wired straight to a button and produces no path. Each step identifies a JSX attribute (or an input at a component definition when no caller is known). Reads belong to the receiving component. Columns distinguish repeated renders. A spread can override an explicit attribute. Treat those hops as possibilities.

Only named capitalized functions and variable-bound functions, simple parameter bindings, direct props.x reads and plain const aliases are modeled. A callback can capture a later const. A named function expression and its variable share one component. Wrappers, dynamic targets, mutation, defaults, nested destructuring, arbitrary expressions and spread contents can hide or change flows. No control-flow proof, general typecheck, Vue support or ownership verdict. Ask what decision the intermediary owns.
