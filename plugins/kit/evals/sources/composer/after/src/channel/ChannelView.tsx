import { useState } from 'react';
import type { Channel, Message } from '../api';
import { ForwardDialog } from '../forward/ForwardDialog';
import { useMessages } from '../message/useMessages';
import { ThreadPanel } from '../thread/ThreadPanel';
import { ChannelComposerProvider } from './ChannelComposerProvider';
import { ChannelConversation } from './ChannelConversation';

type Props = { channel: Channel; channels: Channel[]; currentUserId: string };

export function ChannelView({ channel, channels, currentUserId }: Props) {
  const messages = useMessages(channel.id);
  const [threadRoot, setThreadRoot] = useState<Message | null>(null);
  const [forwarding, setForwarding] = useState<Message | null>(null);

  return (
    <div className="channel">
      <ChannelComposerProvider key={channel.id} channelId={channel.id} onSent={messages.upsert}>
        <ChannelConversation
          channel={channel}
          messages={messages}
          currentUserId={currentUserId}
          onReply={setThreadRoot}
          onForward={setForwarding}
        />
      </ChannelComposerProvider>
      {threadRoot && (
        <ThreadPanel key={threadRoot.ts} channel={channel} root={threadRoot} currentUserId={currentUserId} onClose={() => setThreadRoot(null)} />
      )}
      {forwarding && <ForwardDialog message={forwarding} channels={channels} onClose={() => setForwarding(null)} />}
    </div>
  );
}
