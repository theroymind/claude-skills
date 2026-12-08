import type { KeyboardEvent } from 'react';
import type { Channel } from '../api';
import { Composer } from '../composer/Composer';
import { Checkbox } from '../ui/Checkbox';
import { useThreadBroadcast } from './ThreadComposerProvider';

function blurOnEscape(event: KeyboardEvent<HTMLTextAreaElement>) {
  if (event.key === 'Escape') event.currentTarget.blur();
}

export function ThreadComposer({ channel }: { channel: Channel }) {
  const { alsoSendToChannel, setAlsoSendToChannel } = useThreadBroadcast();

  return (
    <Composer size="sm">
      <Composer.MentionSuggestions channelId={channel.id} />
      <Composer.Input placeholder="Reply…" autoFocus onKeyDown={blurOnEscape} />
      <Composer.Attachments />
      <Composer.Toolbar>
        <Composer.Emoji />
        <Composer.Mention />
        <Composer.Attach />
      </Composer.Toolbar>
      <Composer.Actions>
        {!channel.isDm && (
          <Checkbox label={`Also send to #${channel.name}`} isChecked={alsoSendToChannel} onChange={setAlsoSendToChannel} />
        )}
        <Composer.Send />
      </Composer.Actions>
    </Composer>
  );
}
