import { useEffect, useState } from 'react';
import { getRecipe, type Recipe } from '../api';

export function useRecipe(recipeId: string) {
  const [attempt, setAttempt] = useState(0);
  const [recipe, setRecipe] = useState<Recipe>();
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    let ignore = false;
    getRecipe(recipeId).then(
      loaded => { if (!ignore) setRecipe(loaded); },
      () => { if (!ignore) setFailed(true); },
    );
    return () => { ignore = true; };
  }, [recipeId, attempt]);

  function retry() {
    setFailed(false);
    setAttempt(current => current + 1);
  }

  return { recipe, failed, retry };
}
