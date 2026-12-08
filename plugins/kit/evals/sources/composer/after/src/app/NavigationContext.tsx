import { createContext, useContext } from 'react';
import { useStore } from 'zustand';
import type { NavigationState, NavigationStore } from './state/navigationStore';

export const NavigationContext = createContext<NavigationStore | null>(null);

/** Reads one value from the workspace's navigation. The caller re-renders only when that value changes. */
export function useNavigation<T>(selector: (state: NavigationState) => T): T {
  const store = useContext(NavigationContext);
  if (!store) throw new Error('useNavigation must be used inside NavigationProvider');
  return useStore(store, selector);
}
