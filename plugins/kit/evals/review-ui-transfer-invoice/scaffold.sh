set -e
mkdir -p src/ui src/invoice
cat > package.json <<'J'
{
  "name": "ledger",
  "private": true,
  "type": "module",
  "dependencies": { "react": "^19.0.0", "react-dom": "^19.0.0" },
  "devDependencies": { "@types/react": "^19.0.0", "@types/react-dom": "^19.0.0", "typescript": "^5.6.0" }
}
J
cat > tsconfig.json <<'J'
{
  "compilerOptions": {
    "target": "ES2022",
    "lib": ["ES2022", "DOM", "DOM.Iterable"],
    "module": "ESNext",
    "moduleResolution": "Bundler",
    "jsx": "react-jsx",
    "strict": true,
    "noEmit": true,
    "skipLibCheck": true
  },
  "include": ["src"]
}
J
cat > CLAUDE.md <<'J'
# ledger

An invoicing app in React and TypeScript. An invoice can be created, edited, or drafted as a quote, each on its own page.

- `src/ui` holds shared primitives. `src/invoice` holds the invoice pages.
- `src/api.ts` is the only module that talks to the server.
J
cat > src/api.ts <<'J'
export type Line = { id: string; description: string; quantity: number; unitPrice: number };
export type InvoiceDraft = { customerId: string; dueDate: string | null; discountPercent: number; lines: Line[] };
export type Invoice = InvoiceDraft & { id: string; number: string };
export type CompanySettings = { name: string; accentColour: string };

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  const response = await fetch(`/api${path}`, { headers: { 'Content-Type': 'application/json' }, ...init });
  if (!response.ok) throw new Error(`${init?.method ?? 'GET'} ${path} failed: ${response.status}`);
  return response.json() as Promise<T>;
}

export function createInvoice(draft: InvoiceDraft) {
  return request<Invoice>('/invoices', { method: 'POST', body: JSON.stringify(draft) });
}

export function updateInvoice(id: string, draft: InvoiceDraft) {
  return request<Invoice>(`/invoices/${id}`, { method: 'PUT', body: JSON.stringify(draft) });
}

export function getCompanySettings() {
  return request<CompanySettings>('/company');
}
J
cat > src/ui/Button.tsx <<'J'
import type { ButtonHTMLAttributes } from 'react';

type Props = ButtonHTMLAttributes<HTMLButtonElement> & { variant?: 'primary' | 'secondary' };

export function Button({ variant = 'secondary', type = 'button', className = '', ...rest }: Props) {
  return <button type={type} className={`btn btn-${variant} ${className}`} {...rest} />;
}
J
cat > src/ui/PageHeader.tsx <<'J'
import type { ReactNode } from 'react';

export function PageHeader({ children }: { children: ReactNode }) {
  return <header className="page-header">{children}</header>;
}
J
git init -q && git add -A && git -c user.email=e@x -c user.name=eval commit -qm "base"

cat >> src/api.ts <<'J'

export function createQuote(draft: InvoiceDraft) {
  return request<Invoice>('/quotes', { method: 'POST', body: JSON.stringify(draft) });
}
J
cat > src/ui/Panel.tsx <<'J'
import { useEffect, useState, type ReactNode } from 'react';
import { getCompanySettings } from '../api';

type Props = { title: string; description?: string; footer?: ReactNode; children: ReactNode };

export function Panel({ title, description, footer, children }: Props) {
  const [accent, setAccent] = useState<string | undefined>();

  useEffect(() => {
    let isCurrent = true;
    getCompanySettings().then(
      (settings) => isCurrent && setAccent(settings.accentColour),
      () => undefined,
    );
    return () => {
      isCurrent = false;
    };
  }, []);

  return (
    <section className="panel" style={{ borderColor: accent }}>
      <h2 className="panel-title">{title}</h2>
      {description && <p className="panel-description">{description}</p>}
      {children}
      {footer && <div className="panel-footer">{footer}</div>}
    </section>
  );
}
J
cat > src/invoice/InvoiceForm.tsx <<'J'
import { forwardRef, useEffect, useImperativeHandle, useState, type ReactNode } from 'react';
import { createInvoice, createQuote, updateInvoice, type Invoice, type InvoiceDraft, type Line } from '../api';
import { Button } from '../ui/Button';
import { Panel } from '../ui/Panel';

