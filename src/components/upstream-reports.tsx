import { upstream } from "@/data/upstream";
import "./upstream-reports.css";

type UpstreamItem = (typeof upstream)[number];

function ReportLinks({ item: { url, issue, fixUrl, fixLabel } }: { item: UpstreamItem }) {
  return (
    <>
      <a href={url}>{issue}</a>
      {fixUrl && <> · <a href={fixUrl}>{fixLabel ?? "Proposed fix"}</a></>}
    </>
  );
}

function ReportItem({ item }: { item: UpstreamItem }) {
  return (
    <li>
      <p><strong>{item.project}</strong> · {item.problem}</p>
      <p className="report-detail">{item.status} · <ReportLinks item={item} /></p>
    </li>
  );
}

// The CV lists only accepted work, merged code first; the full list with open reports is on /findings.
export function AcceptedReports() {
  const accepted = (["merged", "fixed", "confirmed"] as const)
    .flatMap((state) => upstream.filter((item) => item.state === state));
  const reported = upstream.length - accepted.length;
  return (
    <>
      <ul className="report-list" role="list">
        {accepted.map((item) => <ReportItem key={item.url} item={item} />)}
      </ul>
      {reported > 0 && <p className="report-more"><a href="/findings#upstream">{reported} more reported {reported === 1 ? "issue" : "issues"}</a></p>}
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
        <ul className="report-list" role="list">
          {items.map((item) => <ReportItem key={item.url} item={item} />)}
        </ul>
      </div>
    );
  });
}
