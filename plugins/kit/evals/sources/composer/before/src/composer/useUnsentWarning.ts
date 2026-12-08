import { useEffect } from 'react';

export function useUnsentWarning(hasUnsent: boolean) {
  useEffect(() => {
    if (!hasUnsent) return;
    function warn(event: BeforeUnloadEvent) {
      event.preventDefault();
    }
    window.addEventListener('beforeunload', warn);
    return () => window.removeEventListener('beforeunload', warn);
  }, [hasUnsent]);
}
