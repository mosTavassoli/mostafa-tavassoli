"use client";

import { useEffect, useRef } from "react";
import { DiagramIcon } from "@/components/icons";
import type { ReplayComponent, ReplayStep } from "@/lib/content-source.mjs";
import type { getReplayStatuses } from "@/lib/replay-status";

type Edge = { from: number; to: number; number?: number };
type Route = { d: string; badgeX: number; badgeY: number };
const desktopX = (i: number) => 80 + i * 160;
const mobileY = (i: number) => 62 + i * 118;
const mobileX = 56;
const moveMs = 760;

function horizontalRoute(from: number, to: number): Route {
  const start = desktopX(from);
  const end = desktopX(to);
  const badgeX = (start + end) / 2;
  return to === from + 1
    ? { d: `M${start + 44} 85 H${end - 44}`, badgeX, badgeY: 85 }
    : { d: `M${start} 42 C${start} 9 ${end} 9 ${end} 42`, badgeX, badgeY: 17 };
}

function verticalRoute(from: number, to: number): Route {
  const start = mobileY(from);
  const end = mobileY(to);
  if (to === from + 1) {
    return { d: `M${mobileX} ${start + 32} V${end - 32}`, badgeX: mobileX, badgeY: (start + end) / 2 };
  }
  // Return traffic uses the left gutter, then points down into the destination.
  const turn = end - 45;
  const sign = to > from ? 1 : -1;
  return {
    d: `M24 ${start} H18 Q11 ${start} 11 ${start + sign * 7} V${turn - sign * 7} Q11 ${turn} 18 ${turn} H49 Q56 ${turn} 56 ${turn + 7} V${end - 32}`,
    badgeX: 26,
    badgeY: turn,
  };
}

function EventToken({ path }: { path: string }) {
  const track = useRef<SVGPathElement>(null);
  const token = useRef<SVGGElement>(null);

  useEffect(() => {
    const line = track.current;
    const dot = token.current;
    if (!line || !dot) return;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
    if (reduced.matches) return;
    const length = line.getTotalLength();
    const start = performance.now();
    let frame = requestAnimationFrame(function tick(now) {
      if (reduced.matches) {
        dot.setAttribute("opacity", "0");
        return;
      }
      const progress = Math.min(1, (now - start) / moveMs);
      const { x, y } = line.getPointAtLength(length * progress);
      dot.setAttribute("transform", `translate(${x} ${y})`);
      dot.setAttribute("opacity", "1");
      if (progress < 1) frame = requestAnimationFrame(tick);
    });
    return () => cancelAnimationFrame(frame);
  }, []);

  return <>
    <path ref={track} d={path} fill="none" stroke="none" />
    <g ref={token} className="replay-event-token" opacity="0">
      <circle r="9" />
      <path d="M-5-3h10v6H-5z M-5-3l5 4 5-4" />
    </g>
  </>;
}

