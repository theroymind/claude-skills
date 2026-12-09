import { IconButton } from '../../ui/IconButton';
import { useComposer } from '../ComposerContext';
import { selectCanSubmit } from '../state/selectors';

export function Send() {
  const canSubmit = useComposer(selectCanSubmit);
  const submit = useComposer((state) => state.submit);
  return <IconButton icon="send" aria-label="Send" disabled={!canSubmit} onClick={() => void submit()} />;
}
