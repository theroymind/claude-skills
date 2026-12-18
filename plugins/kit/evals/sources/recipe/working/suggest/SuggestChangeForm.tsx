import { useState } from 'react';
import type { Recipe } from '../../api';
import { PageHeader } from '../../ui/PageHeader';
import { IngredientList } from '../form/IngredientList';
import { StepList } from '../form/StepList';
import { SubmitButton } from '../form/SubmitButton';
import { SuggestChangeProvider } from './SuggestChangeProvider';

type Props = { recipe: Recipe; onSent: () => void };

export function SuggestChangeForm({ recipe, onSent }: Props) {
  const [note, setNote] = useState('');
  return (
    <SuggestChangeProvider recipe={recipe} note={note} onSent={onSent}>
      <PageHeader><h1>{recipe.title}</h1><SubmitButton>Send suggestion</SubmitButton></PageHeader>
      <IngredientList />
      <StepList />
      <label>Note<textarea value={note} onChange={event => setNote(event.target.value)} /></label>
    </SuggestChangeProvider>
  );
}
