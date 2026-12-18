# Frontend engineering standard

> Encapsulate what should remain consistent. Expose what the consumer should be free to change.

The consumer is the code that assembles a screen, dialog or other interaction. Read it to see the choices it owns. Open the owner of an action to understand its rules.

Every abstraction should earn the extra click. Ask what the reader gains by opening another file.

These are kit’s design preferences across frameworks. The TSX and Vue examples illustrate the decisions. The [composer decision log](../evals/sources/composer/log.md#decisions) records earlier verdicts. Both composer trees are works in progress.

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

Moving Save to a toolbar is a layout change. Move the button. A keyboard shortcut handled by the same editor can call `draft.save` directly too. The action checks eligibility and pending state so the shortcut respects the same rules as the button.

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

Use direct wiring while one component can clearly connect its own controls to the draft. Introduce a scoped provider when independently placed parts need to coordinate. Structural parts such as a card header and footer can compose without shared state.

Passing `canSave`, `onSave` and `showSave` through even one layout component gives the layout an API for saving. Bundling those props into `config` keeps the dependency. The caller can place the button directly, as above.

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
  <DialogActions>
    <CopyMessageLink />
    <SaveDraftButton />
    <ForwardButton />
  </DialogActions>
</ForwardMessageProvider>
```

The dialog chooses which actions exist. `DialogActions` handles layout and leaves those choices visible. Replacing the whole group with `<ForwardMessageDialogActions />` costs a click just to discover what the dialog offers.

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

```vue
<DialogContent>
  <DialogHeader>
    <DialogTitle>Forward message</DialogTitle>
  </DialogHeader>
  <ForwardMessageComposer />
  <MessagePreview :message="message" />
  <DialogFooter>
    <CopyMessageLink />
    <SaveDraftButton />
    <ForwardButton />
  </DialogFooter>
</DialogContent>
```

With `<template #footer>`, the caller supplies the actions and the frame decides where to render them. An explicit `<DialogFooter>` keeps placement visible too. A reader can see which actions follow the preview without opening the frame.

### Does the author need a component?

First decide whether the behaviour merits a component. Then decide who supplies its content.

| What the reader needs | Example | Why |
|---|---|---|
| An author name | `<h2>{author.name}</h2>` | Keep simple markup inline. A font size change belongs in styling. |
| A profile preview with a caller-chosen trigger | `<Message.Author>{author.name}</Message.Author>` | The part owns the interaction. A caller can show an avatar, a handle or “You”. |
| The same preview and canonical label everywhere | `<Message.Author />` | The part can own both when the label is part of the interaction’s contract. |

Reading context just to print a field the caller already has adds a lookup. A profile preview earns the indirection. When its trigger comes from the caller, check that the trigger and preview identify the same person.

## Judge the design by the next change

Predict where a change belongs. Make it, verify the behaviour, then inspect which other interfaces had to change.

| Follow-up | What to check |
|---|---|
| Add an icon, then a shortcut hint, then replace the icon while saving. | The caller can change the content without extending the button API. |
| Add a second Save control and open two editors. | Both controls in each editor target the same draft. Saving one draft leaves the other untouched. Invalid submissions stay blocked. |
| Change approval requirements for contracts. | The contract owner changes. Ordinary documents and shared draft parts keep working. |
| Remove Save Draft from the forwarding dialog. | The action list changes in the dialog. Formatting controls stay untouched. |
| Add a formatting option. | The change stays inside the composer or its toolbar. The dialog still reads the same. |

Tests can verify which draft was saved. A diff can show whether a layout component gained a save prop. Use judgment to decide whether the extra file made a responsibility easier to find. Fewer files, props or lines alone prove little.
