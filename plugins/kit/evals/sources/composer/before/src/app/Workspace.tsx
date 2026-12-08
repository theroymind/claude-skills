import type { Channel, User } from '../api';
import { AppBanner } from '../banner/AppBanner';
import { ChannelView } from '../channel/ChannelView';
import { DmView } from '../dm/DmView';
import { Sidebar } from '../sidebar/Sidebar';

type Props = {
  currentUser: User;
  channels: Channel[];
  selectedChannelId: string | null;
  unreadCounts: Record<string, number>;
  mutedIds: string[];
  isSidebarCollapsed: boolean;
  isOnline: boolean;
  isReconnecting: boolean;
  onSelectChannel: (channelId: string) => void;
  onToggleMute: (channelId: string) => void;
  onToggleSidebar: () => void;
  onRetryConnection: () => void;
  onUpgrade: () => void;
  onStartCall: (channelId: string) => void;
};

export function Workspace({
  currentUser, channels, selectedChannelId, unreadCounts, mutedIds, isSidebarCollapsed, isOnline, isReconnecting,
  onSelectChannel, onToggleMute, onToggleSidebar, onRetryConnection, onUpgrade, onStartCall,
}: Props) {
  const selected = channels.find((channel) => channel.id === selectedChannelId);

  return (
    <div className="workspace">
      <AppBanner
        currentUser={currentUser}
        isOnline={isOnline}
        isReconnecting={isReconnecting}
        onRetryConnection={onRetryConnection}
        onUpgrade={onUpgrade}
      />
      <div className="workspace-body">
        <Sidebar
          currentUser={currentUser}
          channels={channels}
          selectedChannelId={selectedChannelId}
          unreadCounts={unreadCounts}
          mutedIds={mutedIds}
          isCollapsed={isSidebarCollapsed}
          onSelectChannel={onSelectChannel}
          onToggleMute={onToggleMute}
          onToggleCollapsed={onToggleSidebar}
        />
        {selected && selected.isDm && (
          <DmView channel={selected} currentUserId={currentUser.id} onStartCall={() => onStartCall(selected.id)} />
        )}
        {selected && !selected.isDm && (
          <ChannelView channel={selected} channels={channels} currentUserId={currentUser.id} />
        )}
      </div>
    </div>
  );
}
