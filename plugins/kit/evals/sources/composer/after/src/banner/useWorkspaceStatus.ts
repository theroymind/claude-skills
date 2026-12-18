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
    let lastStarted = 0;
    let lastShown = 0;

    function load() {
      const poll = ++lastStarted;

      // A slow answer is useful until a newer poll has already answered.
      function publish(next: WorkspaceStatusState) {
        if (!isCurrent || poll < lastShown) return;
        lastShown = poll;
        setState(next);
      }

      getWorkspaceStatus().then(
        (workspace) => publish({ status: 'loaded', workspace }),
        (error: Error) => publish({ status: 'failed', error }),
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
