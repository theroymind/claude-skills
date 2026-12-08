import { useEffect } from 'react';
import { subscribeToMessages } from '../../api';
import { useCurrentUser } from '../CurrentUserContext';
import type { NavigationStore } from './navigationStore';

/** Counts messages from other people as they arrive, for as long as the caller is mounted. */
export function useUnreadCounts(store: NavigationStore) {
  const currentUserId = useCurrentUser().id;

  useEffect(() => {
    return subscribeToMessages((message) => {
      if (message.authorId !== currentUserId) store.getState().receive(message.channelId);
    });
  }, [store, currentUserId]);
}
