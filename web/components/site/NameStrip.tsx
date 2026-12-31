import { Fragment } from "react";

function Row() {
  return (
    <div className="rw">
      {Array.from({ length: 4 }).map((_, i) => (
        <Fragment key={i}>
          <span className="sym" aria-hidden="true" />
          <b>Herde Clothing</b>
        </Fragment>
      ))}
    </div>
  );
}

// Scrolling name strip under the hero, same as apple-inspir.
export default function NameStrip() {
  return (
    <div className="mono" aria-hidden="true">
      <div className="trk">
        <Row />
        <Row />
      </div>
    </div>
  );
}
