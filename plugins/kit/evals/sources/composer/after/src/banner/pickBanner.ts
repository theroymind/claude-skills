import type { User, WorkspaceStatus } from '../api';
import type { WorkspaceStatusState } from './useWorkspaceStatus';

export type BannerNotice =
  | { kind: 'offline'; isReconnecting: boolean }
  | { kind: 'statusUnknown' }
  | { kind: 'incident'; incident: NonNullable<WorkspaceStatus['incident']> }
  | { kind: 'readOnly' }
  | { kind: 'maintenance'; at: Date }
  | { kind: 'trialEnded'; canUpgrade: boolean }
  | { kind: 'trialEnding'; daysLeft: number; canUpgrade: boolean };

export type Dismissals = { incidentId: string | null; isTrialDismissed: boolean };

type Inputs = {
  connection: { isOnline: boolean; isReconnecting: boolean };
  status: WorkspaceStatusState;
  role: User['role'];
  dismissed: Dismissals;
  now: Date;
};

const DAY_MS = 24 * 60 * 60 * 1000;
const TRIAL_WARNING_DAYS = 7;

/** Null when the workspace is not on a trial or its end date is unknown: no date is not an ended trial. */
function daysLeftInTrial(workspace: WorkspaceStatus, now: Date) {
  if (workspace.plan !== 'trial' || !workspace.trialEndsAt) return null;
  return Math.ceil((Date.parse(workspace.trialEndsAt) - now.getTime()) / DAY_MS);
}

/** The one banner to show, highest priority first, or null. Pure: it decides, the components in `notices/` draw. */
export function pickBanner({ connection, status, role, dismissed, now }: Inputs): BannerNotice | null {
  // Nothing shows until the first status answer, the offline banner included.
  if (status.status === 'loading') return null;
  if (!connection.isOnline) return { kind: 'offline', isReconnecting: connection.isReconnecting };
  if (status.status === 'failed') return { kind: 'statusUnknown' };

  const { workspace } = status;
  const canUpgrade = role === 'admin';
  const daysLeft = daysLeftInTrial(workspace, now);

  if (workspace.incident && workspace.incident.id !== dismissed.incidentId) {
    return { kind: 'incident', incident: workspace.incident };
  }
  if (workspace.isReadOnly) return { kind: 'readOnly' };
  if (workspace.maintenanceAt) return { kind: 'maintenance', at: new Date(workspace.maintenanceAt) };
  if (daysLeft === null) return null;
  if (daysLeft <= 0) return { kind: 'trialEnded', canUpgrade };
  if (daysLeft <= TRIAL_WARNING_DAYS && !dismissed.isTrialDismissed) {
    return { kind: 'trialEnding', daysLeft, canUpgrade };
  }
  return null;
}
