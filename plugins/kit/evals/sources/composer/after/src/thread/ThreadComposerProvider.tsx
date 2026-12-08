import { createContext, useContext, useState, type ReactNode } from 'react';
import { getDraft, postMessage, saveDraft, type Message } from '../api';
import { ComposerContext } from '../composer/ComposerContext';
import { useComposerStore } from '../composer/state/useComposerStore';
import { useDraftSync } from '../composer/state/useDraftSync';
import { useTypingSignal } from '../composer/state/useTypingSignal';
import { useUnsentWarning } from '../composer/state/useUnsentWarning';

type Broadcast = { alsoSendToChannel: boolean; setAlsoSendToChannel: (alsoSend: boolean) => void };

const BroadcastContext = createContext<Broadcast | null>(null);

/** Whether the reply is also posted to the channel. Thread-only, so it stays out of the shared composer state. */
export function useThreadBroadcast(): Broadcast {
  const value = useContext(BroadcastContext);
  if (!value) throw new Error('useThreadBroadcast must be used inside ThreadComposerProvider');
  return value;
}

type Props = { channelId: string; threadTs: string; onSent: (message: Message) => void; children: ReactNode };

/** Composer state for replying in a thread. Key it by thread so each keeps its own draft. */
export function ThreadComposerProvider({ channelId, threadTs, onSent, children }: Props) {
  const [alsoSendToChannel, setAlsoSendToChannel] = useState(false);
  const signalTyping = useTypingSignal(channelId, threadTs);
  const store = useComposerStore({
    onEdit: signalTyping,
    submit: async ({ text, attachments }) => {
      onSent(await postMessage({ channelId, threadTs, text, attachments, alsoSendToChannel }));
      setAlsoSendToChannel(false);
    },
  });
  useDraftSync(store, {
    load: () => getDraft(channelId, threadTs),
    save: (text) => saveDraft(channelId, text, threadTs),
  });
  useUnsentWarning(store);

  return (
    <ComposerContext value={store}>
      <BroadcastContext value={{ alsoSendToChannel, setAlsoSendToChannel }}>{children}</BroadcastContext>
    </ComposerContext>
  );
}
