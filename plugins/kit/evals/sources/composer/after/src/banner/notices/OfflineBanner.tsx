import { Banner } from '../../ui/Banner';
import { Button } from '../../ui/Button';

type Props = { isReconnecting: boolean; onRetry: () => void };

export function OfflineBanner({ isReconnecting, onRetry }: Props) {
  if (isReconnecting) return <Banner tone="danger">Reconnecting…</Banner>;

  return (
    <Banner tone="danger">
      You're offline. Messages will send when you're back.
      <Button size="sm" onClick={onRetry}>Retry</Button>
    </Banner>
  );
}
