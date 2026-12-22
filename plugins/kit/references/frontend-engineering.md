# Frontend engineering standard

> Encapsulate what should remain consistent. Expose what the consumer should be free to change.

The consumer is the code that assembles a screen, dialog or other interaction. Read it to see the choices it owns. Open the owner of an action to understand its rules.

Make those responsibilities apparent where they belong. Encapsulate detail that distracts from them. Before extracting a component, compare what the parent reveals before and after. What does the reader gain by opening the new component?

Project requirements, file conventions and documented exceptions take precedence over these cross-framework defaults.

## Verify the interaction

- Distinguish loading and failure from a successful load with no results. Show an empty state for collections that can be empty. Keep unknown values unknown so a failed load cannot become a zero total or a blank record the user can save. Keep loading and retry inside the region that needs the data, so controls that don’t depend on it, such as Close, stay available.
- Keep simple conditions inline. When several inputs make a display decision hard to follow, a pure function returning a named outcome lets you test it independently.
- Enforce eligibility in the action, including when a shortcut or bulk operation calls it. A disabled button protects one entry point.
- When submitting twice would be wrong, as with most saves, block a second submission while the first is pending, reflect that in the control and allow retry after failure. When the requirement is one request per click, two clicks while the first is pending must send two requests.
- Resolve the current item in one place in the workflow. Share the latest result across display, navigation and actions. When selection can change, switch from A to B, submit, then select C while saving. Check that both the request and the resulting update target B.
- When choices share a handler, test each distinct write through its control. Check the outgoing target and value against expectations written independently of the table that renders the choices. A test for one choice must fail if every control sends the first. Check which choices the surface shows, and their order, against the same independent expectations. Every request can be right while the lineup is wrong.
- Give each action the surface offers one test that fails when the action does nothing. Include the quiet ones, such as retry, dismiss and restore. Before a refactor, check the existing tests for this, because a rebuild can disconnect a control nobody covers.
- Handle rejections and unsuccessful responses through the project’s failure path. Beyond these checks, add status UI, counters, locks or response tracking only for a requirement, project convention or concrete failure they address.
- Change inputs before a request finishes. Cancel obsolete work or ignore late results and errors so they cannot replace current state. A save still finishes after the user moves on, but its follow-up belongs to the item it started on. It must not navigate, close or clear anything for the item now open. On teardown release listeners, timers, subscriptions and animation loops. Remount and check that each event fires once.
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

Moving Save to a toolbar is a layout change. Move the button. A second Save button in the same component takes the same two props. Neither needs a provider.

A keyboard shortcut calls the same guarded action. Bind it once per active interaction, in the action’s owner or in a small component that reads the shared action. A binding inside a button multiplies with the buttons. Add a second Save button and check that one keypress calls the action once. Removing one button can leave the shortcut active. Removing the action must release it. Derive any key hint and `aria-keyshortcuts` from the active binding so both disappear with it.

Passing `canSave`, `onSave` and `showSave` through even one layout component gives the layout an API for saving. Bundling them into `config` keeps the dependency.

### Share a draft across independently placed parts

Once the fields, toolbar controls and footer are separate parts that callers arrange, each part needs the same draft. Passing it to every part repeats the dependency. Give each editor its own draft provider and let each part read the nearest draft.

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

