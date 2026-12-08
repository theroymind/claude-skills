import { useEffect, useRef, type ReactNode } from 'react';

type Props = {
  isOpen: boolean;
  onClose: () => void;
  placement?: 'top-start' | 'top-end';
  children: ReactNode;
};

export function Popover({ isOpen, onClose, placement = 'top-start', children }: Props) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!isOpen) return;
    function closeOnOutsidePress(event: MouseEvent) {
      if (!ref.current?.contains(event.target as Node)) onClose();
    }
    document.addEventListener('mousedown', closeOnOutsidePress);
    return () => document.removeEventListener('mousedown', closeOnOutsidePress);
  }, [isOpen, onClose]);

  if (!isOpen) return null;
  return (
    <div ref={ref} role="dialog" className={`popover popover-${placement}`}>
      {children}
    </div>
  );
}
