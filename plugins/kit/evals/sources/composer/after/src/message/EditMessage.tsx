import type { KeyboardEvent } from 'react';
import type { Message } from '../api';
import { Composer } from '../composer/Composer';
import { Button } from '../ui/Button';
import { EditComposerProvider } from './EditComposerProvider';

type Props = { message: Message; onSaved: (message: Message) => void; onCancel: () => void };

export function EditMessage({ message, onSaved, onCancel }: Props) {
  function cancelOnEscape(event: KeyboardEvent<HTMLTextAreaElement>) {
    if (event.key === 'Escape') onCancel();
  }

  return (
    <EditComposerProvider message={message} onSaved={onSaved}>
      <Composer size="sm">
        <Composer.MentionSuggestions channelId={message.channelId} />
        <Composer.Input autoFocus onKeyDown={cancelOnEscape} />
        <Composer.Toolbar>
          <Composer.Emoji />
          <Composer.Mention />
        </Composer.Toolbar>
        <Composer.Actions>
          <span className="composer-hint">Escape to cancel · Enter to save</span>
          <Button size="sm" onClick={onCancel}>Cancel</Button>
          <Composer.Submit size="sm">Save</Composer.Submit>
        </Composer.Actions>
      </Composer>
    </EditComposerProvider>
  );
}
