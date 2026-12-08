import { useState, type ReactNode } from 'react';
import { NavigationContext } from './NavigationContext';
import { createNavigationStore } from './state/navigationStore';
import { useUnreadCounts } from './state/useUnreadCounts';

type Props = { initialChannelId: string | null; children: ReactNode };

/** Holds the workspace's navigation for everything under it. */
export function NavigationProvider({ initialChannelId, children }: Props) {
  const [store] = useState(() => createNavigationStore(initialChannelId));
  useUnreadCounts(store);
  return <NavigationContext value={store}>{children}</NavigationContext>;
}
