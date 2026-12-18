# Frontend engineering standard

> Encapsulate what should remain consistent. Expose what the consumer should be free to change.

The consumer is the code that assembles a screen, dialog or other interaction. Read it to see the choices it owns. Open the owner of an action to understand its rules.

Every abstraction should earn the extra click. Ask what the reader gains by opening another file.

Project requirements, file conventions and documented exceptions take precedence over these cross-framework defaults. The [composer decision log](../evals/sources/composer/log.md#decisions) records earlier verdicts. Both composer trees are works in progress.

## Verify the interaction

- Distinguish loading and failure from a successful load with no results. Show an empty state for collections that can be empty. Keep unknown values unknown so a failed load cannot become a zero total or a blank record the user can save.
- When several inputs determine what appears, isolate the decision in a pure function returning a named outcome. The state owner gathers inputs and actions. The view maps the outcome to content. Keep simple conditions inline.
- Guard every write in the action. Reject invalid or duplicate submissions, disable the controls while invalid or pending and allow retry after failure. Try a second entry point while the first request is pending.
- Change inputs before a request finishes. Cancel obsolete work or ignore late results and errors so they cannot replace current state. On teardown release listeners, timers, subscriptions and animation loops. Remount and check that each event fires once.
- Use native controls with accessible names and visible focus. Reach and operate them by keyboard. Label fields, name icon buttons by action and expose current state to assistive technology.

## Start with explicit behaviour

For one Save button, show the wiring where the page places it. The draft owns validation and persistence.

```tsx
const draft = useDocumentDraft(document)

return (
  <EditorLayout>
    <DraftFields fields={draft.fields} onChange={draft.update} />
    <EditorFooter>
      <Button disabled={!draft.canSave} onClick={draft.save}>Save</Button>
    </EditorFooter>
  </EditorLayout>
)
```

Moving Save to a toolbar is a layout change. Move the button. A keyboard shortcut in the same editor calls the same guarded action. Neither needs a provider.

Passing `canSave`, `onSave` and `showSave` through even one layout component gives the layout an API for saving. Bundling them into `config` keeps the dependency.

### Share a draft across independently placed parts

Keeping Save in both the toolbar and footer gives us a reason to share the wiring. Both controls need the same validation and pending state. Give each editor its own draft provider and let each part read the nearest draft.

```tsx
<DocumentDraftProvider document={document}>
  <PageToolbar>
    <Draft.Save>Save changes</Draft.Save>
  </PageToolbar>
  <Draft.Fields />
  <EditorFooter>
    <Draft.Save>Save</Draft.Save>
  </EditorFooter>
</DocumentDraftProvider>
```

The caller still chooses placement and copy. Open two editors side by side. Saving from either control in the first editor must leave the second editor’s values and pending state untouched.

Keep direct wiring while one component can connect its controls clearly. When independently placed parts coordinate, [scope the provider](#scope-state-to-the-interaction) to expose read-only state and named actions. Avoid reaching into children by ref or copying their state out through callbacks. Structural parts alone need no provider.

### Judge forwarding by responsibility

Ask whether the prop belongs in the component’s public API. A component can forward a prop unchanged and still own the responsibility it represents.

| Prop forwarded by `ThreadPanel` | Decision | Test it with a change |
|---|---|---|
| `onClose` | Keep it. The caller controls whether the panel is open. The panel can delegate the close button to its header. | Move Close to the footer. The caller still closes the panel the same way. |
| `currentUserId` used only to decide who can edit a message | Remove it from the panel. The owner of message editing can read the signed-in user and decide eligibility. | Allow moderators to edit. The panel should need no new role prop. |

Use path length to find code worth reading. No fixed number of intermediaries establishes a problem or calls for context. Check whether the caller can compose the consumer directly or an existing owner can supply the capability. Keep an explicit prop when it makes the dependency clearer.

## Give business rules a home

Reuse justifies sharing wiring. A business rule can deserve an owner on its first use.

When contracts require approval, let `ContractDraftProvider` supply the same draft interface as `DocumentDraftProvider`. Both can build on the same hook. The contract provider supplies its approval rule and save operation. Keep approval status and requests available to contract parts alone.

```tsx
<ContractDraftProvider contract={contract}>
  <Draft.Fields />
  <Contract.ApprovalStatus />
  <Contract.RequestApproval />
  <Draft.Save>Save contract</Draft.Save>
</ContractDraftProvider>
```

Every contract editor gets the rule without remembering to pass it. A new contract requirement has a clear home. Adding `requiresApproval` to the general editor would make it responsible for understanding contracts.

## Let each file explain its own decisions

> When I open the dialog, I want to understand the dialog. When I open the forwarding composer, I want to understand the composer.

```tsx
<ForwardMessageProvider message={message}>
  <ForwardMessageComposer />
  <MessagePreview message={message} />
  <DialogFooter>
    <CopyMessageLink />
    <SaveDraftButton />
    <ForwardButton />
  </DialogFooter>
</ForwardMessageProvider>
```

The dialog chooses which actions exist. [DialogFooter](#compose-dialog-regions-explicitly) handles layout. Replacing the group with `<ForwardMessageDialogActions />` costs a click just to discover what the dialog offers.

Keep a small composition inline while it reads clearly. Extract `ForwardMessageComposer` when recipient picking, formatting and input controls obscure the dialog. Readability alone can justify this component, even with one caller and no new state or behaviour. Adding a formatting option belongs in the composer. Removing Save Draft belongs in the dialog.

### Keep related changes easy to see

Keep a table’s headings and plain cells together so a reader can move a column in one place. Splitting them into `DocumentsTableHeader` and `DocumentsTableRow` makes that edit span files. Nesting, repeated markup and element counts can prompt a closer look. They cannot decide where to split.

When a title becomes editable, give the interaction a name. Focus, validation, Enter and Escape belong together in `EditableDocumentTitle`. The table still shows which value belongs under each heading.

```vue
<Table>
  <TableHeader>
    <TableRow>
      <TableHead>Document</TableHead>
      <TableHead>Author</TableHead>
    </TableRow>
  </TableHeader>
  <TableBody>
    <TableRow v-for="doc in documents" :key="doc.id">
      <TableCell><EditableDocumentTitle :document="doc" /></TableCell>
      <TableCell>{{ doc.author.name }}</TableCell>
    </TableRow>
  </TableBody>
</Table>
```

### Scope state to the interaction

Place the provider at the narrowest common ancestor of the parts that need it. The visual frame can be smaller than the interaction.

| Interaction | Provider scope | Implementation behind the shared composer interface |
|---|---|---|
| Write to a channel | Inside the channel composer when all readers live there | Adapt an existing channel store and its send operation. |
| Forward a message | Around the dialog, including the footer | Keep the selected recipient and optional note local to the dialog. Submit through the forwarding API. |

Both providers supply the state and actions that composer parts use. Each can choose its own state source and lifetime. The forwarding provider owns the recipient selection. The picker and submit action share it without adding recipients to the common composer interface. Similar provider wiring is fine. A shared `mode` switch would force the common parts to track each workflow.

The same idea applies within a message row. Bind the message once when several actions share it. Keep the actions visible.

```tsx
<MessageProvider message={message}>
  <p>{message.text}</p>
  <MessageActions>
    <ReplyButton />
    <OpenForwardDialogButton />
    <EditButton />
  </MessageActions>
</MessageProvider>
```

The owner can decide edit eligibility and expose an edit action for this message. The list can then drop the chain of `currentUserId` props. A single direct consumer can still take a prop.

## Separate behaviour from presentation

**Generic primitives favour flexible content.** Let the caller write the label, icon and their order.

```tsx
<Button onClick={save}>
  <SaveIcon />
  Save
</Button>
```

This counterexample makes the primitive responsible for each new arrangement.

```tsx
<Button label="Save" icon={SaveIcon} iconPosition="left" showIcon onClick={save} />
```

**Specific actions can own fixed presentation.** When every Forward action needs the same wording, icon and behaviour, `ForwardButton` can compose them internally using the flexible `Button`. Keep the choice to include it in the dialog.

### Compose dialog regions explicitly

Prefer compound parts over named slots even when every dialog follows the same layout. The parts can own the styling and spacing. The caller shows which regions exist and what goes in them.

In the [forwarding dialog](#let-each-file-explain-its-own-decisions), the reader can see which actions follow the preview. With Vue’s `<template #footer>` or a React `footer: ReactNode` prop, the caller supplies the actions but must open the frame to see their placement.

### Does the author need a component?

First decide whether the behaviour merits a component. Then decide who supplies its content.

| What the reader needs | Example | Why |
|---|---|---|
| An author name | `<h2>{author.name}</h2>` | Keep simple markup inline. A font size change belongs in styling. |
| A profile preview with a caller-chosen trigger | `<Message.Author>{author.name}</Message.Author>` | The part owns the interaction. A caller can show an avatar, a handle or “You”. |
| The same preview and canonical label everywhere | `<Message.Author />` | The part can own both when the label is part of the interaction’s contract. |

Reading context just to print a field the caller already has adds a lookup. A profile preview earns the indirection. When its trigger comes from the caller, check that the trigger and preview identify the same person.

## Judge the design by the next change

Before choosing an API, sketch its caller and predict where the next edit belongs. Try the same change against a proposed repair. Which other interfaces would have to change?

For example, add a shortcut hint to the [button](#separate-behaviour-from-presentation), then replace its icon while saving. Can the caller do both without extending the primitive?

Tests can verify [draft isolation](#share-a-draft-across-independently-placed-parts). A diff can show whether a layout gained a save prop. Use judgment to decide whether another file made a responsibility easier to find. Fewer files, props or lines alone prove little.
