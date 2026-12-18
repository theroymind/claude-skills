import type { ComponentPropsWithRef } from 'react';
import { Icon, type IconName } from './Icon';

type Props = Omit<ComponentPropsWithRef<'button'>, 'children'> & {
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
