import type { ReactNode } from 'react';
import { updateMessage, type Message } from '../api';
import { ComposerContext } from '../composer/ComposerContext';
import { useComposerStore } from '../composer/state/useComposerStore';

type Props = { message: Message; onSaved: (message: Message) => void; children: ReactNode };

/** Composer state for editing a sent message. Starts from its text and is never drafted. */
export function EditComposerProvider({ message, onSaved, children }: Props) {
  const store = useComposerStore({
    initialText: message.text,
    submit: async ({ text }) => onSaved(await updateMessage(message.id, text)),
  });

  return <ComposerContext value={store}>{children}</ComposerContext>;
}
