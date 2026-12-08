import type { ButtonHTMLAttributes } from 'react';
import { Icon, type IconName } from './Icon';

type Props = Omit<ButtonHTMLAttributes<HTMLButtonElement>, 'children'> & {
  icon: IconName;
  label: string;
  isActive?: boolean;
};

export function IconButton({ icon, label, isActive = false, className = '', type = 'button', ...rest }: Props) {
  return (
    <button type={type} aria-label={label} aria-pressed={isActive} className={`icon-btn ${className}`} {...rest}>
      <Icon name={icon} />
    </button>
  );
}
