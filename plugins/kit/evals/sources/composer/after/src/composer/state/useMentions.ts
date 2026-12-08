import { useEffect, useState } from 'react';
import { searchUsers, type User } from '../../api';

const SEARCH_DELAY = 150;

/** Channel members matching the `@name` being typed. `query` is null when none is being typed. */
export function useMentions(query: string | null, channelId: string) {
  const [found, setFound] = useState<{ query: string; users: User[] } | null>(null);
  const [dismissedQuery, setDismissedQuery] = useState<string | null>(null);
  const [activeIndex, setActiveIndex] = useState(0);
  const [previousQuery, setPreviousQuery] = useState(query);

  // A dismissal lasts only while the same `@name` stands: typing on brings suggestions back.
  if (query !== previousQuery) {
    setPreviousQuery(query);
    setDismissedQuery(null);
  }

  useEffect(() => {
    if (query === null) return;
    let isCurrent = true;
    const timer = setTimeout(() => {
      searchUsers(query, channelId).then(
        (users) => {
          if (!isCurrent) return;
          setFound({ query, users });
          setActiveIndex(0);
        },
        () => isCurrent && setFound({ query, users: [] }),
      );
    }, SEARCH_DELAY);
    return () => {
      isCurrent = false;
      clearTimeout(timer);
    };
  }, [query, channelId]);

  const users = found && found.query === query && query !== dismissedQuery ? found.users : [];

  return {
    users,
    activeIndex,
    move: (step: number) => setActiveIndex((activeIndex + step + users.length) % users.length),
    dismiss: () => setDismissedQuery(query),
  };
}
