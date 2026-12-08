import type { Channel } from '../api';
import { ChannelItem } from '../sidebar/ChannelItem';
import { CurrentUserCard } from '../sidebar/CurrentUserCard';
import { DmItem } from '../sidebar/DmItem';
import { Sidebar } from '../sidebar/Sidebar';
import { SidebarHeading } from '../sidebar/SidebarHeading';
import { SidebarItems } from '../sidebar/SidebarItems';
import { SidebarSection } from '../sidebar/SidebarSection';
import { NavigationProvider } from './NavigationProvider';
import { OpenChannel } from './OpenChannel';

type Props = { channels: Channel[]; onStartCall: (channelId: string) => void };

/** The sidebar and the open channel, sharing one navigation store. */
export function Workspace({ channels, onStartCall }: Props) {
  const rooms = channels.filter((channel) => !channel.isDm);
  const directMessages = channels.filter((channel) => channel.isDm);

  return (
    <NavigationProvider initialChannelId={channels[0]?.id ?? null}>
      <div className="workspace-body">
        <Sidebar>
          <SidebarSection>
            <SidebarHeading>Channels</SidebarHeading>
            <SidebarItems>
              {rooms.map((channel) => <ChannelItem key={channel.id} channel={channel} />)}
            </SidebarItems>
          </SidebarSection>
          <SidebarSection>
            <SidebarHeading>Direct messages</SidebarHeading>
            <SidebarItems>
              {directMessages.map((channel) => <DmItem key={channel.id} channel={channel} />)}
            </SidebarItems>
          </SidebarSection>
          <CurrentUserCard />
        </Sidebar>
        <OpenChannel channels={channels} onStartCall={onStartCall} />
      </div>
    </NavigationProvider>
  );
}
