import type { ReactNode } from 'react';

export function Dialog({ title, onClose, children }: { title: string; onClose: () => void; children: ReactNode }) {
  return (
    <div className="dialog-backdrop" onMouseDown={onClose}>
      <div role="dialog" aria-modal="true" aria-label={title} className="dialog" onMouseDown={(event) => event.stopPropagation()}>
        {children}
      </div>
    </div>
  );
}
