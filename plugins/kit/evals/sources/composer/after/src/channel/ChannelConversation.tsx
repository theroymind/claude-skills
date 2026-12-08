import type { Channel, Message } from '../api';
import { MessageList } from '../message/MessageList';
import { useMessageEditing } from '../message/useMessageEditing';
import type { Messages } from '../message/useMessages';
import { ChannelComposer } from './ChannelComposer';
import { DraftBadge } from './DraftBadge';

type Props = {
  channel: Channel;
  messages: Messages;
  currentUserId: string;
  onReply: (message: Message) => void;
  onForward: (message: Message) => void;
};

export function ChannelConversation({ channel, messages, currentUserId, onReply, onForward }: Props) {
  const { state, upsert } = messages;
  const editing = useMessageEditing(upsert);

  function editLast() {
    if (state.status !== 'loaded') return;
    const mine = state.messages.filter((message) => message.authorId === currentUserId);
    if (mine.length > 0) editing.edit(mine[mine.length - 1].id);
  }

  return (
    <section className="channel-main">
      <header className="channel-header">
        <h2>#{channel.name}</h2>
        <DraftBadge />
      </header>
      {state.status === 'loading' && <p>Loading…</p>}
      {state.status === 'failed' && <p role="alert">Couldn't load messages.</p>}
      {state.status === 'loaded' && (
        <MessageList
          messages={state.messages}
          currentUserId={currentUserId}
          editingId={editing.editingId}
          onEdit={editing.edit}
          onSaved={editing.save}
          onReply={onReply}
          onForward={onForward}
        />
      )}
      <ChannelComposer channel={channel} onEditLast={editLast} />
    </section>
  );
}
