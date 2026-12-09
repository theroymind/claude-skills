import { useState, type ReactNode } from 'react';
import { IconButton } from '../ui/IconButton';
import './sidebar.css';

type Props = { children: ReactNode };

/**
 * The collapsible sidebar. Collapsing only sets a class: `sidebar.css` hides labels, titles and mute buttons
 * under `.sidebar-collapsed`, so the rows inside never need to know.
 */
export function Sidebar({ children }: Props) {
  const [isCollapsed, setIsCollapsed] = useState(false);

  return (
    <nav className={isCollapsed ? 'sidebar sidebar-collapsed' : 'sidebar'}>
      <IconButton
        icon="chevron-down"
        aria-label={isCollapsed ? 'Expand sidebar' : 'Collapse sidebar'}
        onClick={() => setIsCollapsed(!isCollapsed)}
      />
      {children}
    </nav>
  );
}
