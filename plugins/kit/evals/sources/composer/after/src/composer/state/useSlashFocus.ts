import { useEffect } from 'react';
import { useComposer } from '../ComposerContext';

/** "/" jumps to the composer from anywhere on the page. */
export function useSlashFocus() {
  const focus = useComposer((state) => state.focus);

  useEffect(() => {
    function focusOnSlash(event: KeyboardEvent) {
      if (event.key !== '/' || document.activeElement !== document.body) return;
      event.preventDefault();
      focus();
    }
    window.addEventListener('keydown', focusOnSlash);
    return () => window.removeEventListener('keydown', focusOnSlash);
  }, [focus]);
}
