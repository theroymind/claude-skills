export type IconName =
  | 'bold' | 'italic' | 'code' | 'link' | 'emoji' | 'mention' | 'attach' | 'send' | 'clock' | 'close' | 'chevron-down';

export function Icon({ name }: { name: IconName }) {
  return <span aria-hidden="true" className={`icon icon-${name}`} />;
}
