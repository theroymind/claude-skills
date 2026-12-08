import { useCurrentUser } from '../app/CurrentUserContext';
import { UserAvatar } from '../profile/UserAvatar';
import { UserStatus } from '../profile/UserStatus';
import { Card } from '../ui/Card';
import { CardBody } from '../ui/CardBody';

export function CurrentUserCard() {
  const user = useCurrentUser();

  return (
    <Card size="sm">
      <UserAvatar user={user} />
      <CardBody>
        <strong>{user.name} (you)</strong>
        <UserStatus user={user} />
      </CardBody>
    </Card>
  );
}
