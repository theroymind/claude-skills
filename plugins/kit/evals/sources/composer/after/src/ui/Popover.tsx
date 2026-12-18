import { useEffect, useRef, type ReactNode, type RefObject } from 'react';

type Props = {
  'aria-label': string;
  triggerRef: RefObject<HTMLButtonElement | null>;
  isOpen: boolean;
  onClose: () => void;
  placement?: 'top-start' | 'top-end';
  children: ReactNode;
};

export function Popover({ triggerRef, isOpen, onClose, placement = 'top-start', children, ...name }: Props) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!isOpen) return;
    const trigger = triggerRef.current;
    const panel = ref.current;

    function closeOnEscape(event: KeyboardEvent) {
      if (event.key !== 'Escape' || event.defaultPrevented) return;
      event.preventDefault();
      onClose();
      trigger?.focus();
    }

    function closeOnOutsidePress(event: MouseEvent) {
      if (!panel?.contains(event.target as Node)) onClose();
    }

    trigger?.addEventListener('keydown', closeOnEscape);
    panel?.addEventListener('keydown', closeOnEscape);
    document.addEventListener('mousedown', closeOnOutsidePress);
    return () => {
      trigger?.removeEventListener('keydown', closeOnEscape);
      panel?.removeEventListener('keydown', closeOnEscape);
      document.removeEventListener('mousedown', closeOnOutsidePress);
    };
  }, [isOpen, onClose, triggerRef]);

  if (!isOpen) return null;
  return (
    <div ref={ref} role="dialog" {...name} className={`popover popover-${placement}`}>
      {children}
    </div>
  );
}
