import { useRef, useState } from 'react';
import type { Channel } from '../api';
import { MessageComposer, type ComposerHandle } from '../composer/MessageComposer';
import { useUnsentWarning } from '../composer/useUnsentWarning';
import { MessageList } from '../message/MessageList';
import { useMessages } from '../message/useMessages';
import { UserCard } from '../profile/UserCard';

type Props = { channel: Channel; currentUserId: string; onStartCall: () => void };

export function DmView({ channel, currentUserId, onStartCall }: Props) {
  const { state, upsert } = useMessages(channel.id);
  const composerRef = useRef<ComposerHandle>(null);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [isComposerEmpty, setIsComposerEmpty] = useState(true);
  useUnsentWarning(!isComposerEmpty);

  return (
    <section className="dm">
      <header className="dm-header">
        {channel.recipient && (
          <UserCard
            user={channel.recipient}
            size="lg"
            showAvatar
            showTitle
            showStatus
            showPresence
            showActions
            actionsPosition="right"
            onCall={onStartCall}
          />
        )}
      </header>
      {state.status === 'loading' && <p>Loading…</p>}
      {state.status === 'failed' && <p role="alert">Couldn't load messages.</p>}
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
      <MessageComposer
        ref={composerRef}
        mode="dm"
        channelId={channel.id}
        recipientName={channel.recipient?.name}
        autoFocus
        showSchedule
        disableMentions
        toolbarItems={[{ id: 'call', icon: 'link', label: 'Start a call', onClick: onStartCall }]}
        onSent={upsert}
        onEmptyChange={setIsComposerEmpty}
      />
    </section>
  );
}
