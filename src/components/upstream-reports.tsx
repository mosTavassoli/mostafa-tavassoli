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

export function UpstreamReportRows() {
  return upstream.map(({ project, issue, url, problem, status, fixUrl, fixLabel }) => (
    <ReportRow key={url} project={project} problem={problem} status={status}>
      <a href={url}>{issue}</a>
      {fixUrl && <> · <a href={fixUrl}>{fixLabel ?? "Proposed fix"}</a></>}
    </ReportRow>
  ));
}
