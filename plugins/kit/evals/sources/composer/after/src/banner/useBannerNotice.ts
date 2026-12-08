import { useState } from 'react';
import { useConnection } from '../app/useConnection';
import { useCurrentUser } from '../app/CurrentUserContext';
import { pickBanner } from './pickBanner';
import { useWorkspaceStatus } from './useWorkspaceStatus';

/** The one notice the workspace banner should show right now, and the actions its buttons need. */
export function useBannerNotice() {
  const connection = useConnection();
  const status = useWorkspaceStatus();
  const { role } = useCurrentUser();
  const [dismissedIncidentId, setDismissedIncidentId] = useState<string | null>(null);
  const [isTrialDismissed, setIsTrialDismissed] = useState(false);

  const notice = pickBanner({
    connection,
    status,
    role,
    dismissed: { incidentId: dismissedIncidentId, isTrialDismissed },
    now: new Date(),
  });

  return {
    notice,
    retryConnection: connection.retry,
    dismissIncident: setDismissedIncidentId,
    dismissTrial: () => setIsTrialDismissed(true),
  };
}
