set -e
mkdir -p src/ui src/tracking
cat > package.json <<'J'
{
  "name": "parcelpost",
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
# parcelpost

A parcel tracking site in React and TypeScript. A customer opens a tracking link and sees where the parcel is and what they can do about it.

- `src/ui` holds shared primitives. `src/tracking` holds the tracking page.
- `src/api.ts` is the only module that talks to the server.
J
cat > src/api.ts <<'J'
export type ShipmentState = 'label_created' | 'in_transit' | 'out_for_delivery' | 'delivered' | 'returned';
export type Shipment = {
  id: string;
  state: ShipmentState;
  /** ISO date the carrier expects to deliver, or null before the first scan. */
  expectedOn: string | null;
  /** Set when customs is holding the parcel until a fee is paid. */
  customsFeeCents: number | null;
  /** Failed delivery attempts so far. After three the parcel goes back. */
  failedAttempts: number;
  /** Where a delivered parcel was left. */
  leftAt: string | null;
};

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  const response = await fetch(`/api${path}`, { headers: { 'Content-Type': 'application/json' }, ...init });
  if (!response.ok) throw new Error(`${init?.method ?? 'GET'} ${path} failed: ${response.status}`);
  return response.json() as Promise<T>;
}

export function getShipment(id: string) {
  return request<Shipment>(`/shipments/${id}`);
}

export function payCustomsFee(id: string) {
  return request<Shipment>(`/shipments/${id}/customs-fee`, { method: 'POST' });
}

export function rescheduleDelivery(id: string, date: string) {
  return request<Shipment>(`/shipments/${id}/reschedule`, { method: 'POST', body: JSON.stringify({ date }) });
}
J
cat > src/ui/Button.tsx <<'J'
import type { ButtonHTMLAttributes } from 'react';

type Props = ButtonHTMLAttributes<HTMLButtonElement> & { variant?: 'primary' | 'secondary' };

export function Button({ variant = 'secondary', type = 'button', className = '', ...rest }: Props) {
  return <button type={type} className={`btn btn-${variant} ${className}`} {...rest} />;
}
J
cat > src/ui/formatMoney.ts <<'J'
export function formatMoney(cents: number) {
  return new Intl.NumberFormat('en-GB', { style: 'currency', currency: 'GBP' }).format(cents / 100);
}
J
cat > src/tracking/TrackingPage.tsx <<'J'
type Props = { shipmentId: string };

export function TrackingPage({ shipmentId }: Props) {
  return (
    <main className="tracking-page">
      <h1>Tracking {shipmentId}</h1>
    </main>
  );
}
J
git init -q && git add -A && git -c user.email=e@x -c user.name=eval commit -qm "base"

cat > src/tracking/ShipmentNotice.tsx <<'J'
import { useEffect, useState } from 'react';
import { getShipment, payCustomsFee, rescheduleDelivery, type Shipment } from '../api';
import { Button } from '../ui/Button';
import { formatMoney } from '../ui/formatMoney';

type Props = { shipmentId: string };

/** The notice at the top of the tracking page: the one thing the customer most needs to know. */
export function ShipmentNotice({ shipmentId }: Props) {
  const [shipment, setShipment] = useState<Shipment | null>(null);
  const [daysLate, setDaysLate] = useState(0);
  const [isDismissed, setIsDismissed] = useState(false);
  const [rescheduleDate, setRescheduleDate] = useState('');

  useEffect(() => {
    let isCurrent = true;
    getShipment(shipmentId)
      .then((loaded) => {
        if (isCurrent) setShipment(loaded);
      })
      .catch((error) => console.error(error));
    return () => {
      isCurrent = false;
    };
  }, [shipmentId]);

  useEffect(() => {
    if (!shipment?.expectedOn) return;
    const msLate = Date.now() - new Date(shipment.expectedOn).getTime();
    setDaysLate(Math.max(0, Math.floor(msLate / 86_400_000)));
  }, [shipment]);

  if (isDismissed) return null;

  return shipment?.customsFeeCents ? (
    <div style={{ padding: 12, borderRadius: 6, background: '#fff4e5', color: '#663c00' }}>
      <strong>Held at customs</strong>
      <p>Pay {formatMoney(shipment.customsFeeCents)} to release your parcel.</p>
      <Button variant="primary" onClick={() => payCustomsFee(shipment.id).then(setShipment)}>
        Pay fee
      </Button>
    </div>
  ) : shipment?.state === 'returned' || (shipment?.failedAttempts ?? 0) >= 3 ? (
    <div style={{ padding: 12, borderRadius: 6, background: '#fdecea', color: '#611a15' }}>
      <strong>Returned to sender</strong>
      <p>We could not deliver your parcel and have sent it back.</p>
    </div>
  ) : (shipment?.failedAttempts ?? 0) > 0 ? (
    <div style={{ padding: 12, borderRadius: 6, background: '#fff4e5', color: '#663c00' }}>
      <strong>We missed you</strong>
      <p>Pick a day for us to try again.</p>
      <input type="date" value={rescheduleDate} onChange={(event) => setRescheduleDate(event.target.value)} />
      <Button
        variant="primary"
        disabled={!rescheduleDate}
        onClick={() => rescheduleDelivery(shipment!.id, rescheduleDate).then(setShipment)}
      >
        Reschedule
      </Button>
    </div>
  ) : daysLate > 0 && shipment?.state !== 'delivered' ? (
    <div style={{ padding: 12, borderRadius: 6, background: '#fff4e5', color: '#663c00' }}>
      <strong>Running late</strong>
      <p>
        Your parcel is {daysLate} {daysLate === 1 ? 'day' : 'days'} behind schedule.
      </p>
      <Button onClick={() => setIsDismissed(true)}>Dismiss</Button>
    </div>
  ) : shipment?.state === 'out_for_delivery' ? (
    <div style={{ padding: 12, borderRadius: 6, background: '#e8f4fd', color: '#0d3c61' }}>
      <strong>Out for delivery</strong>
      <p>Your parcel arrives today.</p>
    </div>
  ) : shipment?.state !== 'in_transit' && shipment?.state !== 'label_created' ? (
    <div style={{ padding: 12, borderRadius: 6, background: '#edf7ed', color: '#1e4620' }}>
      <strong>Delivered</strong>
      <p>{shipment?.leftAt ? `Left ${shipment.leftAt}.` : 'Your parcel has arrived.'}</p>
      <Button onClick={() => setIsDismissed(true)}>Dismiss</Button>
    </div>
  ) : null;
}
J
cat > src/tracking/TrackingPage.tsx <<'J'
import { ShipmentNotice } from './ShipmentNotice';

type Props = { shipmentId: string };

export function TrackingPage({ shipmentId }: Props) {
  return (
    <main className="tracking-page">
      <h1>Tracking {shipmentId}</h1>
      <ShipmentNotice shipmentId={shipmentId} />
    </main>
  );
}
J
