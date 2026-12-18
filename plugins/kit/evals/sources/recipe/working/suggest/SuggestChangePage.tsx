import { useRecipe } from '../useRecipe';
import { SuggestChangeForm } from './SuggestChangeForm';

type Props = { recipeId: string; onSent: () => void };

export function SuggestChangePage({ recipeId, onSent }: Props) {
  const { recipe, failed, retry } = useRecipe(recipeId);
  if (failed) return <p role="alert">Load failed <button onClick={retry}>Retry</button></p>;
  if (!recipe) return <p>Loading recipe…</p>;
  return <SuggestChangeForm recipe={recipe} onSent={onSent} />;
}
