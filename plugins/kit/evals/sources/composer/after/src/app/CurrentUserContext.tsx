import { createContext, useContext } from 'react';
import type { User } from '../api';

/** The signed-in user. `App` provides it once; it doesn't change while the app runs. */
export const CurrentUserContext = createContext<User | null>(null);

/** The signed-in user, for the banner's role check, the sidebar and the "(you)" on their own card. */
export function useCurrentUser(): User {
  const user = useContext(CurrentUserContext);
  if (!user) throw new Error('useCurrentUser must be used inside App');
  return user;
}
