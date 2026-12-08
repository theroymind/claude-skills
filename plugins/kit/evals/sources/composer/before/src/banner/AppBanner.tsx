import { useEffect, useState } from 'react';
import { getWorkspaceStatus, type User, type WorkspaceStatus } from '../api';

type Props = {
  currentUser: User;
  isOnline: boolean;
  isReconnecting: boolean;
  onRetryConnection: () => void;
  onUpgrade: () => void;
};

const DAY = 24 * 60 * 60 * 1000;

export function AppBanner({ currentUser, isOnline, isReconnecting, onRetryConnection, onUpgrade }: Props) {
  const [status, setStatus] = useState<WorkspaceStatus | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [daysLeft, setDaysLeft] = useState(0);
  const [dismissedIncidentId, setDismissedIncidentId] = useState<string | null>(null);
  const [isTrialDismissed, setIsTrialDismissed] = useState(false);

  useEffect(() => {
    function load() {
      getWorkspaceStatus()
        .then((loaded) => setStatus(loaded))
        .catch(() => setStatus(null))
        .finally(() => setIsLoading(false));
    }
    load();
    const timer = setInterval(load, 60_000);
    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    if (status?.trialEndsAt) {
      setDaysLeft(Math.ceil((new Date(status.trialEndsAt).getTime() - Date.now()) / DAY));
    }
  }, [status]);

  if (isLoading) return null;

  return !isOnline ? (
    <div role="status" style={{ background: '#e01e5a', color: '#fff', padding: '8px 16px', display: 'flex', gap: 12 }}>
      <span>
        {isReconnecting ? 'Reconnecting…' : "You're offline. Messages will send when you're back."}
      </span>
      {!isReconnecting && (
        <button type="button" onClick={onRetryConnection}>
          Retry
        </button>
      )}
    </div>
  ) : status?.incident && status.incident.id !== dismissedIncidentId ? (
    <div role="status" style={{ background: '#ecb22e', color: '#1d1c1d', padding: '8px 16px', display: 'flex', gap: 12 }}>
      <span>{status.incident.summary}</span>
      <a href={status.incident.url}>Status page</a>
      <button type="button" onClick={() => setDismissedIncidentId(status.incident!.id)}>
        ✕
      </button>
    </div>
  ) : status?.isReadOnly ? (
    <div role="status" style={{ background: '#ecb22e', color: '#1d1c1d', padding: '8px 16px', display: 'flex', gap: 12 }}>
      <span>The workspace is read-only during maintenance.</span>
    </div>
  ) : status?.maintenanceAt ? (
    <div role="status" style={{ background: '#1264a3', color: '#fff', padding: '8px 16px', display: 'flex', gap: 12 }}>
      <span>Scheduled maintenance at {new Date(status.maintenanceAt).toLocaleTimeString()}.</span>
    </div>
  ) : status?.plan !== 'paid' && daysLeft <= 0 ? (
    <div role="status" style={{ background: '#e01e5a', color: '#fff', padding: '8px 16px', display: 'flex', gap: 12 }}>
      <span>Your trial has ended.</span>
      {currentUser.role === 'admin' ? (
        <button type="button" onClick={onUpgrade}>
          Upgrade
        </button>
      ) : (
        <span>Ask a workspace admin to upgrade.</span>
      )}
    </div>
  ) : status?.plan === 'trial' && daysLeft <= 7 && !isTrialDismissed ? (
    <div role="status" style={{ background: '#1264a3', color: '#fff', padding: '8px 16px', display: 'flex', gap: 12 }}>
      <span>
        {daysLeft} {daysLeft === 1 ? 'day' : 'days'} left in your trial.
      </span>
      {currentUser.role === 'admin' && (
        <button type="button" onClick={onUpgrade}>
          Upgrade
        </button>
      )}
      <button type="button" onClick={() => setIsTrialDismissed(true)}>
        ✕
      </button>
    </div>
  ) : null;
}
