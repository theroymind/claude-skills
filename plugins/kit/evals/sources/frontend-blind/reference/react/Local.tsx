import { useState } from "react";
import { Button } from "./Button";
import { clip, recordings, type Recording } from "./clips";

function Editor({ name }: { name: Recording }) {
  const [start, setStart] = useState(0);
  const cut = clip(name, start);
  return (
    <article>
      <div>{name} · Start {start} s · Length {cut.seconds} s · {cut.short ? "Short" : "Ready"}</div>
      <Button label={"Trim " + name} disabled={cut.seconds === 1} onClick={() => setStart(start + 1)} />
      <Button label={"Reset " + name} onClick={() => setStart(0)} />
      <Button label={"Export " + name} disabled={!cut.eligible} onClick={cut.send} />
    </article>
  );
}

export function Board() {
  return (
    <>
      <h1>Field recordings</h1>
      {recordings.map(name => <Editor key={name} name={name} />)}
    </>
  );
}
