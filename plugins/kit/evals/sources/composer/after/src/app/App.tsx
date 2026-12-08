import type { User } from '../api';
import { AppBanner } from '../banner/AppBanner';
import { CurrentUserContext } from './CurrentUserContext';
import { useChannels } from './useChannels';
import { Workspace } from './Workspace';

type Props = { currentUser: User; onUpgrade: () => void; onStartCall: (channelId: string) => void };

export function App({ currentUser, onUpgrade, onStartCall }: Props) {
  const channels = useChannels();

  return (
    <CurrentUserContext value={currentUser}>
      <div className="workspace">
        <AppBanner onUpgrade={onUpgrade} />
        {channels.status === 'loading' && <p>Loading…</p>}
        {channels.status === 'failed' && <p role="alert">Couldn't load your channels.</p>}
        {channels.status === 'loaded' && <Workspace channels={channels.channels} onStartCall={onStartCall} />}
      </div>
    </CurrentUserContext>
  );
}
