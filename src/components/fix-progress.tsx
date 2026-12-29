import type { UpstreamItem } from "@/lib/upstream";
import { fixSteps } from "@/lib/upstream";
import "./fix-progress.css";

/** How far a report or pull request got. Color is never the only sign: reached steps are filled dots and named for screen readers. */
export function FixProgress({ item }: { item: UpstreamItem }) {
  return (
    <ol className="fix-progress" role="list" aria-label={`Progress of ${item.project} ${item.issue}`}>
      {fixSteps(item).map(({ label, reached, ended }) => (
        <li key={label} data-reached={reached} data-ended={ended}>
          {label}{!reached && <span className="sr-only"> (not yet)</span>}
        </li>
      ))}
    </ol>
  );
}
