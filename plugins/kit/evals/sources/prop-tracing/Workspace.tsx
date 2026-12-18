import * as List from "./List";

type Props = { onToggleMute: () => void, currentUserId: string };
export function Workspace({ onToggleMute: toggle, currentUserId }: Props) {
  const mute = toggle;
  return <List.Row
    key={currentUserId}
    className={currentUserId === "me" ? "mine" : "other"}
    onMute={mute}
    user={currentUserId}
  />;

  function shadow(toggle: () => void) {
    return <List.Row onMute={toggle} user="guest" />;
  }
}
