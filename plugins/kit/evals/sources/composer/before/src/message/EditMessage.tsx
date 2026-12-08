import type { Message } from '../api';
import { Button } from '../ui/Button';
import { MessageComposer } from '../composer/MessageComposer';

type Props = { message: Message; onSaved: (message: Message) => void; onCancel: () => void };

export function EditMessage({ message, onSaved, onCancel }: Props) {
  return (
    <MessageComposer
      mode="edit"
      channelId={message.channelId}
      messageId={message.id}
      initialText={message.text}
      compact
      autoFocus
      hideAttachments
      onSent={onSaved}
      onCancel={onCancel}
      renderFooter={({ isEmpty, isSending, send }) => (
        <div className="composer-footer">
          <span style={{ fontSize: 12, color: '#616061' }}>Escape to cancel · Enter to save</span>
          <Button size="sm" onClick={onCancel}>
            Cancel
          </Button>
          <Button size="sm" variant="primary" disabled={isEmpty || isSending} onClick={send}>
            Save
          </Button>
        </div>
      )}
    />
  );
}
