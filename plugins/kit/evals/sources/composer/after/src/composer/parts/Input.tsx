import type { KeyboardEvent } from 'react';
import { useComposer } from '../ComposerContext';

type Props = {
  placeholder?: string;
  autoFocus?: boolean;
  /** Runs before Enter submits. Call `preventDefault` to stop that. */
  onKeyDown?: (event: KeyboardEvent<HTMLTextAreaElement>) => void;
};

export function Input({ placeholder, autoFocus, onKeyDown }: Props) {
  const text = useComposer((state) => state.text);
  const inputRef = useComposer((state) => state.inputRef);
  const change = useComposer((state) => state.change);
  const handleKey = useComposer((state) => state.handleKey);
  const submit = useComposer((state) => state.submit);

  function handleKeyDown(event: KeyboardEvent<HTMLTextAreaElement>) {
    if (handleKey(event)) return;
    onKeyDown?.(event);
    if (event.defaultPrevented || event.key !== 'Enter' || event.shiftKey) return;
    event.preventDefault();
    void submit();
  }

  return (
    <textarea
      ref={inputRef}
      className="composer-input"
      value={text}
      placeholder={placeholder}
      autoFocus={autoFocus}
      onChange={(event) => change(event.target.value)}
      onKeyDown={handleKeyDown}
    />
  );
}
