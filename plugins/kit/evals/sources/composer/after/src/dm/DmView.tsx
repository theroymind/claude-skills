import type { Channel } from '../api';
import { ChannelComposerProvider } from '../channel/ChannelComposerProvider';
import { useMessages } from '../message/useMessages';
import { DmConversation } from './DmConversation';

type Props = { channel: Channel; currentUserId: string; onStartCall: () => void };

export function DmView({ channel, currentUserId, onStartCall }: Props) {
  const messages = useMessages(channel.id);

  return (
    <ChannelComposerProvider key={channel.id} channelId={channel.id} onSent={messages.upsert}>
      <DmConversation channel={channel} messages={messages} currentUserId={currentUserId} onStartCall={onStartCall} />
    </ChannelComposerProvider>
  );
}
