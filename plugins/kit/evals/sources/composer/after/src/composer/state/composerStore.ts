import { createRef, type KeyboardEvent, type RefObject } from 'react';
import { createStore, type StoreApi } from 'zustand';
import { uploadFile, type Attachment } from '../../api';
import { selectCanSubmit } from './selectors';

export type Draft = { text: string; attachments: Attachment[] };

/** Handles a key pressed in the input. Returns true when it used the key, so nothing else should. */
export type KeyInterceptor = (event: KeyboardEvent<HTMLTextAreaElement>) => boolean;

/** What a surface supplies. Everything else about the composer is the same on every surface. */
export type ComposerOptions = {
  /** Sends the draft. Rejecting keeps the draft and shows an error. */
  submit: (draft: Draft & { scheduledFor?: Date }) => Promise<void>;
  initialText?: string;
  /** Whether the draft may be submitted. Defaults to `hasContent`. */
  canSubmit?: (draft: Draft) => boolean;
  /** Called when the user changes the text, not when a draft is restored or a send clears it. */
  onEdit?: () => void;
};

export type ComposerState = Draft & {
  isSending: boolean;
  error: string | null;
  inputRef: RefObject<HTMLTextAreaElement | null>;
  accepts: (draft: Draft) => boolean;
  change: (text: string) => void;
  insert: (value: string) => void;
  wrapSelection: (marker: string) => void;
  completeMention: (handle: string) => void;
  focus: () => void;
  attach: (files: FileList) => void;
  removeAttachment: (id: string) => void;
  submit: (scheduledFor?: Date) => Promise<void>;
  fail: (error: string) => void;
  dismissError: () => void;
  interceptKeys: (interceptor: KeyInterceptor) => () => void;
  handleKey: KeyInterceptor;
};

export type ComposerStore = StoreApi<ComposerState>;

const MAX_FILE_SIZE = 25 * 1024 * 1024;

/** Text, or a file that finished uploading. A failed or unfinished upload is nothing to send. */
export function hasContent(draft: Draft) {
  return draft.text.trim() !== '' || draft.attachments.some((item) => item.url !== undefined);
}

/** `options` is a getter so the store always calls the surface's latest `submit`. */
export function createComposerStore(options: () => ComposerOptions): ComposerStore {
  const interceptors = new Set<KeyInterceptor>();
  const uploads = new Map<string, AbortController>();

  return createStore<ComposerState>((set, get) => {
    function patchAttachment(id: string, change: Partial<Attachment>) {
      set({ attachments: get().attachments.map((item) => (item.id === id ? { ...item, ...change } : item)) });
    }

    function edit(text: string) {
      set({ text });
      options().onEdit?.();
    }

    function replaceSelection(build: (selected: string) => string) {
      const input = get().inputRef.current;
      if (!input) {
        edit(get().text + build(''));
        return;
      }
      // Edit the element first so the caret stays after the inserted text, then copy its value into the store.
      const selected = input.value.slice(input.selectionStart, input.selectionEnd);
      input.setRangeText(build(selected), input.selectionStart, input.selectionEnd, 'end');
      edit(input.value);
      input.focus();
    }

    return {
      text: options().initialText ?? '',
      attachments: [],
      isSending: false,
      error: null,
      inputRef: createRef<HTMLTextAreaElement>(),
      accepts: (draft) => (options().canSubmit ?? hasContent)(draft),

      change: edit,
      insert: (value) => replaceSelection(() => value),
      wrapSelection: (marker) => replaceSelection((selected) => marker + selected + marker),
      completeMention: (handle) => edit(get().text.replace(/@(\w*)$/, `@${handle} `)),
      focus: () => get().inputRef.current?.focus(),

      attach: (files) => {
        for (const file of Array.from(files)) {
          if (file.size > MAX_FILE_SIZE) {
            set({ error: `${file.name} is larger than 25 MB` });
            continue;
          }
          const id = crypto.randomUUID();
          set({ attachments: [...get().attachments, { id, name: file.name, size: file.size, progress: 0 }] });
          const upload = new AbortController();
          uploads.set(id, upload);
          uploadFile(file, (progress) => patchAttachment(id, { progress }), upload.signal)
            .then(
              ({ url }) => patchAttachment(id, { url, progress: 1 }),
              () => patchAttachment(id, { error: 'Upload failed' }),
            )
            .finally(() => uploads.delete(id));
        }
      },
      removeAttachment: (id) => {
        uploads.get(id)?.abort();
        set({ attachments: get().attachments.filter((item) => item.id !== id) });
      },

      submit: async (scheduledFor) => {
        const state = get();
        if (!selectCanSubmit(state)) return;
        set({ isSending: true, error: null });
        try {
          const uploaded = state.attachments.filter((item) => item.url !== undefined);
          await options().submit({ text: state.text, attachments: uploaded, scheduledFor });
          // Clear only what was sent: text typed or files added during the request stay, and so do failed uploads.
          const sentIds = new Set(uploaded.map((item) => item.id));
          set((current) => ({
            text: current.text === state.text ? '' : current.text,
            attachments: current.attachments.filter((item) => !sentIds.has(item.id)),
          }));
        } catch {
          set({ error: "Couldn't send. Your message is still here." });
        } finally {
          set({ isSending: false });
        }
      },
      fail: (error) => set({ error }),
      dismissError: () => set({ error: null }),

      interceptKeys: (interceptor) => {
        interceptors.add(interceptor);
        return () => interceptors.delete(interceptor);
      },
      handleKey: (event) => [...interceptors].some((interceptor) => interceptor(event)),
    };
  });
}
