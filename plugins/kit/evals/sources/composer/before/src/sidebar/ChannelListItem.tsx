import type { Channel } from '../api';
import { IconButton } from '../ui/IconButton';

type Props = {
  channel: Channel;
  isSelected: boolean;
  unreadCount: number;
  isMuted: boolean;
  isCollapsed: boolean;
  isDm?: boolean;
  onSelect: (channelId: string) => void;
  onToggleMute: (channelId: string) => void;
};

export function ChannelListItem({ channel, isSelected, unreadCount, isMuted, isCollapsed, isDm, onSelect, onToggleMute }: Props) {
  const label = isDm ? channel.recipient?.name : `#${channel.name}`;
  return (
    <li className={isSelected ? 'channel-item is-selected' : 'channel-item'}>
      <button type="button" aria-current={isSelected} onClick={() => onSelect(channel.id)}>
        {isDm && <img src={channel.recipient?.avatarUrl} alt="" />}
        {!isCollapsed && <span className={isMuted ? 'is-muted' : ''}>{label}</span>}
        {unreadCount > 0 && !isMuted && <span className="badge">{unreadCount}</span>}
      </button>
      {!isCollapsed && !isDm && (
        <IconButton
          icon="close"
          label={isMuted ? `Unmute ${label}` : `Mute ${label}`}
          isActive={isMuted}
          onClick={() => onToggleMute(channel.id)}
        />
      )}
    </li>
  );
}
