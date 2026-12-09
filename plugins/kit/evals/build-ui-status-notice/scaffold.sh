set -e
mkdir -p src/ui src/planner/notice
cat > package.json <<'J'
{
  "name": "mealplan",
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
# mealplan

A household meal planner in React and TypeScript. Each week has a plan with one dinner per day, drafted by one person and shared with the household.

- `src/ui` holds shared primitives. `src/planner` holds the week planner page.
- The notice above the planner lives in `src/planner/notice/`; `PlanNotice.tsx` is its entry, rendered by `WeekPlannerPage`.
- `src/api.ts` is the only module that talks to the server.
- No dependencies can be installed; there is no test runner.
J
cat > src/api.ts <<'J'
export type Meal = { id: string; name: string };
export type PlanDay = { date: string; dinner: Meal | null };
export type WeekPlan = { weekStart: string; status: 'draft' | 'shared'; days: PlanDay[] };

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  const response = await fetch(`/api${path}`, { headers: { 'Content-Type': 'application/json' }, ...init });
  if (!response.ok) throw new Error(`${init?.method ?? 'GET'} ${path} failed: ${response.status}`);
  return response.json() as Promise<T>;
}

export function getWeekPlan(weekStart: string) {
  return request<WeekPlan>(`/plans/${weekStart}`);
}

export function fillWithSuggestions(weekStart: string) {
  return request<WeekPlan>(`/plans/${weekStart}/fill`, { method: 'POST' });
}

export function sharePlan(weekStart: string) {
  return request<WeekPlan>(`/plans/${weekStart}/share`, { method: 'POST' });
}
J
cat > src/ui/Button.tsx <<'J'
import type { ButtonHTMLAttributes } from 'react';

type Props = ButtonHTMLAttributes<HTMLButtonElement> & { variant?: 'primary' | 'secondary' };

export function Button({ variant = 'secondary', type = 'button', className = '', ...rest }: Props) {
  return <button type={type} className={`btn btn-${variant} ${className}`} {...rest} />;
}
J
cat > src/ui/Notice.tsx <<'J'
import type { ReactNode } from 'react';

type Props = { tone: 'info' | 'warning' | 'danger'; children: ReactNode };

export function Notice({ tone, children }: Props) {
  return (
    <div role="status" className={`notice notice-${tone}`}>
      {children}
    </div>
  );
}
J
cat > src/useOnline.ts <<'J'
import { useEffect, useState } from 'react';

export function useOnline() {
  const [isOnline, setIsOnline] = useState(() => navigator.onLine);

  useEffect(() => {
    const update = () => setIsOnline(navigator.onLine);
    update();
    window.addEventListener('online', update);
    window.addEventListener('offline', update);
    return () => {
      window.removeEventListener('online', update);
      window.removeEventListener('offline', update);
    };
  }, []);

  return isOnline;
}
J
cat > src/planner/useWeekPlan.ts <<'J'
import { useEffect, useState } from 'react';
import { getWeekPlan, type WeekPlan } from '../api';

export type WeekPlanState =
  | { status: 'loading' }
  | { status: 'failed'; error: string }
  | { status: 'loaded'; plan: WeekPlan };

export function useWeekPlan(weekStart: string) {
  const [state, setState] = useState<WeekPlanState>({ status: 'loading' });
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    let ignore = false;
    setState({ status: 'loading' });
    getWeekPlan(weekStart).then(
      (plan) => !ignore && setState({ status: 'loaded', plan }),
      (cause: unknown) => !ignore && setState({ status: 'failed', error: String(cause) }),
    );
    return () => {
      ignore = true;
    };
  }, [weekStart, attempt]);

  function reload() {
    setAttempt((current) => current + 1);
  }

  function replace(plan: WeekPlan) {
    setState({ status: 'loaded', plan });
  }

  return { state, reload, replace };
}
J
cat > src/planner/WeekGrid.tsx <<'J'
import type { WeekPlan } from '../api';

export function WeekGrid({ plan }: { plan: WeekPlan }) {
  return (
    <ol className="week-grid">
      {plan.days.map((day) => (
        <li key={day.date}>
          <time dateTime={day.date}>{day.date}</time>
          {day.dinner ? <span>{day.dinner.name}</span> : <span className="muted">Nothing planned</span>}
        </li>
      ))}
    </ol>
  );
}
J
cat > src/planner/notice/PlanNotice.tsx <<'J'
export function PlanNotice() {
  return null;
}
J
cat > src/planner/WeekPlannerPage.tsx <<'J'
import { PlanNotice } from './notice/PlanNotice';
import { useWeekPlan } from './useWeekPlan';
import { WeekGrid } from './WeekGrid';

export function WeekPlannerPage({ weekStart }: { weekStart: string }) {
  const { state } = useWeekPlan(weekStart);

  return (
    <main>
      <h1>This week</h1>
      <PlanNotice />
      {state.status === 'loaded' && <WeekGrid plan={state.plan} />}
    </main>
  );
}
J
git init -q && git add -A && git -c user.email=e@x -c user.name=eval commit -qm "base"
