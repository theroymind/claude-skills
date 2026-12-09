import { useRef, type ChangeEvent } from 'react';
import { IconButton } from '../../ui/IconButton';
import { useComposer } from '../ComposerContext';

export function Attach() {
  const attach = useComposer((state) => state.attach);
  const fileInput = useRef<HTMLInputElement>(null);

  function attachChosen(event: ChangeEvent<HTMLInputElement>) {
    if (event.target.files) attach(event.target.files);
    event.target.value = '';
  }

  return (
    <>
      <IconButton icon="attach" aria-label="Attach a file" onClick={() => fileInput.current?.click()} />
      <input ref={fileInput} type="file" multiple hidden onChange={attachChosen} />
    </>
  );
}
