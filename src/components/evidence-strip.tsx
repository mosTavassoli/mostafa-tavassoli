export function EventStream() {
  return (
    <div className="event-stream" aria-hidden="true">
      <span /><span /><span /><span /><span /><span /><span />
    </div>
  );
}

export function EvidenceStrip() {
  return (
    <figure className="evidence-strip">
      <EventStream />
      <figcaption className="metadata">Illustration: the red bar marks an interruption or failure, not a measured count.</figcaption>
    </figure>
  );
}
