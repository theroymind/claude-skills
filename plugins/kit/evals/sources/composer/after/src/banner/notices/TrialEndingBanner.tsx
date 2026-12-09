import { Banner } from '../../ui/Banner';
import { Button } from '../../ui/Button';
import { IconButton } from '../../ui/IconButton';

type Props = { daysLeft: number; canUpgrade: boolean; onUpgrade: () => void; onDismiss: () => void };

export function TrialEndingBanner({ daysLeft, canUpgrade, onUpgrade, onDismiss }: Props) {
  return (
    <Banner tone="info">
      {daysLeft} {daysLeft === 1 ? 'day' : 'days'} left in your trial.
      {canUpgrade && <Button size="sm" onClick={onUpgrade}>Upgrade</Button>}
      <IconButton icon="close" aria-label="Dismiss" onClick={onDismiss} />
    </Banner>
  );
}
