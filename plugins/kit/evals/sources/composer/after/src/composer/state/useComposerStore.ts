import { useEffect, useRef, useState } from 'react';
import { createComposerStore, type ComposerOptions, type ComposerStore } from './composerStore';

/** Creates one composer store for the life of the provider that calls it. */
export function useComposerStore(options: ComposerOptions): ComposerStore {
  const latest = useRef(options);
  useEffect(() => {
    latest.current = options;
  });
  const [store] = useState(() => createComposerStore(() => latest.current));
  return store;
}
