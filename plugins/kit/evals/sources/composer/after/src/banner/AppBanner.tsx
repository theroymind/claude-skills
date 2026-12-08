import { IncidentBanner } from './notices/IncidentBanner';
import { MaintenanceBanner } from './notices/MaintenanceBanner';
import { OfflineBanner } from './notices/OfflineBanner';
import { ReadOnlyBanner } from './notices/ReadOnlyBanner';
import { StatusUnknownBanner } from './notices/StatusUnknownBanner';
import { TrialEndedBanner } from './notices/TrialEndedBanner';
import { TrialEndingBanner } from './notices/TrialEndingBanner';
import { useBannerNotice } from './useBannerNotice';

type Props = { onUpgrade: () => void };

/** The workspace-wide banner: connection, incidents, maintenance and trial, one at a time. */
export function AppBanner({ onUpgrade }: Props) {
  const { notice, retryConnection, dismissIncident, dismissTrial } = useBannerNotice();
  if (!notice) return null;

  switch (notice.kind) {
    case 'offline':
      return <OfflineBanner isReconnecting={notice.isReconnecting} onRetry={retryConnection} />;
    case 'statusUnknown':
      return <StatusUnknownBanner />;
    case 'incident':
      return <IncidentBanner incident={notice.incident} onDismiss={() => dismissIncident(notice.incident.id)} />;
    case 'readOnly':
      return <ReadOnlyBanner />;
    case 'maintenance':
      return <MaintenanceBanner at={notice.at} />;
    case 'trialEnded':
      return <TrialEndedBanner canUpgrade={notice.canUpgrade} onUpgrade={onUpgrade} />;
    case 'trialEnding':
      return (
        <TrialEndingBanner
          daysLeft={notice.daysLeft}
          canUpgrade={notice.canUpgrade}
          onUpgrade={onUpgrade}
          onDismiss={dismissTrial}
        />
      );
  }
}
