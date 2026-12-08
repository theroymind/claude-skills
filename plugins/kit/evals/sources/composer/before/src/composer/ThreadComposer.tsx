import { forwardRef } from 'react';
import { MessageComposer, type ComposerHandle, type MessageComposerProps } from './MessageComposer';

type Props = Omit<MessageComposerProps, 'mode' | 'threadTs'> & { threadTs: string; isBroadcastAllowed?: boolean };

export const ThreadComposer = forwardRef<ComposerHandle, Props>(function ThreadComposer(
  { isBroadcastAllowed = true, ...rest },
  ref,
) {
  return (
    <MessageComposer
      ref={ref}
      mode="thread"
      compact
      showSchedule={false}
      showAlsoSendToChannel={isBroadcastAllowed}
      {...rest}
    />
  );
});
