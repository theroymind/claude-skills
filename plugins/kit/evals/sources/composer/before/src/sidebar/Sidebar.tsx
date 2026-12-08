import type { Channel, User } from '../api';
import { UserCard } from '../profile/UserCard';
import { IconButton } from '../ui/IconButton';
import { ChannelList } from './ChannelList';

type Props = {
  currentUser: User;
  channels: Channel[];
  selectedChannelId: string | null;
  unreadCounts: Record<string, number>;
  mutedIds: string[];
  isCollapsed: boolean;
  onSelectChannel: (channelId: string) => void;
  onToggleMute: (channelId: string) => void;
  onToggleCollapsed: () => void;
};

export function Sidebar({
  currentUser, channels, selectedChannelId, unreadCounts, mutedIds, isCollapsed,
  onSelectChannel, onToggleMute, onToggleCollapsed,
}: Props) {
  return (
    <nav className={isCollapsed ? 'sidebar sidebar-collapsed' : 'sidebar'}>
      <IconButton icon="chevron-down" label={isCollapsed ? 'Expand sidebar' : 'Collapse sidebar'} onClick={onToggleCollapsed} />
      <ChannelList
        title="Channels"
        channels={channels.filter((channel) => !channel.isDm)}
        selectedChannelId={selectedChannelId}
        unreadCounts={unreadCounts}
        mutedIds={mutedIds}
        isCollapsed={isCollapsed}
        onSelectChannel={onSelectChannel}
        onToggleMute={onToggleMute}
      />
      <ChannelList
        title="Direct messages"
        channels={channels.filter((channel) => channel.isDm)}
        selectedChannelId={selectedChannelId}
        unreadCounts={unreadCounts}
        mutedIds={mutedIds}
        isCollapsed={isCollapsed}
        isDmList
        onSelectChannel={onSelectChannel}
        onToggleMute={onToggleMute}
      />
      <UserCard
        user={currentUser}
        size="sm"
        isCompact={isCollapsed}
        showAvatar
        showPresence
        showStatus={!isCollapsed}
        showTitle={false}
        showActions={false}
        nameSuffix="(you)"
      />
    </nav>
  );
}
