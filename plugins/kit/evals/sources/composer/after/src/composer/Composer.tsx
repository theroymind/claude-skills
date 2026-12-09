import type { ReactNode } from 'react';
import { IconButton } from '../ui/IconButton';
import { useComposer } from './ComposerContext';
import { Actions } from './parts/Actions';
import { Attach } from './parts/Attach';
import { Attachments } from './parts/Attachments';
import { Emoji } from './parts/Emoji';
import { Format } from './parts/Format';
import { Input } from './parts/Input';
import { Mention } from './parts/Mention';
import { MentionSuggestions } from './parts/MentionSuggestions';
import { Schedule } from './parts/Schedule';
import { Send } from './parts/Send';
import { Submit } from './parts/Submit';
import { Toolbar } from './parts/Toolbar';

type Props = { size?: 'sm' | 'md'; children: ReactNode };

function ComposerRoot({ size = 'md', children }: Props) {
  const error = useComposer((state) => state.error);
  const dismissError = useComposer((state) => state.dismissError);
  return (
    <div className={`composer composer-${size}`}>
      {error && (
        <p role="alert" className="composer-error">
          {error}
          <IconButton icon="close" aria-label="Dismiss" onClick={dismissError} />
        </p>
      )}
      {children}
    </div>
  );
}

/**
 * The message composer. Render it inside a surface's composer provider and place the parts the surface needs:
 *
 *   <Composer>
 *     <Composer.Input placeholder="Reply…" />
 *     <Composer.Toolbar><Composer.Emoji /></Composer.Toolbar>
 *     <Composer.Actions><Composer.Send /></Composer.Actions>
 *   </Composer>
 */
export const Composer = Object.assign(ComposerRoot, {
  Input, MentionSuggestions, Attachments, Toolbar, Format, Emoji, Mention, Attach, Actions, Send, Submit, Schedule,
});