export type InvoiceFormHandle = { save: () => void };

type Props = {
  mode: 'create' | 'edit' | 'quote';
  invoiceId?: string;
  initial?: InvoiceDraft;
  lockCustomer?: boolean;
  hideDueDate?: boolean;
  showDiscount?: boolean;
  renderFooter?: (total: number) => ReactNode;
  onSaved: (invoice: Invoice) => void;
  onDirtyChange?: (isDirty: boolean) => void;
};

const EMPTY: InvoiceDraft = { customerId: '', dueDate: null, discountPercent: 0, lines: [] };

export const InvoiceForm = forwardRef<InvoiceFormHandle, Props>(function InvoiceForm(
  { mode, invoiceId, initial = EMPTY, lockCustomer, hideDueDate, showDiscount, renderFooter, onSaved, onDirtyChange },
  ref,
) {
  const [draft, setDraft] = useState(initial);
  const [isDirty, setIsDirty] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const subtotal = draft.lines.reduce((sum, line) => sum + line.quantity * line.unitPrice, 0);
  const total = subtotal * (1 - draft.discountPercent / 100);

  useEffect(() => {
    onDirtyChange?.(isDirty);
  }, [isDirty, onDirtyChange]);

  function change(patch: Partial<InvoiceDraft>) {
    setDraft((current) => ({ ...current, ...patch }));
    setIsDirty(true);
  }

  function changeLine(id: string, patch: Partial<Line>) {
    change({ lines: draft.lines.map((line) => (line.id === id ? { ...line, ...patch } : line)) });
  }

  async function save() {
    setIsSaving(true);
    setError(null);
    try {
      let saved: Invoice;
      if (mode === 'edit') {
        saved = await updateInvoice(invoiceId!, draft);
      } else if (mode === 'quote') {
        saved = await createQuote({ ...draft, dueDate: null });
      } else {
        saved = await createInvoice(draft);
      }
      setIsDirty(false);
      onSaved(saved);
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : 'Could not save.');
    } finally {
      setIsSaving(false);
    }
  }

  useImperativeHandle(ref, () => ({ save }));

  return (
    <Panel
      title={mode === 'edit' ? 'Edit invoice' : mode === 'quote' ? 'New quote' : 'New invoice'}
      description={mode === 'quote' ? 'A quote has no due date until it is accepted.' : undefined}
      footer={renderFooter?.(total)}
    >
      <label>
        Customer
        <input
          value={draft.customerId}
          disabled={lockCustomer || isSaving}
          onChange={(event) => change({ customerId: event.target.value })}
        />
      </label>
      {!hideDueDate && (
        <label>
          Due date
          <input
            type="date"
            value={draft.dueDate ?? ''}
            disabled={isSaving}
            onChange={(event) => change({ dueDate: event.target.value || null })}
          />
        </label>
      )}
      {showDiscount && (
        <label>
          Discount %
          <input
            type="number"
            value={draft.discountPercent}
            disabled={isSaving}
            onChange={(event) => change({ discountPercent: Number(event.target.value) })}
          />
        </label>
      )}
      <ul className="invoice-lines">
        {draft.lines.map((line) => (
          <li key={line.id}>
            <input
              aria-label="Description"
              value={line.description}
              onChange={(event) => changeLine(line.id, { description: event.target.value })}
            />
            <input
              aria-label="Quantity"
              type="number"
              value={line.quantity}
              onChange={(event) => changeLine(line.id, { quantity: Number(event.target.value) })}
            />
            <input
              aria-label="Unit price"
              type="number"
              value={line.unitPrice}
              onChange={(event) => changeLine(line.id, { unitPrice: Number(event.target.value) })}
            />
          </li>
        ))}
      </ul>
      <Button
        onClick={() =>
          change({ lines: [...draft.lines, { id: crypto.randomUUID(), description: '', quantity: 1, unitPrice: 0 }] })
        }
      >
        Add line
      </Button>
      {error && <p role="alert">{error}</p>}
    </Panel>
  );
});
J
cat > src/invoice/NewInvoicePage.tsx <<'J'
import { useRef, useState } from 'react';
import type { Invoice } from '../api';
import { Button } from '../ui/Button';
import { PageHeader } from '../ui/PageHeader';
import { InvoiceForm, type InvoiceFormHandle } from './InvoiceForm';

