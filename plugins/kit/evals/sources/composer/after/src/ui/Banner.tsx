import type { ReactNode } from 'react';

type Props = { tone: 'danger' | 'warning' | 'info' | 'neutral'; children: ReactNode };

export function Banner({ tone, children }: Props) {
  return (
    <div role="status" className={`banner banner-${tone}`}>
      {children}
    </div>
  );
}
