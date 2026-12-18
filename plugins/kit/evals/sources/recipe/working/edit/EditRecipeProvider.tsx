import type { ReactNode } from 'react';
import { updateRecipe, type Recipe, type RecipeDraft } from '../../api';
import { RecipeFormContext } from '../form/RecipeFormContext';
import { useRecipeFormState } from '../form/useRecipeFormState';

type Props = { recipe: Recipe; onSaved: () => void; children: ReactNode };

export function EditRecipeProvider({ recipe, onSaved, children }: Props) {
  const { title, ingredients, steps } = recipe;
  const initial = { title, ingredients, steps };

  async function submit(draft: RecipeDraft) {
    await updateRecipe(recipe.id, draft);
    onSaved();
  }

  const form = useRecipeFormState({
    initial, submit,
    canSubmit: draft => JSON.stringify(draft) !== JSON.stringify(initial),
  });
  return <RecipeFormContext.Provider value={form}>{children}</RecipeFormContext.Provider>;
}
