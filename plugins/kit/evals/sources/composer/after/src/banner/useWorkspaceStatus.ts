import { useEffect, useState } from 'react';
import { getWorkspaceStatus, type WorkspaceStatus } from '../api';

export type WorkspaceStatusState =
  | { status: 'loading' }
  | { status: 'failed'; error: Error }
  | { status: 'loaded'; workspace: WorkspaceStatus };

const REFRESH_MS = 60_000;

/** The workspace's plan, incidents and maintenance, refreshed every minute. */
export function useWorkspaceStatus(): WorkspaceStatusState {
  const [state, setState] = useState<WorkspaceStatusState>({ status: 'loading' });

  useEffect(() => {
    let isCurrent = true;

    function load() {
      getWorkspaceStatus().then(
        (workspace) => isCurrent && setState({ status: 'loaded', workspace }),
        (error: Error) => isCurrent && setState({ status: 'failed', error }),
      );
    }

    load();
    const timer = setInterval(load, REFRESH_MS);
    return () => {
      isCurrent = false;
      clearInterval(timer);
    };
  }, []);

  return state;
}
