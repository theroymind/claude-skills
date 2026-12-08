import { forwardRef, useEffect, useImperativeHandle, useState, type KeyboardEvent, type ReactNode } from 'react';
import type { Message, User } from '../api';
import { Button } from '../ui/Button';
import { Checkbox } from '../ui/Checkbox';
import { IconButton } from '../ui/IconButton';
import { Popover } from '../ui/Popover';
import { ComposerProvider, useComposerContext, type ComposerMode } from './ComposerContext';
import { ComposerToolbar, type ToolbarItem } from './ComposerToolbar';
import { useAttachmentUpload } from './useAttachmentUpload';
import { useMentionSearch } from './useMentionSearch';
import { useTyping } from './useTyping';

export type ComposerHandle = { submit: () => void; focus: () => void; clear: () => void };

export type FooterState = { isEmpty: boolean; isSending: boolean; send: () => void };

export type MessageComposerProps = {
  mode: ComposerMode;
  channelId: string;
  threadTs?: string;
  messageId?: string;
  forwardMessageId?: string;
  initialText?: string;
  placeholder?: string;
  channelName?: string;
  recipientName?: string;
  compact?: boolean;
  autoFocus?: boolean;
  hideToolbar?: boolean;
  hideAttachments?: boolean;
  hideSendButton?: boolean;
  disableMentions?: boolean;
  showSchedule?: boolean;
  showAlsoSendToChannel?: boolean;
  toolbarItems?: ToolbarItem[];
  headerContent?: ReactNode;
  renderFooter?: (state: FooterState) => ReactNode;
  onSent?: (message: Message) => void;
  onCancel?: () => void;
  onEditLast?: () => void;
  onTextChange?: (text: string) => void;
  onEmptyChange?: (isEmpty: boolean) => void;
};

export const MessageComposer = forwardRef<ComposerHandle, MessageComposerProps>(function MessageComposer(props, ref) {
  return (
    <ComposerProvider
      mode={props.mode}
      channelId={props.channelId}
      threadTs={props.threadTs}
      messageId={props.messageId}
      forwardMessageId={props.forwardMessageId}
      initialText={props.initialText}
      onSent={props.onSent}
      onTextChange={props.onTextChange}
      onEmptyChange={props.onEmptyChange}
    >
      <ComposerInner {...props} ref={ref} />
    </ComposerProvider>
  );
});

function tomorrowAtNine() {
  const date = new Date();
  date.setDate(date.getDate() + 1);
  date.setHours(9, 0, 0, 0);
  return date;
}

