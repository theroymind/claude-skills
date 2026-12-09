import type { Channel, Message } from '../api';
import { MessageList } from '../message/MessageList';
import { useMessageEditing } from '../message/useMessageEditing';
import type { Messages } from '../message/useMessages';
import { IconButton } from '../ui/IconButton';
import { ThreadComposer } from './ThreadComposer';

type Props = { channel: Channel; root: Message; replies: Messages; currentUserId: string; onClose: () => void };

export function ThreadConversation({ channel, root, replies, currentUserId, onClose }: Props) {
  const { state, upsert } = replies;
  const editing = useMessageEditing(upsert);

  return (
    <aside className="thread">
      <header className="thread-header">
        <h3>Thread</h3>
        <span>#{channel.name}</span>
        <IconButton icon="close" aria-label="Close thread" onClick={onClose} />
      </header>
      <p className="thread-root">{root.text}</p>
      {state.status === 'loading' && <p>Loading…</p>}
      {state.status === 'failed' && <p role="alert">Couldn't load replies.</p>}
      {state.status === 'loaded' && (
        <MessageList
          messages={state.messages}
          currentUserId={currentUserId}
          editingId={editing.editingId}
          onEdit={editing.edit}
          onSaved={editing.save}
        />
      )}
      <ThreadComposer channel={channel} />
    </aside>
  );
}
