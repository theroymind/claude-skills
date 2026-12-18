import { useState, type ReactNode } from 'react';

// Render these same audit examples in Chrome and pass the source to Oxlint.
export function Controls({ children }: { children: ReactNode }) {
  const [events, setEvents] = useState<string[]>([]);
  const record = (action: string) => setEvents((previous) => [...previous, action]);
  const image = 'data:image/svg+xml,%3Csvg xmlns="http://www.w3.org/2000/svg" width="16" height="16"/%3E';

  return (
    <>
      <section id="actions">
        <div onClick={() => record('pointer')}>Pointer only</div>
        <div role="button" onClick={() => record('skipped')} onKeyDown={() => {}}>Skipped</div>
        <div role="button" tabIndex={-1} onClick={() => record('negative')} onKeyDown={() => {}}>Negative</div>
        <ul><li onClick={() => record('item')} onKeyDown={() => {}}>List item</li></ul>
        <div role="button" tabIndex={0} onClick={() => record('inert')} onKeyDown={() => {}}>Inert keys</div>
        <button type="button" onClick={() => record('native')}>Native</button>
        <div onClick={(event) => { if (event.target instanceof HTMLButtonElement) record('delegated'); }}>
          <button type="button">Delegated</button>
        </div>
      </section>
      <form onClickCapture={() => record('click')} onSubmit={(event) => { event.preventDefault(); record('submit'); }}>
        <button>Cancel</button>
        <button type="button">Close</button>
        <button type="submit">Save</button>
        <button>Publish</button>
        {children}
      </form>
      <section id="names">
        <button type="button" />
        <button type="button"><svg aria-hidden="true" /></button>
        <button type="button" aria-label="Search"><svg aria-hidden="true" /></button>
        <button type="button"><span hidden>Hidden</span></button>
        <button type="button" title="Details" />
        <button type="button"><img src={image} alt="" /></button>
        <button type="button"><img src={image} alt="Settings" /></button>
        <input />
        <label>Orphan</label>
        <label htmlFor="typo">Address</label>
        <input id="address" />
        <label htmlFor="email">Email</label>
        <input id="email" />
        <label>Phone<input /></label>
        <label>City<span><span><input /></span></span></label>
      </section>
      <section id="pictures">
        <img src={image} />
        <img src={image} alt="Route map" />
        <img src={image} alt="" />
        <img src={image} role="presentation" />
      </section>
      <output>{events.join(',')}</output>
    </>
  );
}
