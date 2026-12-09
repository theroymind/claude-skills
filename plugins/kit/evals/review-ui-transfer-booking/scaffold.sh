set -e
mkdir -p src/ui src/booking
cat > package.json <<'J'
{
  "name": "staywell",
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
# staywell

A guesthouse booking app in React and TypeScript. Staff see a list of upcoming bookings and open one to confirm or cancel it.

- `src/ui` holds shared primitives. `src/booking` holds the booking screens.
- `src/api.ts` is the only module that talks to the server.
J
cat > src/api.ts <<'J'
export type Booking = {
  id: string;
  guestName: string;
  roomName: string;
  checkIn: string;
  checkOut: string;
  totalCents: number;
  /** Free text from the guest, often empty. */
  note: string;
};

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  const response = await fetch(`/api${path}`, { headers: { 'Content-Type': 'application/json' }, ...init });
  if (!response.ok) throw new Error(`${init?.method ?? 'GET'} ${path} failed: ${response.status}`);
  return response.json() as Promise<T>;
}

export function confirmBooking(id: string) {
  return request<Booking>(`/bookings/${id}/confirm`, { method: 'POST' });
}

export function cancelBooking(id: string) {
  return request<Booking>(`/bookings/${id}/cancel`, { method: 'POST' });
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
cat > src/ui/formatDateRange.ts <<'J'
const day = new Intl.DateTimeFormat('en-GB', { day: 'numeric', month: 'short' });

export function formatDateRange(from: string, to: string) {
  return `${day.format(new Date(from))} to ${day.format(new Date(to))}`;
}
J
cat > src/booking/BookingList.tsx <<'J'
import type { Booking } from '../api';

type Props = { bookings: Booking[]; onOpen: (id: string) => void };

export function BookingList({ bookings, onOpen }: Props) {
  return (
    <ul className="booking-list">
      {bookings.map((booking) => (
        <li key={booking.id}>
          <button type="button" onClick={() => onOpen(booking.id)}>
            {booking.guestName}
          </button>
        </li>
      ))}
    </ul>
  );
}
J
cat > src/booking/BookingPage.tsx <<'J'
import type { Booking } from '../api';

type Props = { booking: Booking };

export function BookingPage({ booking }: Props) {
  return (
    <main className="booking-page">
      <h1>{booking.guestName}</h1>
    </main>
  );
}
J
git init -q && git add -A && git -c user.email=e@x -c user.name=eval commit -qm "base"

mkdir -p src/booking/summary
cat > src/booking/summary/BookingSummaryContext.tsx <<'J'
import { createContext, useContext } from 'react';
import type { Booking } from '../../api';

export const BookingSummaryContext = createContext<Booking | null>(null);

/** The booking the enclosing `BookingSummary` shows. */
export function useBookingSummary(): Booking {
  const booking = useContext(BookingSummaryContext);
  if (!booking) throw new Error('useBookingSummary must be used inside BookingSummary');
  return booking;
}
J
cat > src/booking/summary/Guest.tsx <<'J'
import { useBookingSummary } from './BookingSummaryContext';

export function Guest() {
  const booking = useBookingSummary();
  return <h3 className="booking-summary-guest">{booking.guestName}</h3>;
}
J
cat > src/booking/summary/Stay.tsx <<'J'
import { formatDateRange } from '../../ui/formatDateRange';
import { useBookingSummary } from './BookingSummaryContext';

export function Stay() {
  const booking = useBookingSummary();
  return (
    <p className="booking-summary-stay">
      {booking.roomName}, {formatDateRange(booking.checkIn, booking.checkOut)}
    </p>
  );
}
J
cat > src/booking/summary/Total.tsx <<'J'
import { formatMoney } from '../../ui/formatMoney';
import { useBookingSummary } from './BookingSummaryContext';

export function Total() {
  const booking = useBookingSummary();
  return <p className="booking-summary-total">{formatMoney(booking.totalCents)}</p>;
}
J
cat > src/booking/summary/Note.tsx <<'J'
import { useBookingSummary } from './BookingSummaryContext';

export function Note() {
  const booking = useBookingSummary();
  if (!booking.note) return null;
  return <p className="booking-summary-note">{booking.note}</p>;
}
J
cat > src/booking/summary/Actions.tsx <<'J'
import type { ReactNode } from 'react';

type Props = { children: ReactNode };

export function Actions({ children }: Props) {
  return <div className="booking-summary-actions">{children}</div>;
}
J
cat > src/booking/summary/BookingSummary.tsx <<'J'
import type { ReactNode } from 'react';
import type { Booking } from '../../api';
import { Actions } from './Actions';
import { BookingSummaryContext } from './BookingSummaryContext';
import { Guest } from './Guest';
import { Note } from './Note';
import { Stay } from './Stay';
import { Total } from './Total';

type Props = { booking: Booking; children: ReactNode };

function BookingSummaryRoot({ booking, children }: Props) {
  return (
    <BookingSummaryContext.Provider value={booking}>
      <section className="booking-summary">{children}</section>
    </BookingSummaryContext.Provider>
  );
}

export const BookingSummary = Object.assign(BookingSummaryRoot, { Guest, Stay, Total, Note, Actions });
J
cat > src/booking/BookingList.tsx <<'J'
import type { Booking } from '../api';
import { Button } from '../ui/Button';
import { BookingSummary } from './summary/BookingSummary';

type Props = { bookings: Booking[]; onOpen: (id: string) => void };

export function BookingList({ bookings, onOpen }: Props) {
  return (
    <ul className="booking-list">
      {bookings.map((booking) => (
        <li key={booking.id}>
          <BookingSummary booking={booking}>
            <BookingSummary.Guest />
            <BookingSummary.Stay />
            <BookingSummary.Actions>
              <Button onClick={() => onOpen(booking.id)}>Open</Button>
            </BookingSummary.Actions>
          </BookingSummary>
        </li>
      ))}
    </ul>
  );
}
J
cat > src/booking/BookingPage.tsx <<'J'
import { cancelBooking, confirmBooking, type Booking } from '../api';
import { Button } from '../ui/Button';
import { BookingSummary } from './summary/BookingSummary';

type Props = { booking: Booking; onChanged: (booking: Booking) => void };

export function BookingPage({ booking, onChanged }: Props) {
  return (
    <main className="booking-page">
      <BookingSummary booking={booking}>
        <BookingSummary.Guest />
        <BookingSummary.Stay />
        <BookingSummary.Total />
        <BookingSummary.Note />
        <BookingSummary.Actions>
          <Button variant="primary" onClick={() => confirmBooking(booking.id).then(onChanged)}>
            Confirm
          </Button>
          <Button onClick={() => cancelBooking(booking.id).then(onChanged)}>Cancel booking</Button>
        </BookingSummary.Actions>
      </BookingSummary>
    </main>
  );
}
J
