import type { User } from '../api';
import { UserAvatar } from '../profile/UserAvatar';
import { UserStatus } from '../profile/UserStatus';
import { Button } from '../ui/Button';
import { Card } from '../ui/Card';
import { CardActions } from '../ui/CardActions';
import { CardBody } from '../ui/CardBody';

type Props = { recipient: User; onStartCall: () => void };

export function RecipientCard({ recipient, onStartCall }: Props) {
  return (
    <Card size="lg">
      <UserAvatar user={recipient} />
      <CardBody>
        <strong>{recipient.name}</strong>
        {recipient.title && <span>{recipient.title}</span>}
        <UserStatus user={recipient} />
      </CardBody>
      <CardActions>
        <Button size="sm" onClick={onStartCall}>Call</Button>
      </CardActions>
    </Card>
  );
}
