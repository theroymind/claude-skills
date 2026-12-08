import { useEffect } from 'react';
import { sendTyping } from '../api';
import type { ComposerMode } from './ComposerContext';

export function useTyping(mode: ComposerMode, channelId: string, threadTs: string | undefined, text: string) {
  useEffect(() => {
    if (mode === 'edit' || text === '') return;
    sendTyping(channelId, mode === 'thread' ? threadTs : undefined);
  }, [text]);
}
