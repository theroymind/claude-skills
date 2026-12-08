import type { Channel, Message } from '../api';
import { useMessages } from '../message/useMessages';
import { ThreadComposerProvider } from './ThreadComposerProvider';
import { ThreadConversation } from './ThreadConversation';

type Props = { channel: Channel; root: Message; currentUserId: string; onClose: () => void };

export function ThreadPanel({ channel, root, currentUserId, onClose }: Props) {
  const replies = useMessages(channel.id, root.ts);

  return (
    <ThreadComposerProvider key={root.ts} channelId={channel.id} threadTs={root.ts} onSent={replies.upsert}>
      <ThreadConversation channel={channel} root={root} replies={replies} currentUserId={currentUserId} onClose={onClose} />
    </ThreadComposerProvider>
  );
}
