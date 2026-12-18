# Forwarded props experiment

From the checkout root, run the fixtures with Node and TypeScript 5.9.3. The tests copy this project to a temporary directory and link the compiler behind npm’s `tsc` on PATH. No project install is needed.

```sh
npm exec --yes --package=typescript@5.9.3 -- node --test plugins/kit/scripts/trace-props.test.mjs
```

For a project with TypeScript already resolvable from its config directory, run the following from the kit checkout. Replace the example paths. Omit the file arguments to see all paths.

```sh
node plugins/kit/scripts/trace-props.mjs --review path/to/tsconfig.json src/thread/ThreadPanel.tsx
node plugins/kit/scripts/trace-props.mjs path/to/tsconfig.json src/thread/ThreadPanel.tsx
```

Use `--review` to read grouped routes touching the named files. The index shows one sample use per resolved consumer and certainty level. The route count on a shared entry counts groups. Each detail group shows how many paths it represents. Details sample up to two paths and four reads per binding, with a preference for differing guards. The same sequence of resolved inputs can share a group across render sites. Caller arguments help distinguish the samples. A confirmed read establishes source usage only. Omit it for the individual JSON paths. File selection takes paths relative to the tsconfig directory. Supply the changed files yourself. The command reads no Git history.

Follow a path from the caller to the final use. Each step’s `site` indexes the report’s `sites` array for caller, location, arguments and guards. A synthetic starting input can lack a caller. A resolved input’s `binding` indexes `bindings` for its definition and uses. Check the step’s uncertainty when interpreting a use shared by several routes. Source excerpts can be shortened. File, line and column are the place to verify the full expression.

A guard describes the enclosing branch of a conditional expression or the right operand of `&&`, `||` or `??`. For example, a read on the second branch of `locked ? null : <button onClick={submit} />` has a falsy `locked` guard. A guard is local syntax. Check caller arguments, defaults, early returns and the surrounding context before concluding that an action can appear.

The CLI loads TypeScript via Node resolution from the config, including ancestor node_modules. It reads one compiler program, including imports. It traces non-library TSX files and lists other project sources under `ignored`. The tracer skips branches that cannot reach the selection and follows matching paths through to their consumers. Check `analyzed`, config exclusion patterns and `incomplete` even when `paths` is empty. Missing tools, invalid compiler options, missing configured root files, unusable configs, project references and zero TSX files fail with exit 1. Advisory results including unresolved ordinary imports and partial coverage exit 0.

Repeated renders can multiply paths. Each extension counts all steps and local reads in the resulting path prefix against a shared budget of 8,192. If the next extension would exceed it, the tracer keeps completed paths and reports the stopping location in `incomplete`. Later paths may be absent. The budget applies to traversal only. The compiler still loads the project.

In this fixture, selecting Workspace.tsx keeps App’s call and Row’s button read. Direct.tsx has a different Row wired straight to a button and produces no path. Each step identifies a JSX attribute (or an input at a component definition when no caller is known). Reads belong to the receiving component. Columns distinguish repeated renders. Each `reads` entry identifies a syntactic use, including a native attribute supplied through a spread. A later unknown write can replace a value. A destructured parameter with a default also makes the transfer possible because the default can replace an undefined argument. The tracer does not evaluate defaults separately for every call. Look for `possible` on the affected hops and `possibleReads` with a reason at the receiver. An `unknown` endpoint has no established use. A cycle or truncated expansion also needs inspection.

Named capitalized functions and variable-bound functions support simple parameter bindings, direct `props.x` reads and plain const aliases. A callback can capture a later const. A named function expression and its variable share one component.

For `<Button {...attrs} onClick={cancel} />`, the final write replaces any earlier handler. Reverse the order and an opaque `attrs` makes `cancel` only a possibility. The tracer follows observed keys through props, rest and simple object literals, including renames. Destructuring removes those keys from rest. Emitted JSX children supersede an earlier children prop. A detected write to a bag invalidates the entire bag across the component. A callback body can still reference a prop locally when its JSX attribute is replaced. Direct wiring through one button with no intermediary stays out of the report. Spread expansion has a separate limit of 8,192 operations and a nesting limit of 64. Check `incomplete` for partial analysis.

Wrappers, dynamic targets, mutation through other code, nested destructuring and arbitrary expressions can hide or change flows. No control-flow proof, general typecheck, Vue support or ownership verdict. Ask what decision the intermediary owns.
