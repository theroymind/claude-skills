import type { ButtonHTMLAttributes } from 'react';
import { Icon, type IconName } from './Icon';

type Props = Omit<ButtonHTMLAttributes<HTMLButtonElement>, 'children'> & {
  icon: IconName;
  isActive?: boolean;
};

export function IconButton({ icon, isActive = false, className = '', type = 'button', ...rest }: Props) {
  return (
    <button type={type} aria-pressed={isActive} className={`icon-btn ${className}`} {...rest}>
      <Icon name={icon} />
    </button>
  );
}
