import { useState } from 'react';
import type { Channel, Message } from '../api';
import { Composer } from '../composer/Composer';
import { Button } from '../ui/Button';
import { Dialog } from '../ui/Dialog';
import { DialogActions } from '../ui/DialogActions';
import { DialogBody } from '../ui/DialogBody';
import { ForwardComposerProvider } from './ForwardComposerProvider';

type Props = { message: Message; channels: Channel[]; onClose: () => void };

export function ForwardDialog({ message, channels, onClose }: Props) {
  const [targetId, setTargetId] = useState(channels[0]?.id ?? '');
  const target = channels.find((channel) => channel.id === targetId);

  return (
    <Dialog aria-label="Forward message" onClose={onClose}>
      <ForwardComposerProvider message={message} targetId={targetId} onForwarded={onClose}>
        <DialogBody>
          <label htmlFor="forward-target">Send to</label>
          <select id="forward-target" value={targetId} onChange={(event) => setTargetId(event.target.value)}>
            {channels.map((channel) => (
              <option key={channel.id} value={channel.id}>
                {channel.isDm ? channel.recipient?.name : `#${channel.name}`}
              </option>
            ))}
          </select>
          <blockquote>{message.text}</blockquote>
          <Composer size="sm">
            {target && !target.isDm && <Composer.MentionSuggestions key={target.id} channelId={target.id} />}
            <Composer.Input placeholder="Add a note (optional)" autoFocus />
          </Composer>
        </DialogBody>
        <DialogActions>
          <Button onClick={onClose}>Cancel</Button>
          <Composer.Submit>Forward</Composer.Submit>
        </DialogActions>
      </ForwardComposerProvider>
    </Dialog>
  );
}
