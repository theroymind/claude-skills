import { useEffect, useState } from 'react';
import { listChannels, type Channel, type User } from '../api';
import { useConnection } from './useConnection';
import { Workspace } from './Workspace';

type Props = { currentUser: User; onUpgrade: () => void; onStartCall: (channelId: string) => void };

export function App({ currentUser, onUpgrade, onStartCall }: Props) {
  const { isOnline, isReconnecting, retry } = useConnection();
  const [channels, setChannels] = useState<Channel[]>([]);
  const [selectedChannelId, setSelectedChannelId] = useState<string | null>(null);
  const [unreadCounts, setUnreadCounts] = useState<Record<string, number>>({});
  const [mutedIds, setMutedIds] = useState<string[]>([]);
  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(false);

  useEffect(() => {
    listChannels().then((loaded) => {
      setChannels(loaded);
      setSelectedChannelId(loaded[0]?.id ?? null);
    });
  }, []);

  function selectChannel(channelId: string) {
    setSelectedChannelId(channelId);
    setUnreadCounts({ ...unreadCounts, [channelId]: 0 });
  }

  function toggleMute(channelId: string) {
    setMutedIds(mutedIds.includes(channelId) ? mutedIds.filter((id) => id !== channelId) : [...mutedIds, channelId]);
  }

  return (
    <Workspace
      currentUser={currentUser}
      channels={channels}
      selectedChannelId={selectedChannelId}
      unreadCounts={unreadCounts}
      mutedIds={mutedIds}
      isSidebarCollapsed={isSidebarCollapsed}
      isOnline={isOnline}
      isReconnecting={isReconnecting}
      onSelectChannel={selectChannel}
      onToggleMute={toggleMute}
      onToggleSidebar={() => setIsSidebarCollapsed(!isSidebarCollapsed)}
      onRetryConnection={retry}
      onUpgrade={onUpgrade}
      onStartCall={onStartCall}
    />
  );
}
