import { useRef, useState } from 'react';
import type { Channel, Message } from '../api';
import { ThreadComposer } from '../composer/ThreadComposer';
import type { ComposerHandle } from '../composer/MessageComposer';
import { useUnsentWarning } from '../composer/useUnsentWarning';
import { MessageList } from '../message/MessageList';
import { useMessages } from '../message/useMessages';
import { IconButton } from '../ui/IconButton';

type Props = { channel: Channel; root: Message; currentUserId: string; onClose: () => void };

export function ThreadPanel({ channel, root, currentUserId, onClose }: Props) {
  const { state, upsert } = useMessages(channel.id, root.ts);
  const composerRef = useRef<ComposerHandle>(null);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [isComposerEmpty, setIsComposerEmpty] = useState(true);
  useUnsentWarning(!isComposerEmpty);

  return (
    <aside className="thread">
      <header className="thread-header">
        <h3>Thread</h3>
        <span>#{channel.name}</span>
        <IconButton icon="close" label="Close thread" onClick={onClose} />
      </header>
      <p className="thread-root">{root.text}</p>
      {state.status === 'loading' && <p>Loading…</p>}
      {state.status === 'failed' && <p role="alert">Couldn't load replies.</p>}
      {state.status === 'loaded' && (
        <MessageList
          messages={state.messages}
          currentUserId={currentUserId}
          editingId={editingId}
          onEdit={(id) => {
            setEditingId(id);
            if (id === null) composerRef.current?.focus();
          }}
          onSaved={(message) => {
            upsert(message);
            setEditingId(null);
            composerRef.current?.focus();
          }}
        />
      )}
      <ThreadComposer
        ref={composerRef}
        channelId={channel.id}
        channelName={channel.name}
        threadTs={root.ts}
        isBroadcastAllowed={!channel.isDm}
        autoFocus
        onSent={upsert}
        onEmptyChange={setIsComposerEmpty}
      />
    </aside>
  );
}
