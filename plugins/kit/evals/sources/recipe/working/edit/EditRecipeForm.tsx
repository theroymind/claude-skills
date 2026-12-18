import type { Recipe } from '../../api';
import { PageHeader } from '../../ui/PageHeader';
import { IngredientList } from '../form/IngredientList';
import { StepList } from '../form/StepList';
import { SubmitButton } from '../form/SubmitButton';
import { TitleField } from '../form/TitleField';
import { EditRecipeProvider } from './EditRecipeProvider';

type Props = { recipe: Recipe; onSaved: () => void };

export function EditRecipeForm({ recipe, onSaved }: Props) {
  return (
    <EditRecipeProvider recipe={recipe} onSaved={onSaved}>
      <PageHeader><h1>Edit recipe</h1><SubmitButton>Save changes</SubmitButton></PageHeader>
      <TitleField />
      <IngredientList />
      <StepList />
    </EditRecipeProvider>
  );
}
