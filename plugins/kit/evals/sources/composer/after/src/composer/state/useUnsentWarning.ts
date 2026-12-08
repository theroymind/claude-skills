import { useEffect } from 'react';
import { useStore } from 'zustand';
import type { ComposerStore } from './composerStore';
import { selectIsEmpty } from './selectors';

/** Asks before the page is closed while the composer holds unsent content. */
export function useUnsentWarning(store: ComposerStore) {
  const isEmpty = useStore(store, selectIsEmpty);

  useEffect(() => {
    if (isEmpty) return;
    function warn(event: BeforeUnloadEvent) {
      event.preventDefault();
    }
    window.addEventListener('beforeunload', warn);
    return () => window.removeEventListener('beforeunload', warn);
  }, [isEmpty]);
}