Keep direct wiring while one component can connect its controls clearly. When independently placed parts coordinate, [scope the provider](#scope-state-to-the-interaction) to expose read-only state and named actions. This provider creates the draft because nothing outside the editor needs it. Once a [batch or total](#coordinate-a-collection) needs the same instance, construct the draft in the caller and pass it in. Avoid reaching into children by ref or copying their state out through callbacks. Structural parts alone need no provider.

### Judge forwarding by responsibility

Ask whether the prop belongs in the component’s public API. A component can forward a prop unchanged and still own the responsibility it represents.

| Prop forwarded by `ThreadPanel` | Decision | Test it with a change |
|---|---|---|
| `onClose` | Keep it. The caller controls whether the panel is open. The panel can delegate the close button to its header. | Move Close to the footer. The caller still closes the panel the same way. |
| `currentUserId` used only to decide who can edit a message | Remove it from the panel. The owner of message editing can read the signed-in user and decide eligibility. | Allow moderators to edit. The panel should need no new role prop. |

The repair gives message editing an owner. Bind the message once when several actions share it and keep the actions visible.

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

The list can then drop the chain of `currentUserId` props. A single direct consumer can still take a prop.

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

The dialog chooses which actions exist and in what order. [DialogFooter](#compose-dialog-regions-explicitly) handles layout. Putting Forward first or removing Save Draft edits only the dialog. Replacing the group with `<ForwardMessageDialogActions />` costs a click just to discover what the dialog offers.

Place each action even when the actions are choices from one set, such as three priority levels. One specific button can share their wording, tone and save wiring. The set of valid values says what can be saved. The dialog says which of them this surface offers and in what order. Do this even when the surface always offers every choice.

```tsx
<DialogFooter>
  <PriorityButton priority="High" />
  <PriorityButton priority="Normal" />
  <PriorityButton priority="Low" />
</DialogFooter>
```

Compare a loop over the same three choices with the toggle wired inline.

```tsx
{priorities.map(({ priority, label, tone }) => (
  <Toggle
    key={priority}
    className={tone}
    pressed={current === priority}
    disabled={!canSave}
    onPressedChange={() => save(priority)}
  >
    {label}
  </Toggle>
))}
```

The reader has to run the loop and read five props to learn that the dialog offers three priorities. `PriorityButton` keeps that wiring in one place. Loop over records, whose number and content come from data.

Keep a small composition inline while it reads clearly. Extract `ForwardMessageComposer` when recipient picking, formatting and input controls obscure the dialog. Readability alone can justify this component, even with one caller and no new state or behaviour. Name the part for what it shows so the name leads to the edit. Adding a formatting option belongs in the composer. A generic `DialogBody` gives no such lead.

### Decide how far to split

Props and parts both fail at the extreme. A long prop list makes every layer carry data it never uses. A part for every tag, under a provider that takes nothing, hides where data comes from and adds a file to open for each line.

```tsx
function InvoiceEditor({ invoice }: InvoiceEditorProps) {
  const draft = useInvoiceDraft(invoice)

  return (
    <InvoiceDraft.Provider draft={draft}>
      <InvoiceDraft.BillingAddress />
      <InvoiceDraft.Lines />
      {draft.isTaxable && <TaxRatePicker />}
      <EditorFooter>
        <SaveDraftButton />
        <SendInvoiceButton />
      </EditorFooter>
    </InvoiceDraft.Provider>
  )
}
```

- **One working instance.** `draft` holds state and named actions. Listing its fields as props, bundling loose options or spreading it makes the reader reconstruct it. Passing it to each sibling part is repetition a provider removes.
- **An instance is built by its owner.** A hook or module holds the state, defines the actions and returns the instance. An object literal that a component assembles from another component's old props is the same prop list behind one name. Moving that literal into a helper function changes nothing. Each new field still means editing the type, the literal and the reader.
- **Hooks follow the same rule.** `useSendInvoice(draft, payments)` takes the instances it works with. A hook with nine arguments is a prop list too. Several arguments that always travel together usually have an owner that should return them.
- **Visible origin.** The provider takes a named instance, so the reader sees where the parts get their data. Reuse a provider that already covers the interaction before adding one for a subset.
- **One name for one job.** `InvoiceDraft.BillingAddress` groups street, city and postcode, because this caller never arranges them separately. Split it when a caller needs to.
- **Own actions stay listed.** Saving and sending belong to the editor, so their buttons show here. A frame such as `EditorFooter` takes them as children. A frame that builds its own buttons hides the lineup, and moving a button between two frames then means editing both.
- **One prop can name a choice.** `<PriorityButton priority="High" />` is clearer than a separate component per priority.
- **Conditions stay inline.** `{draft.isTaxable && <TaxRatePicker />}` shows when the control appears. A part that hides itself does not.
- **A part does work.** It owns behaviour, a rule or shared styling. Wrapping one tag, or reading context to print a value, earns nothing.
- **No loose values to print.** `<InvoiceHeading date={date} total={total} overdue={overdue} />` takes three values only to print them. Write that markup where it is read, or pass the one thing it describes, such as `invoice`. Gathering the three into a new object changes nothing.
- **An instance carries its action.** `<ResumeDraft draft={draft} />` can call `draft.open`. Passing `draft` and `onResume` separately makes the caller join them.

Start with direct wiring for one consumer. Add parts when controls sit in different places, when layouts differ or when a second consumer arrives.

### Write rows where they are listed

Write a row's contents inside its `map`, from small parts that do work. The reader sees what each row holds, in what order and what it opens.

```tsx
{invoices.map(invoice => (
  <InvoiceRowButton key={invoice.id} onClick={() => queue.open(invoice)}>
    <CustomerLogo customer={invoice.customer} />
    <span>{invoice.title}</span>
    <OverdueBadge invoice={invoice} />
  </InvoiceRowButton>
))}
```

`<InvoiceRow invoice={invoice} onOpen={queue.open} />` hides all of that behind one name. `InvoiceRowButton` earns its place through shared styling and keyboard movement. A row with its own state or editing can be a component, because that behaviour needs an owner.

When the page gets long, cut by region of the screen. An `UnpaidInvoices` region takes its heading, controls, empty message and rows with it.

### List a page's regions

A page with several independent regions reads best as a short list of them. Each region lives in its own file and works out what it shows.

```tsx
function Billing() {
  const { invoices, credits } = useBilling()

  return (
    <BillingLayout>
      <UnpaidInvoices />
      {credits.length > 0 && <OpenCredits />}
      {invoices.overdue.length > 0 && <OverdueInvoices />}
    </BillingLayout>
  )
}
```

- **Share one way.** When most regions need the same records, filters or actions, put one provider around the whole page. Passing the same prop to every region is a smell. A provider for some regions beside props for the others makes the reader check each one.
- **Share the source.** The provider holds the loaded records, the shared filters and their result, and the actions. A hook that prepares a value for each region moves the page's bulk out of sight.
- **Keep shared outcomes together.** Regions that start the same action may share one error and one Retry. Separate hooks would each hold their own.
- **Handle loading once.** One place shows loading and failure, so every region that needs the records can rely on them. That can be the provider, or the page when another region loads on its own and must stay visible.
- **Keep one data path.** The provider takes the route's inputs and calls the loading hook itself. The page and its regions take no props. A page that calls a hook and hands the result to its own provider makes the reader follow the data twice.
- **Consider state beside actions.** A context value grouped as `{ state, actions }` shows at each call site what is read and what acts, as in `actions.open(invoice)`. It helps most when the value has several of each. Splitting them into two contexts is a performance fix, so wait for a measured problem.
- **Show the wiring.** When you present the design, include the provider and the context in full. Without them the reader cannot tell where the data comes from.
- **Judge the whole folder.** A short page over one large hook or one large region has only moved the problem.

A dialog is different. Its actions are its own, so they stay visible in it. When regions don't share anything, each can take the one thing it shows.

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

- **Body and footer.** The recipient picker sits in the dialog body and Forward sits in the footer. The [forwarding provider](#let-each-file-explain-its-own-decisions) wraps both and keeps the recipient and optional note local to the dialog.
- **Inside and outside.** A status shown while the dialog is closed and the buttons inside it belong to one workflow. Put its provider above the dialog. A second instance inside the dialog could diverge. State that only the body reads stays in the body until another region needs it.
- **Two workflows.** Writing to a channel and forwarding a message can each have a provider that supplies the same composer parts. Each chooses its own state source and lifetime. Forwarding keeps its recipient out of the common composer interface. Similar provider wiring is fine. A shared `mode` switch would force the common parts to track each workflow.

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

### Translate app meaning at the edge

A shared component speaks the language of the interface. It knows `success` and `warning`. It does not know what an invoice is. The feature knows both, so the feature translates.

Before, the row picks classes, and moving that into the shared badge would teach it about invoices.

```tsx
{invoice.status === "paid" && <Badge className="bg-green/15 text-green">{invoice.status}</Badge>}
{invoice.status !== "paid" && <Badge variant="secondary">{invoice.status}</Badge>}
```

After, the badge owns the look and a function owns the mapping.

```tsx
// components/StatusBadge.tsx
const variants = { neutral: "…", success: "…", warning: "…" }

// invoices/invoiceVariant.ts
const variants: Record<InvoiceStatus, StatusVariant> = {
  paid: "success",
  overdue: "warning",
  draft: "neutral",
}
export const invoiceVariant = (status: InvoiceStatus) => variants[status]

// the row
<StatusBadge variant={invoiceVariant(invoice.status)}>{invoice.status}</StatusBadge>
```

- **Prefer the function to a wrapper.** An `InvoiceStatusBadge` that only translates adds a component to open. One that reads shared state or decides what to say does work and can stay.
- **Check the meaning.** Read how the app uses a status before mapping it. A "flag" that asks for a second look is a warning, not an error.
- **Name tokens the same way.** A shared part that says `success` but styles itself with `invoice-paid` still depends on the app.
- **Add variants that are used.** Repeated classes or a condition between class strings call for one. A single use can wait.

### Compose dialog regions explicitly

Prefer compound parts over named slots even when every dialog follows the same layout. The parts can own the styling and spacing. The caller shows which regions exist and what goes in them. Alignment between siblings belongs to the region or the caller. A margin inside an extracted button moves with the button.

In the [forwarding dialog](#let-each-file-explain-its-own-decisions), the reader can see which actions follow the preview. With Vue’s `<template #footer>` or a React `footer: ReactNode` prop, the caller supplies the actions but must open the frame to see their placement.

### Does the author need a component?

First decide whether the behaviour merits a component. Then decide who supplies its content.

Keep simple markup inline, as in `<h2>{author.name}</h2>`. Reading context just to print a field the caller already has adds a lookup. A part earns its place when it owns an interaction, such as a profile preview. The caller can supply the trigger, as in `<Message.Author>{author.name}</Message.Author>`, and show an avatar, a handle or “You”. The part can own the label too when the label is part of the interaction’s contract. When the trigger comes from the caller, check that the trigger and preview identify the same person.

## Suggest the better boundary

When you propose or review a design, look for these yourself. Don't wait for the reader to spot them.

- Does a shared part name something only this app has?
- Does a component only translate one value into another?
- Do the same classes, or the same choice between them, appear twice?
- Can the reader follow the data from the route to each region in one pass?

For each one you find, show the line, the better version and the reason in one sentence. Apply it when it stays inside the design being discussed. Offer it as a suggestion when it reaches other screens or changes a choice the user made. Say nothing when you find none.

## Judge the design by the next change

Try the [predicted edit](#sketch-the-caller) against the design, then against any proposed repair. Which other interfaces would have to change?

For example, add a shortcut hint to the [button](#separate-behaviour-from-presentation), then replace its icon while saving. Can the caller do both without extending the primitive?

Tests can verify [draft isolation](#share-a-draft-across-independently-placed-parts). A diff can show whether a layout gained a save prop. Use judgment to decide whether another file made a responsibility easier to find. Fewer files, props or lines alone prove little.
