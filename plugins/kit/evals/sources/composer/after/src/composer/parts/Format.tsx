import { IconButton } from '../../ui/IconButton';
import { useComposer } from '../ComposerContext';

export function Format() {
  const wrapSelection = useComposer((state) => state.wrapSelection);
  return (
    <>
      <IconButton icon="bold" aria-label="Bold" onClick={() => wrapSelection('**')} />
      <IconButton icon="italic" aria-label="Italic" onClick={() => wrapSelection('_')} />
      <IconButton icon="code" aria-label="Code" onClick={() => wrapSelection('`')} />
    </>
  );
}
