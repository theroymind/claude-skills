import type { User } from '../api';
import { Avatar } from '../ui/Avatar';
import { PresenceDot } from '../ui/PresenceDot';

export function UserAvatar({ user }: { user: User }) {
  return (
    <Avatar src={user.avatarUrl}>
      <PresenceDot isOnline={user.isOnline ?? false} />
    </Avatar>
  );
}
