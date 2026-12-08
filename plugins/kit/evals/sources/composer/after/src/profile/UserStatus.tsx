import type { User } from '../api';

export function UserStatus({ user }: { user: User }) {
  if (!user.statusEmoji && !user.statusText) return null;

  return (
    <span className="user-status">
      {user.statusEmoji} {user.statusText}
    </span>
  );
}
