import { useRef, useState } from 'react';
import type { Channel, Message } from '../api';
import { MessageComposer, type ComposerHandle } from '../composer/MessageComposer';
import { useUnsentWarning } from '../composer/useUnsentWarning';
import { ForwardDialog } from '../forward/ForwardDialog';
import { MessageList } from '../message/MessageList';
import { useMessages } from '../message/useMessages';
import { ThreadPanel } from '../thread/ThreadPanel';

type Props = { channel: Channel; channels: Channel[]; currentUserId: string };

export function ChannelView({ channel, channels, currentUserId }: Props) {
  const { state, upsert } = useMessages(channel.id);
  const composerRef = useRef<ComposerHandle>(null);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [threadRoot, setThreadRoot] = useState<Message | null>(null);
  const [forwarding, setForwarding] = useState<Message | null>(null);
  const [draftText, setDraftText] = useState('');
  const [isComposerEmpty, setIsComposerEmpty] = useState(true);
  useUnsentWarning(!isComposerEmpty);

  function editLast() {
    if (state.status !== 'loaded') return;
    const mine = state.messages.filter((message) => message.authorId === currentUserId);
    if (mine.length > 0) setEditingId(mine[mine.length - 1].id);
  }

  return (
    <div className="channel">
      <section className="channel-main">
        <header className="channel-header">
          <h2>#{channel.name}</h2>
          {draftText.trim() !== '' && <span className="badge">Draft</span>}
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
            onReply={setThreadRoot}
            onForward={setForwarding}
          />
        )}
        <MessageComposer
          ref={composerRef}
          mode="channel"
          channelId={channel.id}
          channelName={channel.name}
          autoFocus
          showSchedule
          onSent={upsert}
          onEditLast={editLast}
          onTextChange={setDraftText}
          onEmptyChange={setIsComposerEmpty}
        />
      </section>
      {threadRoot && (
        <ThreadPanel channel={channel} root={threadRoot} currentUserId={currentUserId} onClose={() => setThreadRoot(null)} />
      )}
      {forwarding && <ForwardDialog message={forwarding} channels={channels} onClose={() => setForwarding(null)} />}
    </div>
  );
}
