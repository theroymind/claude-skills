import type { Channel } from '../api';
import { ChannelButton } from './ChannelButton';
import { MuteButton } from './MuteButton';

type Props = { channel: Channel };

export function ChannelItem({ channel }: Props) {
  return (
    <li className="channel-item">
      <ChannelButton channelId={channel.id}>
        <span className="channel-item-label">#{channel.name}</span>
      </ChannelButton>
      <MuteButton channel={channel} />
    </li>
  );
}