type Props = { onSaved: (invoice: Invoice) => void };

export function NewInvoicePage({ onSaved }: Props) {
  const formRef = useRef<InvoiceFormHandle>(null);
  const [isDirty, setIsDirty] = useState(false);

  return (
    <>
      <PageHeader>
        <h1>Invoices</h1>
        <Button variant="primary" disabled={!isDirty} onClick={() => formRef.current?.save()}>
          Save invoice
        </Button>
      </PageHeader>
      <InvoiceForm
        ref={formRef}
        mode="create"
        showDiscount
        renderFooter={(total) => <strong>Total {total.toFixed(2)}</strong>}
        onSaved={onSaved}
        onDirtyChange={setIsDirty}
      />
    </>
  );
}
J
cat > src/invoice/EditInvoicePage.tsx <<'J'
import { useRef, useState } from 'react';
import type { Invoice } from '../api';
import { Button } from '../ui/Button';
import { PageHeader } from '../ui/PageHeader';
import { InvoiceForm, type InvoiceFormHandle } from './InvoiceForm';

type Props = { invoice: Invoice; onSaved: (invoice: Invoice) => void };

export function EditInvoicePage({ invoice, onSaved }: Props) {
  const formRef = useRef<InvoiceFormHandle>(null);
  const [isDirty, setIsDirty] = useState(false);

  return (
    <>
      <PageHeader>
        <h1>Invoice {invoice.number}</h1>
        <Button variant="primary" disabled={!isDirty} onClick={() => formRef.current?.save()}>
          Save changes
        </Button>
      </PageHeader>
      <InvoiceForm
        ref={formRef}
        mode="edit"
        invoiceId={invoice.id}
        initial={invoice}
        lockCustomer
        showDiscount
        renderFooter={(total) => <strong>Total {total.toFixed(2)}</strong>}
        onSaved={onSaved}
        onDirtyChange={setIsDirty}
      />
    </>
  );
}
J
cat > src/invoice/QuotePage.tsx <<'J'
import { useRef, useState } from 'react';
import type { Invoice } from '../api';
import { Button } from '../ui/Button';
import { PageHeader } from '../ui/PageHeader';
import { InvoiceForm, type InvoiceFormHandle } from './InvoiceForm';

type Props = { onSaved: (quote: Invoice) => void };

export function QuotePage({ onSaved }: Props) {
  const formRef = useRef<InvoiceFormHandle>(null);
  const [isDirty, setIsDirty] = useState(false);

  return (
    <>
      <PageHeader>
        <h1>Quotes</h1>
        <Button variant="primary" disabled={!isDirty} onClick={() => formRef.current?.save()}>
          Save quote
        </Button>
      </PageHeader>
      <InvoiceForm
        ref={formRef}
        mode="quote"
        hideDueDate
        renderFooter={(total) => <em>Estimated total {total.toFixed(2)}</em>}
        onSaved={onSaved}
        onDirtyChange={setIsDirty}
      />
    </>
  );
}
J
