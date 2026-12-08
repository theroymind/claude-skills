import { useCallback, useEffect, useState } from 'react';
import { listMessages, type Message } from '../api';

type State = { status: 'loading' } | { status: 'failed'; error: Error } | { status: 'loaded'; messages: Message[] };

export function useMessages(channelId: string, threadTs?: string) {
  const [state, setState] = useState<State>({ status: 'loading' });

  useEffect(() => {
    let isCurrent = true;
    setState({ status: 'loading' });
    listMessages(channelId, threadTs).then(
      (messages) => isCurrent && setState({ status: 'loaded', messages }),
      (error: Error) => isCurrent && setState({ status: 'failed', error }),
    );
    return () => {
      isCurrent = false;
    };
  }, [channelId, threadTs]);

  const upsert = useCallback((message: Message) => {
    setState((current) => {
      if (current.status !== 'loaded') return current;
      const exists = current.messages.some((item) => item.id === message.id);
      const messages = exists
        ? current.messages.map((item) => (item.id === message.id ? message : item))
        : [...current.messages, message];
      return { status: 'loaded', messages };
    });
  }, []);

  return { state, upsert };
}
