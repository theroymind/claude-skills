import { useRef, useState } from 'react';
import { Button } from '../../ui/Button';
import { IconButton } from '../../ui/IconButton';
import { Popover } from '../../ui/Popover';
import { useComposer } from '../ComposerContext';
import { selectCanSubmit } from '../state/selectors';

function inOneHour() {
  return new Date(Date.now() + 60 * 60 * 1000);
}

function tomorrowAtNine() {
  const date = new Date();
  date.setDate(date.getDate() + 1);
  date.setHours(9, 0, 0, 0);
  return date;
}

export function Schedule() {
  const canSubmit = useComposer(selectCanSubmit);
  const submit = useComposer((state) => state.submit);
  const trigger = useRef<HTMLButtonElement>(null);
  const [isOpen, setIsOpen] = useState(false);

  function sendAt(date: Date) {
    setIsOpen(false);
    void submit(date);
  }

  return (
    <>
      <IconButton
        ref={trigger}
        icon="chevron-down"
        aria-label="Schedule"
        aria-expanded={isOpen}
        disabled={!canSubmit}
        onClick={() => setIsOpen(true)}
      />
      <Popover triggerRef={trigger} aria-label="Schedule message" isOpen={isOpen} onClose={() => setIsOpen(false)} placement="top-end">
        <Button variant="ghost" onClick={() => sendAt(inOneHour())}>In one hour</Button>
        <Button variant="ghost" onClick={() => sendAt(tomorrowAtNine())}>Tomorrow at 9:00</Button>
      </Popover>
    </>
  );
}
