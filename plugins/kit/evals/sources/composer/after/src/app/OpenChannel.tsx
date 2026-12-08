import type { Channel } from '../api';
import { ChannelView } from '../channel/ChannelView';
import { DmView } from '../dm/DmView';
import { useCurrentUser } from './CurrentUserContext';
import { useNavigation } from './NavigationContext';

type Props = { channels: Channel[]; onStartCall: (channelId: string) => void };

/** The channel or direct message picked in the sidebar. */
export function OpenChannel({ channels, onStartCall }: Props) {
  const selectedChannelId = useNavigation((state) => state.selectedChannelId);
  const currentUser = useCurrentUser();
  const selected = channels.find((channel) => channel.id === selectedChannelId);

  if (!selected) return null;
  if (selected.isDm) {
    return <DmView key={selected.id} channel={selected} currentUserId={currentUser.id} onStartCall={() => onStartCall(selected.id)} />;
  }
  // Keyed so an open thread or forward dialog never carries over to another channel.
  return <ChannelView key={selected.id} channel={selected} channels={channels} currentUserId={currentUser.id} />;
}
