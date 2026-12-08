import { useState } from 'react';
import type { Message } from '../api';
import { useComposer } from '../composer/ComposerContext';

/** Which message of a list is being edited. Closing an edit returns focus to the surface's composer. */
export function useMessageEditing(onSaved: (message: Message) => void) {
  const focusComposer = useComposer((state) => state.focus);
  const [editingId, setEditingId] = useState<string | null>(null);

  function edit(messageId: string | null) {
    setEditingId(messageId);
    if (messageId === null) focusComposer();
  }

  function save(message: Message) {
    onSaved(message);
    edit(null);
  }

  return { editingId, edit, save };
}
