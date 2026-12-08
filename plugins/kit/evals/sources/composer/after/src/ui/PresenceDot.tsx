type Props = { isOnline: boolean };

export function PresenceDot({ isOnline }: Props) {
  return <span className={isOnline ? 'presence presence-online' : 'presence'} />;
}
