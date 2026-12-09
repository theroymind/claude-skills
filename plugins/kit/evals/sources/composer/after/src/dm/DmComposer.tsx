import { Composer } from '../composer/Composer';
import { useSlashFocus } from '../composer/state/useSlashFocus';
import { IconButton } from '../ui/IconButton';

type Props = { recipientName?: string; onStartCall: () => void };

export function DmComposer({ recipientName, onStartCall }: Props) {
  useSlashFocus();

  return (
    <Composer>
      <Composer.Input placeholder={recipientName ? `Message ${recipientName}` : 'Message'} autoFocus />
      <Composer.Attachments />
      <Composer.Toolbar>
        <Composer.Format />
        <Composer.Emoji />
        <Composer.Attach />
        <IconButton icon="link" aria-label="Start a call" onClick={onStartCall} />
      </Composer.Toolbar>
      <Composer.Actions>
        <Composer.Send />
        <Composer.Schedule />
      </Composer.Actions>
    </Composer>
  );
}