export function ReplayDiagram({ components, steps, position, id, statuses, animate }: {
  components: ReplayComponent[];
  steps: ReplayStep[];
  position: number;
  id: string;
  statuses: ReturnType<typeof getReplayStatuses>;
  animate: boolean;
}) {
  const step = steps[position];
  const indexById = new Map(components.map((node, i) => [node.id, i]));
  const source = step?.from === undefined ? undefined : indexById.get(step.from);
  const target = step ? indexById.get(step.to) : undefined;
  const edges = new Map<string, Edge>();
  const messageCounts = new Map<string, number>();

  for (let i = 1; i < components.length; i++) edges.set(`${i - 1}:${i}`, { from: i - 1, to: i });
  for (let i = 0; i <= position; i++) {
    const current = steps[i];
    if (current.reset) {
      messageCounts.clear();
      for (const [key, edge] of edges) {
        if (edge.to === edge.from + 1) edge.number = undefined;
        else edges.delete(key);
      }
    }
    const from = current.from === undefined ? undefined : indexById.get(current.from);
    const to = indexById.get(current.to);
    if (from !== undefined && to !== undefined) edges.set(`${from}:${to}`, { from, to, number: i + 1 });
    for (const effect of current.effects ?? []) {
      if (effect.add === "event") messageCounts.set(effect.component, (messageCounts.get(effect.component) ?? 0) + 1);
    }
  }

  const description = components.map((node) => {
    const status = statuses.get(node.id);
    return status ? `${node.label}: ${status.text}` : node.label;
  }).join("; ");

  return (["horizontal", "vertical"] as const).map((layout) => {
    const vertical = layout === "vertical";
    const diagramId = `${id}-${layout}`;
    const route = vertical ? verticalRoute : horizontalRoute;
    const activeRoute = source !== undefined && target !== undefined ? route(source, target) : undefined;
    const width = vertical ? 280 : desktopX(components.length - 1) + 80;
    const height = vertical ? mobileY(components.length - 1) + 60 : 232;
    const iconSize = vertical ? 58 : 78;

    return (
      <div key={layout} className="replay-diagram-frame" data-layout={layout}>
        <svg className="replay-diagram" viewBox={`0 0 ${width} ${height}`} role="img"
          aria-labelledby={`${diagramId}-title`} aria-describedby={`${diagramId}-desc`}>
          <title id={`${diagramId}-title`}>Replay architecture and component statuses</title>
          <desc id={`${diagramId}-desc`}>{description}</desc>
          <defs>
            {["idle", "flow"].map((state) => (
              <marker key={state} id={`${diagramId}-${state}`} viewBox="0 0 10 10" refX="8" refY="5"
                markerUnits="userSpaceOnUse" markerWidth="10" markerHeight="10" orient="auto">
                <path className="replay-arrowhead" data-flow={state === "flow"} d="m1 1 7 4-7 4" />
              </marker>
            ))}
          </defs>
          {Array.from(edges, ([key, { from, to, number }]) => {
            const { d, badgeX, badgeY } = route(from, to);
            return (
              <g key={key} className="replay-edge" data-traversed={Boolean(number)} data-current={number === position + 1}>
                <path className="replay-arrow" d={d} markerEnd={`url(#${diagramId}-${number ? "flow" : "idle"})`} />
                {number && <g className="replay-edge-badge" transform={`translate(${badgeX} ${badgeY})`}>
                  <circle r="12" /><text textAnchor="middle" y="5">{number}</text>
                </g>}
              </g>
            );
          })}
          {components.map((node, i) => {
            const status = statuses.get(node.id);
            const tone = status?.tone === "ok" && status.updatedAt !== position ? "neutral" : status?.tone;
            const x = vertical ? mobileX : desktopX(i);
            const y = vertical ? mobileY(i) : 85;
            return (
              <g key={node.id} className="replay-node" data-tone={tone} data-crashed={Boolean(status?.crashed)}
                transform={`translate(${x} ${y})`}>
                <DiagramIcon name={node.icon} size={iconSize} x={-iconSize / 2} y={-iconSize / 2} />
                {i === target && !activeRoute && <g className="replay-node-badge" data-crash={step.kind === "crash"}
                  transform={`translate(${-iconSize * .55} ${-iconSize * .36})`} aria-hidden="true">
                  <circle r="12" /><text textAnchor="middle" y="5">{position + 1}</text>
                </g>}
                {status?.crashed && <g className="replay-crash" transform={`translate(${iconSize * .37} ${-iconSize * .36})`} aria-hidden="true">
                  <circle r={vertical ? 11 : 14} />
                  <path d="M2-8-5 1h5l-2 7 7-10H0z" />
                </g>}
                <foreignObject x={vertical ? 43 : -77} y={vertical ? -28 : 51} width={vertical ? 176 : 154} height={86}>
                  <div className="replay-node-copy">
                    <div className="replay-node-label">{node.label}</div>
                    {status && <div className="replay-node-status">{status.text}</div>}
                    {node.topics && <div className="replay-message-slots" aria-hidden="true">
                      {[0, 1].map((slot) => <span key={slot} data-filled={(messageCounts.get(node.id) ?? 0) > slot} />)}
                    </div>}
                  </div>
                </foreignObject>
              </g>
            );
          })}
          {animate && activeRoute && <EventToken key={position} path={activeRoute.d} />}
        </svg>
      </div>
    );
  });
}
