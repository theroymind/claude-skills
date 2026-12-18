type Props = { onMute: () => void, user: string, className?: string };
export const Row = (props: Props) =>
  <button onClick={props.onMute} className={props.className}>
    {props.user === "me" && "Mute"}
  </button>;

// Model JSX's special key without requiring React in this fixture.
declare global {
  namespace JSX {
    interface IntrinsicAttributes { key?: string }
  }
}
