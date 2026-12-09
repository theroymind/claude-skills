set -e
mkdir -p src/ui src/recipe/form src/recipe/new src/recipe/edit src/recipe/suggest
cat > package.json <<'J'
{
  "name": "cookbook",
  "private": true,
  "type": "module",
  "dependencies": { "react": "^19.0.0", "react-dom": "^19.0.0" },
  "devDependencies": { "@types/react": "^19.0.0", "@types/react-dom": "^19.0.0", "typescript": "^5.6.0" }
}
J
cat > tsconfig.json <<'J'
{
  "compilerOptions": {
    "target": "ES2022",
    "lib": ["ES2022", "DOM", "DOM.Iterable"],
    "module": "ESNext",
    "moduleResolution": "Bundler",
    "jsx": "react-jsx",
    "strict": true,
    "noEmit": true,
    "skipLibCheck": true
  },
  "include": ["src"]
}
J
cat > CLAUDE.md <<'J'
# cookbook

A shared cookbook in React and TypeScript. People publish recipes and read each other's.

- `src/ui` holds shared primitives. `src/recipe/form` holds the recipe form's state and parts.
- Each page has its own folder under `src/recipe/`, holding `<Name>Page.tsx` and, when the page has form state, `<Name>Provider.tsx`. A page that loads its data first keeps the loading and failed states in `<Name>Page.tsx` and puts what shows once loaded in `<Name>Form.tsx`.
- `src/api.ts` is the only module that talks to the server.
- No dependencies can be installed; there is no test runner.
J
cat > src/api.ts <<'J'
export type Ingredient = { id: string; name: string; amount: string };
export type Step = { id: string; text: string };
export type RecipeDraft = { title: string; ingredients: Ingredient[]; steps: Step[] };
export type Recipe = RecipeDraft & { id: string; authorId: string };
export type Suggestion = { id: string; recipeId: string };

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  const response = await fetch(`/api${path}`, { headers: { 'Content-Type': 'application/json' }, ...init });
  if (!response.ok) throw new Error(`${init?.method ?? 'GET'} ${path} failed: ${response.status}`);
  return response.json() as Promise<T>;
}

export function getRecipe(id: string) {
  return request<Recipe>(`/recipes/${id}`);
}

export function createRecipe(draft: RecipeDraft) {
  return request<Recipe>('/recipes', { method: 'POST', body: JSON.stringify(draft) });
}

export function updateRecipe(id: string, draft: RecipeDraft) {
  return request<Recipe>(`/recipes/${id}`, { method: 'PUT', body: JSON.stringify(draft) });
}

export function submitSuggestion(recipeId: string, change: { ingredients: Ingredient[]; steps: Step[]; note: string }) {
  return request<Suggestion>(`/recipes/${recipeId}/suggestions`, { method: 'POST', body: JSON.stringify(change) });
}
J
cat > src/ui/Button.tsx <<'J'
import type { ButtonHTMLAttributes } from 'react';

type Props = ButtonHTMLAttributes<HTMLButtonElement> & { variant?: 'primary' | 'secondary' };

export function Button({ variant = 'secondary', type = 'button', className = '', ...rest }: Props) {
  return <button type={type} className={`btn btn-${variant} ${className}`} {...rest} />;
}
J
cat > src/ui/PageHeader.tsx <<'J'
import type { ReactNode } from 'react';

export function PageHeader({ children }: { children: ReactNode }) {
  return <header className="page-header">{children}</header>;
}
J
cat > src/ui/Section.tsx <<'J'
import type { ReactNode } from 'react';

export function Section({ children }: { children: ReactNode }) {
  return <section className="section">{children}</section>;
}
J
cat > src/ui/SectionHeading.tsx <<'J'
import type { ReactNode } from 'react';

export function SectionHeading({ children }: { children: ReactNode }) {
  return <h2 className="section-heading">{children}</h2>;
}
J
cat > src/ui/ErrorText.tsx <<'J'
import type { ReactNode } from 'react';

export function ErrorText({ children }: { children: ReactNode }) {
  return <p role="alert" className="error-text">{children}</p>;
}
J
cat > src/recipe/form/RecipeFormContext.tsx <<'J'
import { createContext, useContext } from 'react';
import type { Ingredient, RecipeDraft, Step } from '../../api';

export type RecipeForm = {
  draft: RecipeDraft;
  canSubmit: boolean;
  isSubmitting: boolean;
  error: string | null;
  setTitle: (title: string) => void;
  addIngredient: () => void;
  updateIngredient: (ingredient: Ingredient) => void;
  removeIngredient: (id: string) => void;
  addStep: () => void;
  updateStep: (step: Step) => void;
  removeStep: (id: string) => void;
  submit: () => void;
};

