import type { KeyboardEvent } from 'react';
import type { Channel } from '../api';
import { Composer } from '../composer/Composer';
import { useComposer } from '../composer/ComposerContext';
import { selectIsEmpty } from '../composer/state/selectors';
import { useSlashFocus } from '../composer/state/useSlashFocus';

type Props = { channel: Channel; onEditLast: () => void };

export function ChannelComposer({ channel, onEditLast }: Props) {
  const isEmpty = useComposer(selectIsEmpty);
  useSlashFocus();

  function editLastOnArrowUp(event: KeyboardEvent<HTMLTextAreaElement>) {
    if (event.key === 'ArrowUp' && isEmpty) onEditLast();
  }

  return (
    <Composer>
      <Composer.MentionSuggestions channelId={channel.id} />
      <Composer.Input placeholder={`Message #${channel.name}`} autoFocus onKeyDown={editLastOnArrowUp} />
      <Composer.Attachments />
      <Composer.Toolbar>
        <Composer.Format />
        <Composer.Emoji />
        <Composer.Mention />
        <Composer.Attach />
      </Composer.Toolbar>
      <Composer.Actions>
        <Composer.Send />
        <Composer.Schedule />
      </Composer.Actions>
    </Composer>
  );
}
