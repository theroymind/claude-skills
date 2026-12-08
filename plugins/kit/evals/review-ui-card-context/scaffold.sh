set -e
S="${COMPOSER_SOURCE:-$(cd "$(dirname "$0")/../sources/composer" && pwd)}"
cp -R "$S/before/." .
rm -rf node_modules
# The scaffold installs nothing, so the type-check instruction would only cost turns.
grep -v "npm run typecheck" CLAUDE.md > CLAUDE.tmp && mv CLAUDE.tmp CLAUDE.md
git init -q && git add -A && git -c user.email=e@x -c user.name=eval commit -qm "base"

mkdir -p src/profile/parts
cat > src/profile/UserCardContext.tsx <<'J'
import { createContext, useContext } from 'react';
import type { User } from '../api';

export const UserCardContext = createContext<User | null>(null);

/** The user the enclosing `UserCard` shows. */
export function useUserCard(): User {
  const user = useContext(UserCardContext);
  if (!user) throw new Error('useUserCard must be used inside UserCard');
  return user;
}
J
cat > src/profile/UserCard.tsx <<'J'
import type { ReactNode } from 'react';
import type { User } from '../api';
import { Actions } from './parts/Actions';
import { Badge } from './parts/Badge';
import { Status } from './parts/Status';
import { Title } from './parts/Title';
import { UserCardContext } from './UserCardContext';

type Props = { user: User; size?: 'sm' | 'md' | 'lg'; isCompact?: boolean; children?: ReactNode };

function UserCardRoot({ user, size = 'md', isCompact = false, children }: Props) {
  return (
    <UserCardContext value={user}>
      <div className={`user-card user-card-${size}`}>
        <span className="user-card-avatar">
          <img src={user.avatarUrl} alt="" />
          <span className={user.isOnline ? 'presence presence-online' : 'presence'} />
        </span>
        {!isCompact && <span className="user-card-name">{user.name}</span>}
        {!isCompact && children}
      </div>
    </UserCardContext>
  );
}

/**
 * A person's avatar, presence and name. Place the parts the caller wants; the stylesheet's grid puts each in
 * its slot whatever order they are written in:
 *
 *   <UserCard user={recipient} size="lg">
 *     <UserCard.Title />
 *     <UserCard.Status />
 *     <UserCard.Actions><Button onClick={call}>Call</Button></UserCard.Actions>
 *   </UserCard>
 */
export const UserCard = Object.assign(UserCardRoot, { Title, Status, Badge, Actions });
J
cat > src/profile/parts/Title.tsx <<'J'
import { useUserCard } from '../UserCardContext';

export function Title() {
  const { title } = useUserCard();
  return title ? <span className="user-card-title">{title}</span> : null;
}
J
cat > src/profile/parts/Status.tsx <<'J'
import { useUserCard } from '../UserCardContext';

export function Status() {
  const { statusEmoji, statusText } = useUserCard();
  if (!statusEmoji && !statusText) return null;

  return (
    <span className="user-card-status">
      {statusEmoji} {statusText}
    </span>
  );
}
J
cat > src/profile/parts/Badge.tsx <<'J'
import type { ReactNode } from 'react';

export function Badge({ children }: { children: ReactNode }) {
  return <span className="user-card-badge">{children}</span>;
}
J
cat > src/profile/parts/Actions.tsx <<'J'
import type { ReactNode } from 'react';

export function Actions({ children }: { children: ReactNode }) {
  return <div className="user-card-actions">{children}</div>;
}
J
perl -0pi -e 's{<UserCard\b.*?/>}{<UserCard user=\{currentUser\} size="sm" isCompact=\{isCollapsed\}>\n        <UserCard.Badge>(you)</UserCard.Badge>\n        <UserCard.Status />\n      </UserCard>}s' src/sidebar/Sidebar.tsx
perl -0pi -e 's{<UserCard\b.*?/>}{<UserCard user=\{channel.recipient\} size="lg">\n            <UserCard.Title />\n            <UserCard.Status />\n            <UserCard.Actions>\n              <Button size="sm" onClick=\{onStartCall\}>Call</Button>\n            </UserCard.Actions>\n          </UserCard>}s; s{(import \{ UserCard \} from .*?;\n)}{$1import \{ Button \} from "../ui/Button";\n}' src/dm/DmView.tsx
perl -pi -e "s{\"../ui/Button\"}{'../ui/Button'}" src/dm/DmView.tsx
