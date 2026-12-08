import type { User } from '../../api';

type Props = { user: User; isActive: boolean; onPick: (handle: string) => void };

/** One row of `MentionSuggestions`. Not a part callers place. */
export function MentionOption({ user, isActive, onPick }: Props) {
  return (
    <li
      role="option"
      aria-selected={isActive}
      // Mouse down, not click, so the textarea keeps focus.
      onMouseDown={(event) => {
        event.preventDefault();
        onPick(user.handle);
      }}
    >
      <img src={user.avatarUrl} alt="" />
      <span>{user.name}</span>
      <span className="composer-mention-handle">@{user.handle}</span>
    </li>
  );
}
