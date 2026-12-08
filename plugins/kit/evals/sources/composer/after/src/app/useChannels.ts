import { useEffect, useState } from 'react';
import { listChannels, type Channel } from '../api';

export type ChannelsState = { status: 'loading' } | { status: 'failed'; error: Error } | { status: 'loaded'; channels: Channel[] };

/** The signed-in user's channels and direct messages, loaded once. */
export function useChannels(): ChannelsState {
  const [state, setState] = useState<ChannelsState>({ status: 'loading' });

  useEffect(() => {
    let isCurrent = true;
    listChannels().then(
      (channels) => isCurrent && setState({ status: 'loaded', channels }),
      (error: Error) => isCurrent && setState({ status: 'failed', error }),
    );
    return () => {
      isCurrent = false;
    };
  }, []);

  return state;
}