const ComposerInner = forwardRef<ComposerHandle, MessageComposerProps>(function ComposerInner(
  {
    mode, channelId, threadTs, placeholder, channelName, recipientName, compact, autoFocus, hideToolbar,
    hideAttachments, hideSendButton, disableMentions, showSchedule, showAlsoSendToChannel, toolbarItems,
    headerContent, renderFooter, onCancel, onEditLast,
  },
  ref,
) {
  const {
    text, setText, attachments, setAttachments, isSending, error, setError, alsoSendToChannel, setAlsoSendToChannel,
    mentionQuery, setMentionQuery, mentionResults, setMentionResults, isEmpty, textareaRef, send,
  } = useComposerContext();
  const [mentionIndex, setMentionIndex] = useState(0);
  const [isScheduleOpen, setIsScheduleOpen] = useState(false);
  const { addFiles, removeAt } = useAttachmentUpload(setAttachments, setError);
  useMentionSearch(text, channelId, disableMentions || mode === 'dm', setMentionQuery, setMentionResults);
  useTyping(mode, channelId, threadTs, text);

  useImperativeHandle(ref, () => ({
    submit: () => void send(),
    focus: () => textareaRef.current?.focus(),
    clear: () => {
      setText('');
      setAttachments([]);
    },
  }));

  useEffect(() => {
    if (autoFocus) textareaRef.current?.focus();
    // "/" jumps to the composer from anywhere on the page.
    window.addEventListener('keydown', (event) => {
      if (event.key === '/' && document.activeElement === document.body) {
        event.preventDefault();
        textareaRef.current?.focus();
      }
    });
  }, []);

  let resolvedPlaceholder = placeholder;
  if (!resolvedPlaceholder) {
    if (mode === 'channel') resolvedPlaceholder = `Message #${channelName}`;
    else if (mode === 'thread') resolvedPlaceholder = 'Reply…';
    else if (mode === 'dm') resolvedPlaceholder = `Message ${recipientName}`;
    else resolvedPlaceholder = '';
  }

  function insertMention(user: User) {
    setText(text.replace(/@(\w*)$/, `@${user.handle} `));
    setMentionQuery(null);
    setMentionResults([]);
    setMentionIndex(0);
  }

  function applyFormat(marker: string) {
    const el = textareaRef.current;
    if (!el) return;
    const { selectionStart, selectionEnd } = el;
    const selected = text.slice(selectionStart, selectionEnd);
    setText(text.slice(0, selectionStart) + marker + selected + marker + text.slice(selectionEnd));
    el.focus();
  }

  function handleKeyDown(event: KeyboardEvent<HTMLTextAreaElement>) {
    if (mentionQuery !== null && mentionResults.length > 0) {
      if (event.key === 'ArrowDown') {
        event.preventDefault();
        setMentionIndex((mentionIndex + 1) % mentionResults.length);
        return;
      }
      if (event.key === 'ArrowUp') {
        event.preventDefault();
        setMentionIndex((mentionIndex - 1 + mentionResults.length) % mentionResults.length);
        return;
      }
      if (event.key === 'Enter' || event.key === 'Tab') {
        event.preventDefault();
        insertMention(mentionResults[mentionIndex]);
        return;
      }
      if (event.key === 'Escape') {
        setMentionQuery(null);
        return;
      }
    }
    if (event.key === 'Enter' && !event.shiftKey) {
      event.preventDefault();
      if (!hideSendButton) send();
      return;
    }
    if (event.key === 'Escape') {
      if (mode === 'edit') onCancel?.();
      else if (mode === 'thread') textareaRef.current?.blur();
      return;
    }
    if (event.key === 'ArrowUp' && isEmpty && mode !== 'edit') {
      onEditLast?.();
    }
  }

  return (
    <div className={`composer composer-${mode} ${compact ? 'composer-compact' : ''}`}>
      {headerContent && <div className="composer-header">{headerContent}</div>}
      {error && (
        <div className="composer-error" style={{ color: '#e01e5a', fontSize: 13, padding: '4px 12px' }}>
          {error}
          <IconButton icon="close" label="Dismiss" onClick={() => setError(null)} />
        </div>
      )}
      {mentionQuery !== null && mentionResults.length > 0 && (
        <ul className="composer-mentions" role="listbox">
          {mentionResults.map((user, i) => (
            <li
              key={user.id}
              role="option"
              aria-selected={i === mentionIndex}
              className={i === mentionIndex ? 'is-active' : ''}
              onMouseDown={(event) => {
                event.preventDefault();
                insertMention(user);
              }}
            >
              <img src={user.avatarUrl} alt="" />
              <span>{user.name}</span>
              <span style={{ color: '#616061' }}>@{user.handle}</span>
            </li>
          ))}
        </ul>
      )}
      <textarea
        ref={textareaRef}
        className="composer-input"
        value={text}
        placeholder={resolvedPlaceholder}
        rows={compact ? 1 : 3}
        onChange={(event) => setText(event.target.value)}
        onKeyDown={handleKeyDown}
      />
      {!hideAttachments && mode !== 'edit' && attachments.length > 0 && (
        <ul className="composer-attachments">
          {attachments.map((attachment, i) => (
            <li key={i} className={attachment.error ? 'has-error' : ''}>
              <span>{attachment.name}</span>
              {attachment.error ? (
                <span style={{ color: '#e01e5a' }}>{attachment.error}</span>
              ) : attachment.progress < 1 ? (
                <progress value={attachment.progress} max={1} />
              ) : (
                <span>{Math.round(attachment.size / 1024)} KB</span>
              )}
              <IconButton icon="close" label={`Remove ${attachment.name}`} onClick={() => removeAt(i)} />
            </li>
          ))}
        </ul>
      )}
      {!hideToolbar && (
        <ComposerToolbar
          mode={mode}
          compact={compact}
          showFormatting={mode !== 'edit' || !compact}
          showAttach={!hideAttachments}
          showMention={!disableMentions}
          extraItems={toolbarItems}
          onFormat={applyFormat}
          onInsert={(value) => setText(text + value)}
          onAttach={addFiles}
        />
      )}
      {renderFooter ? (
        renderFooter({ isEmpty, isSending, send: () => void send() })
      ) : (
        <div className="composer-footer">
          {mode === 'thread' && showAlsoSendToChannel && (
            <Checkbox
              label={`Also send to #${channelName}`}
              isChecked={alsoSendToChannel}
              onChange={setAlsoSendToChannel}
            />
          )}
          {mode === 'edit' ? (
            <>
              <Button size="sm" onClick={onCancel}>
                Cancel
              </Button>
              <Button size="sm" variant="primary" disabled={isEmpty} onClick={() => send()}>
                Save
              </Button>
            </>
          ) : (
            !hideSendButton && (
              <div className="composer-send">
                <IconButton icon="send" label="Send" disabled={isEmpty} onClick={() => send()} />
                {showSchedule && mode !== 'thread' && (
                  <>
                    <IconButton icon="chevron-down" label="Schedule" disabled={isEmpty} onClick={() => setIsScheduleOpen(true)} />
                    <Popover isOpen={isScheduleOpen} onClose={() => setIsScheduleOpen(false)} placement="top-end">
                      <Button
                        variant="ghost"
                        onClick={() => {
                          send(new Date(Date.now() + 60 * 60 * 1000));
                          setIsScheduleOpen(false);
                        }}
                      >
                        In one hour
                      </Button>
                      <Button
                        variant="ghost"
                        onClick={() => {
                          send(tomorrowAtNine());
                          setIsScheduleOpen(false);
                        }}
                      >
                        Tomorrow at 9:00
                      </Button>
                    </Popover>
                  </>
                )}
              </div>
            )
          )}
        </div>
      )}
    </div>
  );
});
