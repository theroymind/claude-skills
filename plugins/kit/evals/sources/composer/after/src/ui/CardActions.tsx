import type { ReactNode } from 'react';

export function CardActions({ children }: { children: ReactNode }) {
  return <div className="card-actions">{children}</div>;
}
