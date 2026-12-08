import type { Channel } from '../api';
import { ChannelButton } from './ChannelButton';

type Props = { channel: Channel };

export function DmItem({ channel }: Props) {
  return (
    <li className="channel-item">
      <ChannelButton channelId={channel.id}>
        <img src={channel.recipient?.avatarUrl} alt="" />
        <span className="channel-item-label">{channel.recipient?.name}</span>
      </ChannelButton>
    </li>
  );
}
