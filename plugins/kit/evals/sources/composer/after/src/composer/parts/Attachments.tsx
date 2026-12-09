import { IconButton } from '../../ui/IconButton';
import { useComposer } from '../ComposerContext';

export function Attachments() {
  const attachments = useComposer((state) => state.attachments);
  const removeAttachment = useComposer((state) => state.removeAttachment);
  if (attachments.length === 0) return null;
  return (
    <ul className="composer-attachments">
      {attachments.map((attachment) => (
        <li key={attachment.id} className={attachment.error ? 'has-error' : ''}>
          <span>{attachment.name}</span>
          {attachment.error && <span className="composer-attachment-error">{attachment.error}</span>}
          {!attachment.error && attachment.progress < 1 && <progress value={attachment.progress} max={1} />}
          {!attachment.error && attachment.progress === 1 && <span>{Math.round(attachment.size / 1024)} KB</span>}
          <IconButton icon="close" aria-label={`Remove ${attachment.name}`} onClick={() => removeAttachment(attachment.id)} />
        </li>
      ))}
    </ul>
  );
}
