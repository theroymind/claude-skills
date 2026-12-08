import type { ReactNode } from 'react';
import { useNavigation } from '../app/NavigationContext';

type Props = { channelId: string; children: ReactNode };

/** Opens a channel from its sidebar row and shows its unread count unless it is muted. Children are the row's label. */
export function ChannelButton({ channelId, children }: Props) {
  const isSelected = useNavigation((state) => state.selectedChannelId === channelId);
  const unreadCount = useNavigation((state) => state.unreadCounts[channelId] ?? 0);
  const isMuted = useNavigation((state) => state.mutedIds.includes(channelId));
  const select = useNavigation((state) => state.select);
  const showsUnread = unreadCount > 0 && !isMuted;

  return (
    <button
      type="button"
      className={isMuted ? 'channel-button is-muted' : 'channel-button'}
      aria-current={isSelected}
      onClick={() => select(channelId)}
    >
      {children}
      {showsUnread && <span className="badge">{unreadCount}</span>}
    </button>
  );
}
