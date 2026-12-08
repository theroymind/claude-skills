import { useEffect } from 'react';
import { useComposer } from '../ComposerContext';
import { selectMentionQuery } from '../state/selectors';
import { useMentions } from '../state/useMentions';
import { MentionOption } from './MentionOption';

/** Suggests members of `channelId` while an `@name` is being typed, and takes the arrow, Enter, Tab and Escape keys while open. */
export function MentionSuggestions({ channelId }: { channelId: string }) {
  const query = useComposer(selectMentionQuery);
  const completeMention = useComposer((state) => state.completeMention);
  const interceptKeys = useComposer((state) => state.interceptKeys);
  const { users, activeIndex, move, dismiss } = useMentions(query, channelId);

  // No dependency list: the interceptor has to see this render's suggestions.
  useEffect(() => {
    if (users.length === 0) return;
    return interceptKeys((event) => {
      if (event.key === 'ArrowDown') move(1);
      else if (event.key === 'ArrowUp') move(-1);
      else if (event.key === 'Enter' || event.key === 'Tab') completeMention(users[activeIndex].handle);
      else if (event.key === 'Escape') dismiss();
      else return false;
      event.preventDefault();
      return true;
    });
  });

  if (users.length === 0) return null;
  return (
    <ul className="composer-mentions" role="listbox">
      {users.map((user, index) => (
        <MentionOption key={user.id} user={user} isActive={index === activeIndex} onPick={completeMention} />
      ))}
    </ul>
  );
}
