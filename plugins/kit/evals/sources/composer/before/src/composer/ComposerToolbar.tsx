import { useRef, useState } from 'react';
import { IconButton } from '../ui/IconButton';
import { Popover } from '../ui/Popover';
import type { IconName } from '../ui/Icon';
import type { ComposerMode } from './ComposerContext';

export type ToolbarItem = { id: string; icon: IconName; label: string; onClick: () => void; isHidden?: boolean };

const EMOJI = ['😀', '😂', '🙏', '👍', '🎉', '❤️', '👀', '🔥', '✅', '🚀'];

type Props = {
  mode: ComposerMode;
  compact?: boolean;
  showFormatting?: boolean;
  showEmoji?: boolean;
  showMention?: boolean;
  showAttach?: boolean;
  extraItems?: ToolbarItem[];
  onFormat: (marker: string) => void;
  onInsert: (value: string) => void;
  onAttach: (files: FileList) => void;
};

export function ComposerToolbar({
  mode, compact, showFormatting = true, showEmoji = true, showMention = true, showAttach = true, extraItems = [],
  onFormat, onInsert, onAttach,
}: Props) {
  const [isEmojiOpen, setIsEmojiOpen] = useState(false);
  const fileInput = useRef<HTMLInputElement>(null);

  return (
    <div className={compact ? 'composer-toolbar composer-toolbar-compact' : 'composer-toolbar'}>
      {showFormatting && !compact && (
        <>
          <IconButton icon="bold" label="Bold" onClick={() => onFormat('**')} />
          <IconButton icon="italic" label="Italic" onClick={() => onFormat('_')} />
          <IconButton icon="code" label="Code" onClick={() => onFormat('`')} />
          <span className="composer-toolbar-divider" />
        </>
      )}
      {showEmoji && (
        <>
          <div className="icon-btn" onClick={() => setIsEmojiOpen(!isEmojiOpen)}>
            <span className="icon icon-emoji" />
          </div>
          <Popover isOpen={isEmojiOpen} onClose={() => setIsEmojiOpen(false)}>
            <div className="emoji-grid">
              {EMOJI.map((emoji, i) => (
                <button
                  key={i}
                  type="button"
                  onClick={() => {
                    onInsert(emoji);
                    setIsEmojiOpen(false);
                  }}
                >
                  {emoji}
                </button>
              ))}
            </div>
          </Popover>
        </>
      )}
      {showMention && mode !== 'dm' && <IconButton icon="mention" label="Mention someone" onClick={() => onInsert('@')} />}
      {showAttach && mode !== 'edit' && (
        <>
          <IconButton icon="attach" label="Attach a file" onClick={() => fileInput.current?.click()} />
          <input
            ref={fileInput}
            type="file"
            multiple
            hidden
            onChange={(event) => {
              if (event.target.files) onAttach(event.target.files);
              event.target.value = '';
            }}
          />
        </>
      )}
      {extraItems
        .filter((item) => !item.isHidden)
        .map((item) => (
          <IconButton key={item.id} icon={item.icon} label={item.label} onClick={item.onClick} />
        ))}
    </div>
  );
}
