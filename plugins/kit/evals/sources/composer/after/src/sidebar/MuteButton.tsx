import type { Channel } from '../api';
import { useNavigation } from '../app/NavigationContext';
import { IconButton } from '../ui/IconButton';

type Props = { channel: Channel };

export function MuteButton({ channel }: Props) {
  const isMuted = useNavigation((state) => state.mutedIds.includes(channel.id));
  const toggleMute = useNavigation((state) => state.toggleMute);

  return (
    <IconButton
      icon="close"
      aria-label={isMuted ? `Unmute #${channel.name}` : `Mute #${channel.name}`}
      isActive={isMuted}
      className="channel-mute"
      onClick={() => toggleMute(channel.id)}
    />
  );
}
