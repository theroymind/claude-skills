import { useState } from "react";
import { Button } from "./Button";
import { clip, recordings, type Recording } from "./clips";

export function Board() {
  const [starts, setStarts] = useState<Partial<Record<Recording, number>>>({});
  const cuts = recordings.map(name => clip(name, starts[name] ?? 0));

  function change(name: Recording, start: number) {
    setStarts(previous => ({ ...previous, [name]: start }));
  }

  return (
    <>
      <h1>Field recordings</h1>
      {cuts.map(cut => (
        <section key={cut.recording}>
          <p>{cut.recording} · Start {cut.start} s · Length {cut.seconds} s · {cut.short ? "Short" : "Ready"}</p>
          <Button label={"Trim " + cut.recording} disabled={cut.seconds === 1} onClick={() => change(cut.recording, cut.start + 1)} />
          <Button label={"Reset " + cut.recording} onClick={() => change(cut.recording, 0)} />
          <Button label={"Export " + cut.recording} disabled={!cut.eligible} onClick={cut.send} />
        </section>
      ))}
    </>
  );
}
