import type { ReactNode } from 'react';
import { submitSuggestion, type Recipe, type RecipeDraft } from '../../api';
import { RecipeFormContext } from '../form/RecipeFormContext';
import { useRecipeFormState } from '../form/useRecipeFormState';

type Props = { recipe: Recipe; note: string; onSent: () => void; children: ReactNode };

export function SuggestChangeProvider({ recipe, note, onSent, children }: Props) {
  const { title, ingredients, steps } = recipe;
  const initial = { title, ingredients, steps };

  async function submit({ ingredients, steps }: RecipeDraft) {
    await submitSuggestion(recipe.id, { ingredients, steps, note });
    onSent();
  }

  const form = useRecipeFormState({
    initial, submit,
    canSubmit: draft => note.trim() !== '' && JSON.stringify(draft) !== JSON.stringify(initial),
  });
  return <RecipeFormContext.Provider value={form}>{children}</RecipeFormContext.Provider>;
}
