import type { AriaAttributes, ReactNode } from 'react';

type Props = Pick<AriaAttributes, 'aria-label' | 'aria-labelledby'> & { onClose: () => void; children: ReactNode };

export function Dialog({ onClose, children, ...name }: Props) {
  return (
    <div className="dialog-backdrop" onMouseDown={onClose}>
      <div role="dialog" aria-modal="true" {...name} className="dialog" onMouseDown={(event) => event.stopPropagation()}>
        {children}
      </div>
    </div>
  );
}
