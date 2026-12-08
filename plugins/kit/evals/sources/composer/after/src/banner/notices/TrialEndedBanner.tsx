import { Banner } from '../../ui/Banner';
import { Button } from '../../ui/Button';

type Props = { canUpgrade: boolean; onUpgrade: () => void };

export function TrialEndedBanner({ canUpgrade, onUpgrade }: Props) {
  return (
    <Banner tone="danger">
      Your trial has ended.
      {canUpgrade ? <Button size="sm" onClick={onUpgrade}>Upgrade</Button> : 'Ask a workspace admin to upgrade.'}
    </Banner>
  );
}
