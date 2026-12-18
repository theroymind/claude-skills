export function Row({ onMute }: { onMute: () => void }) {
  return <button onClick={onMute}>Mute</button>;
}
