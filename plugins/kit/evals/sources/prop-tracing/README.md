# Forwarded props experiment

From the checkout root, run the fixtures with Node and TypeScript 5.9.3. The tests copy this project to a temporary directory and link the compiler behind npm’s `tsc` on PATH. No project install is needed.

```sh
npm exec --yes --package=typescript@5.9.3 -- node --test plugins/kit/scripts/trace-props.test.mjs
```

For a project with TypeScript already resolvable from its config directory, run the following from the kit checkout. Replace the example paths. Omit the file arguments to see all paths.

```sh
node plugins/kit/scripts/trace-props.mjs path/to/tsconfig.json src/thread/ThreadPanel.tsx
```

The CLI loads TypeScript via Node resolution from the config, including ancestor node_modules. It reads one compiler program, including imports. It traces non-library TSX files and lists other project sources under `ignored`. File arguments are relative to the config directory and filter completed paths. Check `analyzed`, config exclusion patterns and `incomplete` even when `paths` is empty. Missing tools, unusable configs, project references and zero TSX files fail with exit 1. Advisory results including partial coverage exit 0.

In this fixture, selecting Workspace.tsx keeps App’s call and Row’s button read. Direct.tsx has a different Row wired straight to a button and produces no path. Each step identifies a JSX attribute (or an input at a component definition when no caller is known). Reads belong to the receiving component. Columns distinguish repeated renders. A spread can override an explicit attribute. Treat those hops as possibilities.

Only named capitalized functions and variable-bound functions, simple parameter bindings, direct props.x reads and plain const aliases are modeled. Wrappers, dynamic targets, mutation, defaults, nested destructuring, arbitrary expressions and spread contents can hide or change flows. No control-flow proof, general typecheck, Vue support or ownership verdict. Ask what decision the intermediary owns.
