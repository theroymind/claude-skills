import type { ReactNode } from 'react';

export function Actions({ children }: { children: ReactNode }) {
  return <div className="composer-actions">{children}</div>;
}
