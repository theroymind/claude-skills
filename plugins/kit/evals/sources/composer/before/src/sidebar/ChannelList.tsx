import type { Channel } from '../api';
import { ChannelListItem } from './ChannelListItem';

type Props = {
  title: string;
  channels: Channel[];
  selectedChannelId: string | null;
  unreadCounts: Record<string, number>;
  mutedIds: string[];
  isCollapsed: boolean;
  isDmList?: boolean;
  onSelectChannel: (channelId: string) => void;
  onToggleMute: (channelId: string) => void;
};

export function ChannelList({
  title, channels, selectedChannelId, unreadCounts, mutedIds, isCollapsed, isDmList, onSelectChannel, onToggleMute,
}: Props) {
  return (
    <section className="channel-list">
      {!isCollapsed && <h3>{title}</h3>}
      <ul>
        {channels.map((channel) => (
          <ChannelListItem
            key={channel.id}
            channel={channel}
            isSelected={channel.id === selectedChannelId}
            unreadCount={unreadCounts[channel.id] ?? 0}
            isMuted={mutedIds.includes(channel.id)}
            isCollapsed={isCollapsed}
            isDm={isDmList}
            onSelect={onSelectChannel}
            onToggleMute={onToggleMute}
          />
        ))}
      </ul>
    </section>
  );
}
