import { useRef } from 'react';
import { sendTyping } from '../../api';

const INTERVAL = 3000;

/**
 * Returns a function that tells the channel, or one of its threads, that the user is typing, at most once per
 * interval. Pass it to the composer store as `onEdit`.
 */
export function useTypingSignal(channelId: string, threadTs?: string) {
  const lastSentAt = useRef(0);

  return () => {
    if (Date.now() - lastSentAt.current < INTERVAL) return;
    lastSentAt.current = Date.now();
    sendTyping(channelId, threadTs);
  };
}
