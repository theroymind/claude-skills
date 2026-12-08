import type { ReactNode } from 'react';

/** One group in the sidebar: a `SidebarHeading`, then a `SidebarItems` list. */
export function SidebarSection({ children }: { children: ReactNode }) {
  return <section className="channel-list">{children}</section>;
}