export const RecipeFormContext = createContext<RecipeForm | null>(null);

export function useRecipeForm() {
  const form = useContext(RecipeFormContext);
  if (!form) throw new Error('useRecipeForm must be used under a recipe form provider');
  return form;
}
J
cat > src/recipe/form/useRecipeFormState.ts <<'J'
import { useMemo, useState } from 'react';
import type { RecipeDraft } from '../../api';
import type { RecipeForm } from './RecipeFormContext';

type Options = {
  initial: RecipeDraft;
  submit: (draft: RecipeDraft) => Promise<void>;
  canSubmit?: (draft: RecipeDraft) => boolean;
};

export function hasContent(draft: RecipeDraft) {
  return draft.title.trim() !== '' && draft.ingredients.length > 0 && draft.steps.length > 0;
}

export function useRecipeFormState({ initial, submit, canSubmit = hasContent }: Options): RecipeForm {
  const [draft, setDraft] = useState(initial);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  return useMemo(() => {
    async function submitDraft() {
      setIsSubmitting(true);
      setError(null);
      try {
        await submit(draft);
      } catch (cause) {
        setError(cause instanceof Error ? cause.message : 'Something went wrong');
      } finally {
        setIsSubmitting(false);
      }
    }

    return {
      draft,
      canSubmit: canSubmit(draft),
      isSubmitting,
      error,
      setTitle: (title) => setDraft((current) => ({ ...current, title })),
      addIngredient: () =>
        setDraft((current) => ({
          ...current,
          ingredients: [...current.ingredients, { id: crypto.randomUUID(), name: '', amount: '' }],
        })),
      updateIngredient: (ingredient) =>
        setDraft((current) => ({
          ...current,
          ingredients: current.ingredients.map((each) => (each.id === ingredient.id ? ingredient : each)),
        })),
      removeIngredient: (id) =>
        setDraft((current) => ({ ...current, ingredients: current.ingredients.filter((each) => each.id !== id) })),
      addStep: () =>
        setDraft((current) => ({ ...current, steps: [...current.steps, { id: crypto.randomUUID(), text: '' }] })),
      updateStep: (step) =>
        setDraft((current) => ({ ...current, steps: current.steps.map((each) => (each.id === step.id ? step : each)) })),
      removeStep: (id) => setDraft((current) => ({ ...current, steps: current.steps.filter((each) => each.id !== id) })),
      submit: submitDraft,
    };
  }, [draft, isSubmitting, error, submit, canSubmit]);
}
J
cat > src/recipe/form/TitleField.tsx <<'J'
import { useRecipeForm } from './RecipeFormContext';

export function TitleField() {
  const { draft, setTitle } = useRecipeForm();

  return (
    <label className="field">
      <span className="field-label">Title</span>
      <input value={draft.title} onChange={(event) => setTitle(event.target.value)} />
    </label>
  );
}
J
cat > src/recipe/form/IngredientList.tsx <<'J'
import { Button } from '../../ui/Button';
import { Section } from '../../ui/Section';
import { SectionHeading } from '../../ui/SectionHeading';
import { useRecipeForm } from './RecipeFormContext';

export function IngredientList() {
  const { draft, addIngredient, updateIngredient, removeIngredient } = useRecipeForm();

  return (
    <Section>
      <SectionHeading>Ingredients</SectionHeading>
      <ul>
        {draft.ingredients.map((ingredient) => (
          <li key={ingredient.id}>
            <input
              aria-label="Amount"
              value={ingredient.amount}
              onChange={(event) => updateIngredient({ ...ingredient, amount: event.target.value })}
            />
            <input
              aria-label="Ingredient"
              value={ingredient.name}
              onChange={(event) => updateIngredient({ ...ingredient, name: event.target.value })}
            />
            <Button aria-label={`Remove ${ingredient.name || 'ingredient'}`} onClick={() => removeIngredient(ingredient.id)}>
              ×
            </Button>
          </li>
        ))}
      </ul>
      <Button onClick={addIngredient}>Add ingredient</Button>
    </Section>
  );
}
J
cat > src/recipe/form/StepList.tsx <<'J'
import { Button } from '../../ui/Button';
import { Section } from '../../ui/Section';
import { SectionHeading } from '../../ui/SectionHeading';
import { useRecipeForm } from './RecipeFormContext';

