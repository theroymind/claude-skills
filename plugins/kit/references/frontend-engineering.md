# Frontend engineering standard

> Encapsulate what should remain consistent. Expose what the consumer should be free to change.

The consumer is the code that assembles a screen, dialog or other interaction. Read it to see the choices it owns. Open the owner of an action to understand its rules.

Make those responsibilities apparent where they belong. Encapsulate detail that distracts from them. Before extracting a component, compare what the parent reveals before and after. What does the reader gain by opening the new component?

Project requirements, file conventions and documented exceptions take precedence over these cross-framework defaults. The [composer decision log](../evals/sources/composer/log.md#decisions) records earlier verdicts. Both composer trees are works in progress.

## Verify the interaction

- Distinguish loading and failure from a successful load with no results. Show an empty state for collections that can be empty. Keep unknown values unknown so a failed load cannot become a zero total or a blank record the user can save.
- Keep simple conditions inline. When several inputs make a display decision hard to follow, a pure function returning a named outcome lets you test it independently.
- Enforce eligibility in the action, including when a shortcut or bulk operation calls it. For a single submission, block duplicates while pending, reflect that in the controls and allow retry after failure. For one request per click, two clicks while the first is pending must send two requests.
- Resolve the current item in one place in the workflow. Share the latest result across display, navigation and actions. When selection can change, switch from A to B, submit, then select C while saving. Check that both the request and the resulting update target B.
- When choices share a handler, test each distinct write through its control. Check the outgoing target and value independently of the table that renders the choices. A test for Reject must fail if every button sends Approve.
- Handle rejections and unsuccessful responses through the project’s failure path. Add status UI, counters, locks or response tracking only for a requirement, project convention or concrete failure they address.
- Change inputs before a request finishes. Cancel obsolete work or ignore late results and errors so they cannot replace current state. On teardown release listeners, timers, subscriptions and animation loops. Remount and check that each event fires once.
- Use native controls with accessible names and visible focus. Reach and operate them by keyboard. Label fields, name icon buttons by action and expose current state to assistive technology.

## Sketch the caller

Ask these questions together. One edit can change several answers.

- **What does the caller own?** A [dialog](#let-each-file-explain-its-own-decisions) shows its actions. A workspace shows which editors it opens, their order and what it coordinates. Expanding every editor toolbar would bury the lineup. A single `WorkspaceEditors` wrapper would hide it.
- **What must agree?** Keep state, derived values and named actions together. Let preview and submission use one calculation. Return quantities a second surface can sum directly. Format labels in the view and keep presentation state there. A short calculation can stay inline until sharing or independent testing helps.
- **What varies?** If one editor moves Save, two short layouts can be clear. Keep siblings at a similar level of detail, such as `ContractEditor` beside `DocumentEditor`. Consider [parts](#compose-dialog-regions-explicitly) as soon as callers need to arrange controls. A placement flag makes the shared editor track every layout.
- **Who needs the same instance?** A caller can construct a draft near its presentation and pass `<ContractEditor draft={contractDraft} />`. A named dependency shows what works together. Spreading its fields or passing a bag of setup options makes the reader reconstruct it. Decide [how parts access the draft](#share-a-draft-across-independently-placed-parts) separately from layout.

Predict [where the next edit belongs](#judge-the-design-by-the-next-change). A hook or composable can give behaviour a name. Simple state can stay local.

### Coordinate a collection

When Save All and a total arrive, give them one source of membership. For example, build a collection of working drafts and give it to both operations.

```tsx
const drafts = {
  contract: useContractDraft(contract),
  notes: useDocumentDraft(notes),
}
const batch = useBatch(drafts)

return (
  <Workspace>
    <SaveAll batch={batch} />
    <ContractEditor draft={drafts.contract} />
    <DocumentEditor draft={drafts.notes} />
    <Totals batch={batch} />
  </Workspace>
)
```

Adding a draft should include it in both operations without updating a second list. Placement stays explicit. A short loop suits uniform rows. Check that the new member appears once, counts once and saves once. Decide whether hidden drafts participate independently of mounting. Registering children on mount silently makes visibility decide membership.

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

Bind the shortcut once per active interaction. Add a second Save button and check that one keypress calls the action once. Removing one button can leave the editor's shortcut active. Removing the action must release the shortcut. Derive any key hint and `aria-keyshortcuts` from the active binding so both disappear with it.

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

Specialize what varies. Share a rule across the workflows that use it. Name a particular setup when construction gets hard to scan, behaviour differs or callers must build it consistently. Other setups can stay direct. A helper that merely hides the lineup adds a lookup.

For example, `useContractDraft` can build on ordinary draft behaviour and enforce approval in its save action. Both Save and [Save All](#coordinate-a-collection) must honour it, even outside the provider. Specify whether a blocked member stops the batch or is skipped.

Inside `ContractEditor`, a provider can distribute the incoming draft to parts. Creating a second draft here would disconnect them from the batch. Keep approval specific to contracts.

```tsx
<ContractDraftProvider draft={draft}>
  <Draft.Fields />
  <Contract.ApprovalStatus />
  <Contract.RequestApproval />
  <Draft.Save>Save contract</Draft.Save>
</ContractDraftProvider>
```

One approval control can take the draft directly. Split status and request when they move independently. Name parts for the capability’s owner. If several workflows share approval, its parts can belong to that interaction. Adding `requiresApproval` to the general editor would make it responsible for understanding contracts.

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

### Compare two cuts of a video

Where would you add a zoom preset? Which parts advance together? What moves with Report if you put it first?

```tsx
<ReviewProvider review={review}>
  <ReviewSummary />
  {open && (
    <Dialog>
      <ComparisonProvider>
        <ReportFrameShortcut />
        <CutComparison />
        <ReviewHistory />
        <DialogFooter>
          <DecisionButton decision="approve" />
          <DecisionButton decision="revise" />
          <DecisionButton decision="reject" />
          <Spacer />
          <ReportFrameButton />
          <CloseButton />
        </DialogFooter>
      </ComparisonProvider>
    </Dialog>
  )}
</ReviewProvider>
```

Open `CutComparison`. Its loaded view reads the selected frame from the comparison provider.

```tsx
<>
  <ZoomControls />
  <Video cut={earlier} frame={frame} />
  <Video cut={current} frame={frame} />
  <PlaybackControls />
</>
```

| Edit | Where it belongs | When another shape works |
|---|---|---|
| Add a zoom preset | Follow `CutComparison` to `ZoomControls`. A generic `Preview` gives little clue which cuts it shows. | Show both cuts inline when the dialog stays easy to scan. |
| Move Reject first or omit it here | The dialog chooses which valid decisions appear and in what order. `DecisionButton` shares wording, tone and save wiring. | Loop over a local table when this surface always offers every entry in that order. |
| Show the saved decision with the dialog closed | The summary and buttons share one review workflow. A second instance inside the footer could diverge. | Keep the workflow in the dialog when it has no other readers and ends on close. |
| Move Report first | Move only the button. The spacer belongs to the footer. | A layout primitive can own recurring alignment. |
| Add a second Report button | The comparison provider reaches the footer. Both buttons and the shortcut use its action on the selected frame. | Keep playback local when only the player needs the frame. Bind the shortcut directly in its owner when their lifetimes match. |
| Retry a failed video load | Keep loading and retry inside `CutComparison` so history and Close stay available. | Gate a whole region when every part depends on the same data. |

Check the visible choices separately from the table of valid decisions. [Submit each choice](#verify-the-interaction) against an independent expectation. One failed request and retry can cover shared failure handling.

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
