import { IconButton } from '../../ui/IconButton';
import { useComposer } from '../ComposerContext';

export function Mention() {
  const insert = useComposer((state) => state.insert);
  return <IconButton icon="mention" aria-label="Mention someone" onClick={() => insert('@')} />;
}