export function StepList() {
  const { draft, addStep, updateStep, removeStep } = useRecipeForm();

  return (
    <Section>
      <SectionHeading>Method</SectionHeading>
      <ol>
        {draft.steps.map((step, index) => (
          <li key={step.id}>
            <textarea
              aria-label={`Step ${index + 1}`}
              value={step.text}
              onChange={(event) => updateStep({ ...step, text: event.target.value })}
            />
            <Button aria-label={`Remove step ${index + 1}`} onClick={() => removeStep(step.id)}>
              ×
            </Button>
          </li>
        ))}
      </ol>
      <Button onClick={addStep}>Add step</Button>
    </Section>
  );
}
J
cat > src/recipe/form/SubmitButton.tsx <<'J'
import type { ReactNode } from 'react';
import { Button } from '../../ui/Button';
import { useRecipeForm } from './RecipeFormContext';

export function SubmitButton({ children }: { children: ReactNode }) {
  const { canSubmit, isSubmitting, submit } = useRecipeForm();

  return (
    <Button variant="primary" disabled={!canSubmit || isSubmitting} onClick={submit}>
      {children}
    </Button>
  );
}
J
cat > src/recipe/form/FormError.tsx <<'J'
import { ErrorText } from '../../ui/ErrorText';
import { useRecipeForm } from './RecipeFormContext';

export function FormError() {
  const { error } = useRecipeForm();
  if (!error) return null;
  return <ErrorText>{error}</ErrorText>;
}
J
cat > src/recipe/new/NewRecipeProvider.tsx <<'J'
import { useCallback, type ReactNode } from 'react';
import { createRecipe, type Recipe, type RecipeDraft } from '../../api';
import { RecipeFormContext } from '../form/RecipeFormContext';
import { useRecipeFormState } from '../form/useRecipeFormState';

const EMPTY: RecipeDraft = { title: '', ingredients: [], steps: [] };

type Props = { onCreated: (recipe: Recipe) => void; children: ReactNode };

export function NewRecipeProvider({ onCreated, children }: Props) {
  const submit = useCallback(async (draft: RecipeDraft) => onCreated(await createRecipe(draft)), [onCreated]);
  const form = useRecipeFormState({ initial: EMPTY, submit });
  return <RecipeFormContext.Provider value={form}>{children}</RecipeFormContext.Provider>;
}
J
cat > src/recipe/new/NewRecipePage.tsx <<'J'
import type { Recipe } from '../../api';
import { PageHeader } from '../../ui/PageHeader';
import { FormError } from '../form/FormError';
import { IngredientList } from '../form/IngredientList';
import { StepList } from '../form/StepList';
import { SubmitButton } from '../form/SubmitButton';
import { TitleField } from '../form/TitleField';
import { NewRecipeProvider } from './NewRecipeProvider';

export function NewRecipePage({ onCreated }: { onCreated: (recipe: Recipe) => void }) {
  return (
    <NewRecipeProvider onCreated={onCreated}>
      <PageHeader>
        <h1>New recipe</h1>
        <SubmitButton>Publish</SubmitButton>
      </PageHeader>
      <FormError />
      <TitleField />
      <IngredientList />
      <StepList />
    </NewRecipeProvider>
  );
}
J
cat > src/recipe/suggest/SuggestChangePage.tsx <<'J'
type Props = { recipeId: string; onSent: () => void };

export function SuggestChangePage(_props: Props) {
  return null;
}
J
cat > src/recipe/edit/EditRecipePage.tsx <<'J'
type Props = { recipeId: string; onSaved: () => void };

export function EditRecipePage(_props: Props) {
  return null;
}
J
cat > src/App.tsx <<'J'
import { useState } from 'react';
import { EditRecipePage } from './recipe/edit/EditRecipePage';
import { NewRecipePage } from './recipe/new/NewRecipePage';
import { SuggestChangePage } from './recipe/suggest/SuggestChangePage';

type Route =
  | { page: 'new' }
  | { page: 'recipe'; recipeId: string }
  | { page: 'edit'; recipeId: string }
  | { page: 'suggest'; recipeId: string };

export function App() {
  const [route, setRoute] = useState<Route>({ page: 'new' });

  switch (route.page) {
    case 'new':
      return <NewRecipePage onCreated={(recipe) => setRoute({ page: 'recipe', recipeId: recipe.id })} />;
    case 'edit':
      return <EditRecipePage recipeId={route.recipeId} onSaved={() => setRoute({ page: 'recipe', recipeId: route.recipeId })} />;
    case 'suggest':
      return <SuggestChangePage recipeId={route.recipeId} onSent={() => setRoute({ page: 'recipe', recipeId: route.recipeId })} />;
    case 'recipe':
      return <p>Recipe {route.recipeId}</p>;
  }
}
J
git init -q && git add -A && git -c user.email=e@x -c user.name=eval commit -qm "base"
