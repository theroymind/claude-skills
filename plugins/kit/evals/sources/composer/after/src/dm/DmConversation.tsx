import type { Channel } from '../api';
import { MessageList } from '../message/MessageList';
import { useMessageEditing } from '../message/useMessageEditing';
import type { Messages } from '../message/useMessages';
import { DmComposer } from './DmComposer';
import { RecipientCard } from './RecipientCard';

type Props = { channel: Channel; messages: Messages; currentUserId: string; onStartCall: () => void };

export function DmConversation({ channel, messages, currentUserId, onStartCall }: Props) {
  const { state, upsert } = messages;
  const editing = useMessageEditing(upsert);

  return (
    <section className="dm">
      <header className="dm-header">
        {channel.recipient && <RecipientCard recipient={channel.recipient} onStartCall={onStartCall} />}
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
        />
      )}
      <DmComposer recipientName={channel.recipient?.name} onStartCall={onStartCall} />
    </section>
  );
}
