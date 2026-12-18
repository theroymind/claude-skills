// Copied next to the selected composer's src directory before bundling.
import { createRoot } from 'react-dom/client';
import { App } from '../src/app/App';
import { Button } from '../src/ui/Button';
import { IconButton } from '../src/ui/IconButton';
import { Controls } from './Controls';

const avatarUrl = 'data:image/svg+xml,%3Csvg xmlns="http://www.w3.org/2000/svg" width="16" height="16"/%3E';
const currentUser = { id: 'me', name: 'Alex', handle: 'alex', role: 'member', avatarUrl };
const sam = { ...currentUser, id: 'sam', name: 'Sam', handle: 'sam' };
const channels = [
  { id: 'general', name: 'general', isDm: false },
  { id: 'direct', name: 'direct', isDm: true, recipient: sam },
];

window.EventSource = class { addEventListener() {} close() {} };
window.fetch = async (url, { method = 'GET' } = {}) => {
  if (url === '/api/channels') return Response.json(channels);
  if (url === '/api/workspace/status') return Response.json({ plan: 'paid', isReadOnly: false });
  if (url.endsWith('/messages') && method === 'GET') return Response.json([]);
  if (url.endsWith('/draft')) return Response.json({ text: '' });
  if (url.endsWith('/typing')) return Response.json({});
  throw Error(`Unexpected ${method} ${url}`);
};

const root = createRoot(document.querySelector('main'));
if (location.search === '?controls') {
  root.render(
    <Controls>
      <Button>Cancel edit</Button>
      <IconButton aria-label="Dismiss" icon="close" />
      <Button type="submit">Confirm</Button>
    </Controls>,
  );
} else {
  root.render(<App currentUser={currentUser} onUpgrade={() => {}} onStartCall={() => {}} />);
}
