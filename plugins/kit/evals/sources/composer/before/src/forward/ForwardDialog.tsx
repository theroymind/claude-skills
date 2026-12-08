import { useRef, useState } from 'react';
import type { Channel, Message } from '../api';
import { MessageComposer, type ComposerHandle } from '../composer/MessageComposer';
import { Button } from '../ui/Button';
import { Dialog, DialogActions, DialogBody } from '../ui/Dialog';

type Props = { message: Message; channels: Channel[]; onClose: () => void };

export function ForwardDialog({ message, channels, onClose }: Props) {
  const composerRef = useRef<ComposerHandle>(null);
  const [targetId, setTargetId] = useState(channels[0]?.id ?? '');
  const [isNoteEmpty, setIsNoteEmpty] = useState(true);
  const target = channels.find((channel) => channel.id === targetId);

  return (
    <Dialog title="Forward message" onClose={onClose}>
      <DialogBody>
        <label htmlFor="forward-target">Send to</label>
        <select id="forward-target" value={targetId} onChange={(event) => setTargetId(event.target.value)}>
          {channels.map((channel) => (
            <option key={channel.id} value={channel.id}>
              {channel.isDm ? channel.recipient?.name : `#${channel.name}`}
            </option>
          ))}
        </select>
        <MessageComposer
          ref={composerRef}
          mode={target?.isDm ? 'dm' : 'channel'}
          channelId={targetId}
          forwardMessageId={message.id}
          placeholder="Add a note (optional)"
          compact
          hideToolbar
          hideAttachments
          hideSendButton
          headerContent={<blockquote>{message.text}</blockquote>}
          onSent={onClose}
          onEmptyChange={setIsNoteEmpty}
        />
      </DialogBody>
      <DialogActions>
        <Button onClick={onClose}>Cancel</Button>
        <Button variant="primary" disabled={isNoteEmpty} onClick={() => composerRef.current?.submit()}>
          Forward
        </Button>
      </DialogActions>
    </Dialog>
  );
}
