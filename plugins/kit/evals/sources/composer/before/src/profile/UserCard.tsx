import type { ReactNode } from 'react';
import type { User } from '../api';
import { Button } from '../ui/Button';

type Props = {
  user: User;
  name?: string;
  avatarUrl?: string;
  title?: string;
  statusEmoji?: string;
  statusText?: string;
  isOnline?: boolean;
  size?: 'sm' | 'md' | 'lg';
  isCompact?: boolean;
  isClickable?: boolean;
  showAvatar?: boolean;
  showTitle?: boolean;
  showStatus?: boolean;
  showPresence?: boolean;
  showActions?: boolean;
  actionsPosition?: 'right' | 'bottom';
  nameSuffix?: ReactNode;
  className?: string;
  onClick?: () => void;
  onMessage?: () => void;
  onCall?: () => void;
  onViewProfile?: () => void;
};

export function UserCard({
  user, name, avatarUrl, title, statusEmoji, statusText, isOnline, size = 'md', isCompact = false, isClickable = false,
  showAvatar = true, showTitle = true, showStatus = false, showPresence = false, showActions = false,
  actionsPosition = 'bottom', nameSuffix, className = '', onClick, onMessage, onCall, onViewProfile,
}: Props) {
  const displayName = name ?? user.name;
  const displayTitle = title ?? user.title;
  const emoji = statusEmoji ?? user.statusEmoji;
  const status = statusText ?? user.statusText;
  const online = isOnline ?? user.isOnline;
  const avatarSize = size === 'sm' ? 24 : size === 'md' ? 36 : 48;

  return (
    <div
      className={`user-card user-card-${size} ${actionsPosition === 'right' ? 'user-card-row' : ''} ${className}`}
      onClick={isClickable ? onClick : undefined}
      style={{ cursor: isClickable ? 'pointer' : 'default' }}
    >
      {showAvatar && (
        <span className="user-card-avatar">
          <img src={avatarUrl ?? user.avatarUrl} alt="" width={avatarSize} height={avatarSize} />
          {showPresence && <span className={online ? 'presence presence-online' : 'presence'} />}
        </span>
      )}
      {!isCompact && (
        <div className="user-card-text">
          <span className="user-card-name">
            {displayName} {nameSuffix}
          </span>
          {showTitle && displayTitle && <span className="user-card-title">{displayTitle}</span>}
          {showStatus && (emoji || status) && (
            <span className="user-card-status">
              {emoji} {status}
            </span>
          )}
        </div>
      )}
      {showActions && !isCompact && (
        <div className="user-card-actions">
          {onMessage && <Button size="sm" onClick={onMessage}>Message</Button>}
          {onCall && <Button size="sm" onClick={onCall}>Call</Button>}
          {onViewProfile && <Button size="sm" variant="ghost" onClick={onViewProfile}>View profile</Button>}
        </div>
      )}
    </div>
  );
}
