import {
  createContext, useContext, useEffect, useRef, useState,
  type Dispatch, type ReactNode, type RefObject, type SetStateAction,
} from 'react';
import { postMessage, updateMessage, type Attachment, type Message, type User } from '../api';

export type ComposerMode = 'channel' | 'thread' | 'dm' | 'edit';

export type ComposerContextValue = {
  mode: ComposerMode;
  channelId: string;
  threadTs?: string;
  messageId?: string;
  text: string;
  setText: Dispatch<SetStateAction<string>>;
  attachments: Attachment[];
  setAttachments: Dispatch<SetStateAction<Attachment[]>>;
  isSending: boolean;
  setIsSending: Dispatch<SetStateAction<boolean>>;
  error: string | null;
  setError: Dispatch<SetStateAction<string | null>>;
  alsoSendToChannel: boolean;
  setAlsoSendToChannel: Dispatch<SetStateAction<boolean>>;
  mentionQuery: string | null;
  setMentionQuery: Dispatch<SetStateAction<string | null>>;
  mentionResults: User[];
  setMentionResults: Dispatch<SetStateAction<User[]>>;
  isEmpty: boolean;
  textareaRef: RefObject<HTMLTextAreaElement | null>;
  send: (scheduledFor?: Date) => Promise<void>;
};

const ComposerContext = createContext<ComposerContextValue | null>(null);

export function useComposerContext(): ComposerContextValue {
  const value = useContext(ComposerContext);
  if (!value) throw new Error('useComposerContext must be used inside ComposerProvider');
  return value;
}

function draftKey(mode: ComposerMode, channelId: string, threadTs?: string) {
  if (mode === 'thread') return `draft:${channelId}:${threadTs}`;
  return `draft:${channelId}`;
}

type ProviderProps = {
  mode: ComposerMode;
  channelId: string;
  threadTs?: string;
  messageId?: string;
  forwardMessageId?: string;
  initialText?: string;
  onSent?: (message: Message) => void;
  onTextChange?: (text: string) => void;
  onEmptyChange?: (isEmpty: boolean) => void;
  children: ReactNode;
};

export function ComposerProvider({
  mode, channelId, threadTs, messageId, forwardMessageId, initialText, onSent, onTextChange, onEmptyChange, children,
}: ProviderProps) {
  const [text, setText] = useState(initialText ?? '');
  const [attachments, setAttachments] = useState<Attachment[]>([]);
  const [isSending, setIsSending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [alsoSendToChannel, setAlsoSendToChannel] = useState(false);
  const [mentionQuery, setMentionQuery] = useState<string | null>(null);
  const [mentionResults, setMentionResults] = useState<User[]>([]);
  const [isEmpty, setIsEmpty] = useState(true);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    if (initialText !== undefined) setText(initialText);
  }, [initialText]);

  // Drafts are kept per channel and per thread. Edits are never drafted.
  useEffect(() => {
    if (mode === 'edit') return;
    const saved = localStorage.getItem(draftKey(mode, channelId, threadTs));
    if (saved) setText(saved);
  }, [channelId, threadTs]);

  useEffect(() => {
    if (mode === 'edit') return;
    localStorage.setItem(draftKey(mode, channelId, threadTs), text);
  }, [text]);

  useEffect(() => {
    setIsEmpty(text.trim() === '' && attachments.length === 0);
  }, [text, attachments]);

  useEffect(() => {
    onTextChange?.(text);
  }, [text]);

  useEffect(() => {
    onEmptyChange?.(isEmpty);
  }, [isEmpty]);

  async function send(scheduledFor?: Date) {
    if (isEmpty || isSending) return;
    const body = text;
    const files = attachments;
    setText('');
    setAttachments([]);
    setIsSending(true);
    try {
      let message: Message;
      if (mode === 'edit') {
        message = await updateMessage(messageId!, body);
      } else if (mode === 'thread') {
        message = await postMessage({
          channelId, threadTs, text: body, attachments: files, alsoSendToChannel,
          scheduledFor: scheduledFor?.toISOString(),
        });
        setAlsoSendToChannel(false);
      } else {
        message = await postMessage({
          channelId, text: body, attachments: files, forwardMessageId,
          scheduledFor: scheduledFor?.toISOString(),
        });
      }
      if (mode !== 'edit') localStorage.removeItem(draftKey(mode, channelId, threadTs));
      onSent?.(message);
    } catch (e) {
      console.error('send failed', e);
    }
    setIsSending(false);
  }

  return (
    <ComposerContext.Provider
      value={{
        mode, channelId, threadTs, messageId,
        text, setText, attachments, setAttachments, isSending, setIsSending, error, setError,
        alsoSendToChannel, setAlsoSendToChannel, mentionQuery, setMentionQuery, mentionResults, setMentionResults,
        isEmpty, textareaRef, send,
      }}
    >
      {children}
    </ComposerContext.Provider>
  );
}
