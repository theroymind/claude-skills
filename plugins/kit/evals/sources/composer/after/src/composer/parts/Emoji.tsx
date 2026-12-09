import { useState } from 'react';
import { IconButton } from '../../ui/IconButton';
import { Popover } from '../../ui/Popover';
import { useComposer } from '../ComposerContext';

const EMOJI = ['😀', '😂', '🙏', '👍', '🎉', '❤️', '👀', '🔥', '✅', '🚀'];

export function Emoji() {
  const insert = useComposer((state) => state.insert);
  const [isOpen, setIsOpen] = useState(false);

  function pick(emoji: string) {
    insert(emoji);
    setIsOpen(false);
  }

  return (
    <>
      <IconButton icon="emoji" aria-label="Add an emoji" onClick={() => setIsOpen(true)} />
      <Popover isOpen={isOpen} onClose={() => setIsOpen(false)}>
        <div className="emoji-grid">
          {EMOJI.map((emoji) => (
            <button key={emoji} type="button" onClick={() => pick(emoji)}>
              {emoji}
            </button>
          ))}
        </div>
      </Popover>
    </>
  );
}
