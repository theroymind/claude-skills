import type { ReactNode } from 'react';
import { postMessage, type Message } from '../api';
import { ComposerContext } from '../composer/ComposerContext';
import { useComposerStore } from '../composer/state/useComposerStore';

type Props = { message: Message; targetId: string; onForwarded: () => void; children: ReactNode };

/** Composer state for forwarding a message. The note is optional, so only a missing target blocks Forward. */
export function ForwardComposerProvider({ message, targetId, onForwarded, children }: Props) {
  const store = useComposerStore({
    canSubmit: () => targetId !== '',
    submit: async ({ text }) => {
      await postMessage({ channelId: targetId, text, attachments: [], forwardMessageId: message.id });
      onForwarded();
    },
  });

  return <ComposerContext value={store}>{children}</ComposerContext>;
}
