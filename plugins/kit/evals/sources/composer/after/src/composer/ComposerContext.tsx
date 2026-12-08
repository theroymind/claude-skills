import { createContext, useContext } from 'react';
import { useStore } from 'zustand';
import type { ComposerState, ComposerStore } from './state/composerStore';

/** Each surface's provider puts its own composer store here. Parts read it and never learn which surface they are on. */
export const ComposerContext = createContext<ComposerStore | null>(null);

/** Reads one value from the nearest composer. The caller re-renders only when that value changes. */
export function useComposer<T>(selector: (state: ComposerState) => T): T {
  const store = useContext(ComposerContext);
  if (!store) throw new Error('useComposer must be used inside a composer provider');
  return useStore(store, selector);
}
