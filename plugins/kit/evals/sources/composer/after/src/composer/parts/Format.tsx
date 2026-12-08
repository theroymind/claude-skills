import { IconButton } from '../../ui/IconButton';
import { useComposer } from '../ComposerContext';

export function Format() {
  const wrapSelection = useComposer((state) => state.wrapSelection);
  return (
    <>
      <IconButton icon="bold" label="Bold" onClick={() => wrapSelection('**')} />
      <IconButton icon="italic" label="Italic" onClick={() => wrapSelection('_')} />
      <IconButton icon="code" label="Code" onClick={() => wrapSelection('`')} />
    </>
  );
}
