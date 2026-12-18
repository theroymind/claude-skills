import { useRecipe } from '../useRecipe';
import { EditRecipeForm } from './EditRecipeForm';

type Props = { recipeId: string; onSaved: () => void };

export function EditRecipePage({ recipeId, onSaved }: Props) {
  const { recipe, failed, retry } = useRecipe(recipeId);
  if (failed) return <p role="alert">Load failed <button onClick={retry}>Retry</button></p>;
  if (!recipe) return <p>Loading recipe…</p>;
  return <EditRecipeForm recipe={recipe} onSaved={onSaved} />;
}
