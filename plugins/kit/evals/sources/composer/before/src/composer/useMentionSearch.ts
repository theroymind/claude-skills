import { useEffect, type Dispatch, type SetStateAction } from 'react';
import { searchUsers, type User } from '../api';

export function useMentionSearch(
  text: string,
  channelId: string,
  isDisabled: boolean,
  setMentionQuery: Dispatch<SetStateAction<string | null>>,
  setMentionResults: Dispatch<SetStateAction<User[]>>,
) {
  useEffect(() => {
    if (isDisabled) return;
    const match = /(?:^|\s)@(\w*)$/.exec(text);
    if (!match) {
      setMentionQuery(null);
      setMentionResults([]);
      return;
    }
    setMentionQuery(match[1]);
    searchUsers(match[1], channelId).then((users) => setMentionResults(users));
  }, [text]);
}
