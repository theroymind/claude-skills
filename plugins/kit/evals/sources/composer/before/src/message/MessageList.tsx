import type { Message } from '../api';
import { Button } from '../ui/Button';
import { EditMessage } from './EditMessage';

type Props = {
  messages: Message[];
  currentUserId: string;
  editingId: string | null;
  onEdit: (messageId: string | null) => void;
  onSaved: (message: Message) => void;
  onReply?: (message: Message) => void;
  onForward?: (message: Message) => void;
};

export function MessageList({ messages, currentUserId, editingId, onEdit, onSaved, onReply, onForward }: Props) {
  if (messages.length === 0) return <p className="message-list-empty">No messages yet.</p>;
  return (
    <ol className="message-list">
      {messages.map((message) => (
        <li key={message.id} className="message">
          {message.id === editingId ? (
            <EditMessage message={message} onSaved={onSaved} onCancel={() => onEdit(null)} />
          ) : (
            <>
              <p>{message.text}</p>
              <div className="message-actions">
                {onReply && <Button size="sm" variant="ghost" onClick={() => onReply(message)}>Reply</Button>}
                {onForward && <Button size="sm" variant="ghost" onClick={() => onForward(message)}>Forward</Button>}
                {message.authorId === currentUserId && (
                  <Button size="sm" variant="ghost" onClick={() => onEdit(message.id)}>Edit</Button>
                )}
              </div>
            </>
          )}
        </li>
      ))}
    </ol>
  );
}
