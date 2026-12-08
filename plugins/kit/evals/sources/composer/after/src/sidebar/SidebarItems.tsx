import type { ReactNode } from 'react';

export function SidebarItems({ children }: { children: ReactNode }) {
  return <ul>{children}</ul>;
}
