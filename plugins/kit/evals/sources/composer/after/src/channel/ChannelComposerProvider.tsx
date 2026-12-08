import type { ReactNode } from 'react';
import { getDraft, postMessage, saveDraft, type Message } from '../api';
import { ComposerContext } from '../composer/ComposerContext';
import { useComposerStore } from '../composer/state/useComposerStore';
import { useDraftSync } from '../composer/state/useDraftSync';
import { useTypingSignal } from '../composer/state/useTypingSignal';
import { useUnsentWarning } from '../composer/state/useUnsentWarning';

type Props = { channelId: string; onSent: (message: Message) => void; children: ReactNode };

/** Composer state for posting to a channel or direct message. Key it by channel so each keeps its own draft. */
export function ChannelComposerProvider({ channelId, onSent, children }: Props) {
  const signalTyping = useTypingSignal(channelId);
  const store = useComposerStore({
    onEdit: signalTyping,
    submit: async ({ text, attachments, scheduledFor }) => {
      onSent(await postMessage({ channelId, text, attachments, scheduledFor: scheduledFor?.toISOString() }));
    },
  });
  useDraftSync(store, {
    load: () => getDraft(channelId),
    save: (text) => saveDraft(channelId, text),
  });
  useUnsentWarning(store);

  return <ComposerContext value={store}>{children}</ComposerContext>;
}
