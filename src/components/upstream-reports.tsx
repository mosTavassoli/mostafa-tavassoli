import type { ReactNode } from "react";
import { upstream } from "@/data/upstream";
import "./upstream-reports.css";

export function ReportRow({ project, problem, status, children }: {
  project: string;
  problem: string;
  status: string;
  children: ReactNode;
}) {
  return (
    <li className="report-row">
      <strong>{project}</strong> · {problem} <span className="report-status">· {status}</span>{" "}
      <span className="report-links">· {children}</span>
    </li>
  );
}

type UpstreamItem = (typeof upstream)[number];

function ReportLinks({ item: { url, issue, fixUrl, fixLabel } }: { item: UpstreamItem }) {
  return (
    <>
      <a href={url}>{issue}</a>
      {fixUrl && <> · <a href={fixUrl}>{fixLabel ?? "Proposed fix"}</a></>}
    </>
  );
}

// The CV lists only accepted work; the full list with open reports is on /findings.
export function AcceptedReportRows() {
  const accepted = upstream.filter(({ state }) => state !== "reported");
  const reported = upstream.length - accepted.length;
  return (
    <>
      {accepted.map((item) => (
        <ReportRow key={item.url} project={item.project} problem={item.problem} status={item.status}>
          <ReportLinks item={item} />
        </ReportRow>
      ))}
      {reported > 0 && <li className="report-row"><a href="/findings#upstream">{reported} more reported {reported === 1 ? "issue" : "issues"}</a></li>}
    </>
  );
}

const reportGroups: { label: string; states: UpstreamItem["state"][] }[] = [
  { label: "Fixed or merged", states: ["fixed", "merged"] },
  { label: "Confirmed by a maintainer", states: ["confirmed"] },
  { label: "Reported", states: ["reported"] },
];

export function UpstreamReportGroups() {
  return reportGroups.map(({ label, states }) => {
    const items = upstream.filter(({ state }) => states.includes(state));
    if (!items.length) return null;
    return (
      <div className="report-group" key={label}>
        <h3>{label} <span className="report-count">({items.length})</span></h3>
        <ul role="list">
          {items.map((item) => (
            <li key={item.url}>
              <p><strong>{item.project}</strong> · {item.problem}</p>
              <p className="report-detail">{item.status} · <ReportLinks item={item} /></p>
            </li>
          ))}
        </ul>
      </div>
    );
  });
}
