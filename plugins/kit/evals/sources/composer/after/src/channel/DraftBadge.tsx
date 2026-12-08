import { useComposer } from '../composer/ComposerContext';
import { selectIsEmpty } from '../composer/state/selectors';

export function DraftBadge() {
  const isEmpty = useComposer(selectIsEmpty);
  return isEmpty ? null : <span className="badge">Draft</span>;
}
