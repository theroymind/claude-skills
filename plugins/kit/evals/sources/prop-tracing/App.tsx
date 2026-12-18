import { Workspace as Layout } from "./Workspace";

export function App() {
  const mute = () => {};
  return <Layout onToggleMute={mute} currentUserId="me" />;
}
