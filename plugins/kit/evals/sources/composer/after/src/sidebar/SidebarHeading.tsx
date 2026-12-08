import type { ReactNode } from 'react';

export function SidebarHeading({ children }: { children: ReactNode }) {
  return <h3 className="channel-list-title">{children}</h3>;
}
