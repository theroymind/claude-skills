import { useEffect, useRef } from 'react';
import type { ComposerStore } from './composerStore';

type DraftSync = {
  /** Resolves to the saved text, or '' when there is none. */
  load: () => Promise<string>;
  save: (text: string) => Promise<void>;
};

const SAVE_DELAY = 800;

/** Loads the surface's saved draft into the composer, then saves the text as it changes. */
export function useDraftSync(store: ComposerStore, sync: DraftSync) {
  const latest = useRef(sync);
  useEffect(() => {
    latest.current = sync;
  });

  useEffect(() => {
    let isCurrent = true;
    let timer: ReturnType<typeof setTimeout> | undefined;
    let savedText: string | null = '';
    let hasChanged = false;

    latest.current.load().then(
      (text) => {
        // Anything typed or sent while the draft was loading wins over the saved one.
        if (!isCurrent || hasChanged) return;
        savedText = text;
        // Set directly: restoring a draft is not the user editing, so `onEdit` must not run.
        store.setState({ text });
      },
      () => isCurrent && store.getState().fail("Couldn't load your draft."),
    );

    function save() {
      timer = undefined;
      const { text } = store.getState();
      if (text === savedText) return;
      savedText = text;
      // A failed save is retried by the next change. The text is still in the input.
      latest.current.save(text).catch(() => (savedText = null));
    }

    const unsubscribe = store.subscribe((state, previous) => {
      if (state.text === previous.text) return;
      hasChanged = true;
      clearTimeout(timer);
      timer = setTimeout(save, SAVE_DELAY);
    });

    return () => {
      isCurrent = false;
      unsubscribe();
      if (timer === undefined) return;
      clearTimeout(timer);
      save();
    };
  }, [store]);
}
