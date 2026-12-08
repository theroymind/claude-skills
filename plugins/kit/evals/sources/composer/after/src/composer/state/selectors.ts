import type { ComposerState } from './composerStore';

export function selectIsEmpty(state: ComposerState) {
  return state.text.trim() === '' && state.attachments.length === 0;
}

export function selectCanSubmit(state: ComposerState) {
  const isUploading = state.attachments.some((item) => item.progress < 1 && !item.error);
  return !state.isSending && !isUploading && state.accepts(state);
}

/** The `@name` being typed at the end of the text, without the `@`. Null when there is none. */
export function selectMentionQuery(state: ComposerState) {
  return /(?:^|\s)@(\w*)$/.exec(state.text)?.[1] ?? null;
}
