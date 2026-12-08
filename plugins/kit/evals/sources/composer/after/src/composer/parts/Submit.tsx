import type { ReactNode } from 'react';
import { Button } from '../../ui/Button';
import { useComposer } from '../ComposerContext';
import { selectCanSubmit } from '../state/selectors';

/** Submits with a worded button, such as Save or Forward. `Send` is the icon form. */
export function Submit({ size, children }: { size?: 'sm' | 'md'; children: ReactNode }) {
  const canSubmit = useComposer(selectCanSubmit);
  const submit = useComposer((state) => state.submit);
  return (
    <Button variant="primary" size={size} disabled={!canSubmit} onClick={() => void submit()}>
      {children}
    </Button>
  );
}
