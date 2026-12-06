"use client";

import { useEffect, useRef, type CSSProperties } from "react";
import { DiagramIcon } from "@/components/icons";
import type { ReplayComponent, ReplayStep } from "@/lib/content-source.mjs";

const cardWidth = 144;
const gap = 48;
const margin = 14;
const cardTop = 90;
const arrowY = cardTop + 43;
const moveMs = 760;
const xAt = (index: number) => margin + index * (cardWidth + gap);
const centerAt = (index: number) => xAt(index) + cardWidth / 2;
const storeKey = (component: string, store: string) => `${component}:${store}`;
const edgeKey = (from: string, to: string) => `${from}:${to}`;

function route(from: number, to: number) {
  if (to === from + 1) {
    return { d: `M${xAt(from) + cardWidth + 4} ${arrowY} H${xAt(to) - 5}`, x: (centerAt(from) + centerAt(to)) / 2, y: arrowY };
  }
  const start = centerAt(from);
  const end = centerAt(to);
  return {
    d: `M${start} ${cardTop - 5} C${start} 24 ${end} 24 ${end} ${cardTop - 5}`,
    x: (start + end) / 2,
    y: 39,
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
    let frame: number;
    function tick(now: number) {
      if (reduced.matches) {
        dot?.setAttribute("opacity", "0");
        return;
      }
      const progress = Math.min(1, (now - start) / moveMs);
      const { x, y } = line!.getPointAtLength(length * progress);
      dot!.setAttribute("transform", `translate(${x} ${y})`);
      dot!.setAttribute("opacity", "1");
      if (progress < 1) frame = requestAnimationFrame(tick);
    }
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, []);

  return <>
    <path ref={track} d={path} fill="none" stroke="none" />
    <g ref={token} className="replay-event-token" opacity="0">
      <circle r="10" />
      <path d="M-5-3h10v6H-5z M-5-3l5 4 5-4" />
    </g>
  </>;
}

function Store({ name, count, previous, topic, y }: { name: string; count: number; previous: number; topic: boolean; y: number }) {
  const unit = topic ? "msg" : "row";
  return (
    <g transform={`translate(14 ${y})`} className="replay-store">
      <rect width="116" height="31" rx="4" />
      <title>{name}: {count} {topic ? "messages" : "rows"}</title>
      <text x="7" y="12" textLength={name.length > 16 ? 99 : undefined} lengthAdjust="spacingAndGlyphs">{name}</text>
      {[0, 1].map((slot) => (
        <g key={slot} className="replay-store-slot" data-filled={count > slot} data-new={count > slot && previous <= slot}>
          <rect x={7 + 25 * slot} y="17" width="21" height="8" rx="2" />
          {topic && count > slot && <path d={`M${11 + 25 * slot} 21h13`} />}
        </g>
      ))}
      <text className="replay-store-count" x="109" y="24" textAnchor="end" key={count}
        data-new={count > previous}>{count} {unit}{count === 1 ? "" : "s"}</text>
    </g>
  );
}

export function ReplayDiagram({ components, steps, position, id }: {
  components: ReplayComponent[]; steps: ReplayStep[]; position: number; id: string;
}) {
  const step = steps[position];
  const scroll = useRef<HTMLDivElement>(null);
  const active = components.findIndex(({ id }) => id === step?.to);
  const source = components.findIndex(({ id }) => id === step?.from);
  const activeRoute = source >= 0 ? route(source, active) : undefined;
  const width = xAt(components.length) - gap + margin;
  const height = Math.max(100, 79 + Math.max(...components.map((node) => (node.tables ?? node.topics ?? []).length)) * 36);
  const edges = new Map<string, { from: number; to: number; number?: number }>();
  const counts = new Map<string, number>();
  const previous = new Map<string, number>();
  const crashed = new Set<string>();

  for (let i = 1; i < components.length; i++) {
    edges.set(edgeKey(components[i - 1].id, components[i].id), { from: i - 1, to: i });
  }
  for (let i = 0; i <= position; i++) {
    const current = steps[i];
    if (current.reset) {
      counts.clear();
      crashed.clear();
      for (const [key, edge] of edges) {
        if (edge.to === edge.from + 1) edge.number = undefined;
        else edges.delete(key);
      }
    }
    if (i === position) for (const [key, value] of counts) previous.set(key, value);
    if (current.kind === "crash") crashed.add(current.to);
    if (current.kind === "move") crashed.delete(current.to);
    if (current.from) {
      edges.set(edgeKey(current.from, current.to), {
        from: components.findIndex(({ id }) => id === current.from),
        to: components.findIndex(({ id }) => id === current.to),
        number: i + 1,
      });
    }
    for (const effect of current.effects ?? []) {
      const key = storeKey(effect.component, "table" in effect ? effect.table : effect.topic);
      counts.set(key, (counts.get(key) ?? 0) + 1);
    }
  }

  useEffect(() => {
    const box = scroll.current;
    const svg = box?.querySelector("svg");
    if (!box || !svg) return;
    if (active < 0) {
      box.scrollLeft = 0;
      return;
    }
    const scale = svg.clientWidth / width;
    const left = xAt(source < 0 ? active : Math.min(source, active)) * scale;
    const right = (xAt(Math.max(source, active)) + cardWidth) * scale;
    if (left < box.scrollLeft || right > box.scrollLeft + box.clientWidth) {
      const center = right - left <= box.clientWidth ? (left + right) / 2 : centerAt(active) * scale;
      box.scrollLeft = center - box.clientWidth / 2;
    }
  }, [active, source, width, position]);

  const description = components.map((node) => {
    const stores = node.tables ?? node.topics ?? [];
    return [node.label, crashed.has(node.id) ? "crashed" : "", ...stores.map((name) =>
      `${name}: ${counts.get(storeKey(node.id, name)) ?? 0} ${node.topics ? "messages" : "rows"}`)].filter(Boolean).join(", ");
  }).join("; ");

  return (
    <div className="replay-diagram-scroll" ref={scroll} role="region" aria-label="Architecture diagram, scrollable horizontally" tabIndex={0}>
      <svg className="replay-diagram" viewBox={`0 0 ${width} ${cardTop + height + 18}`}
        style={{ width: width * .92, "--replay-min-width": `${width * .74}px` } as CSSProperties} role="img"
        aria-labelledby={`${id}-diagram-title`} aria-describedby={`${id}-diagram-desc`}
        data-travel={Boolean(activeRoute)}>
        <title id={`${id}-diagram-title`}>Replay architecture and stored records</title>
        <desc id={`${id}-diagram-desc`}>{description}</desc>
        <defs>
          <marker id={`${id}-arrow`} viewBox="0 0 8 8" refX="7" refY="4" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
            <path d="m1 1 6 3-6 3" fill="none" stroke="context-stroke" strokeWidth="1.25" />
          </marker>
        </defs>
        {Array.from(edges, ([key, { from, to, number }]) => {
          const { d, x, y } = route(from, to);
          const current = number === position + 1;
          return (
            <g key={key} className="replay-edge" data-traversed={Boolean(number)} data-current={current}>
              <path className="replay-arrow" d={d} markerEnd={`url(#${id}-arrow)`} />
              {number && <g className="replay-edge-badge" transform={`translate(${x} ${y - 18})`}>
                <circle r="11" /><text textAnchor="middle" y="4">{number}</text>
              </g>}
            </g>
          );
        })}
        {components.map((node, i) => {
          const stores = node.tables ?? node.topics ?? [];
          const status = crashed.has(node.id) ? "crash" : i === active ? step.kind : undefined;
          const bodyHeight = stores.length ? 79 + stores.length * 36 : 100;
          return (
            <g key={node.id} className="replay-node" data-state={status} transform={`translate(${xAt(i)} ${cardTop})`}>
              <rect className="replay-node-card" width={cardWidth} height={bodyHeight} rx="10" />
              <DiagramIcon name={node.icon} x={14} y={14} />
              <text className="replay-node-label" x="14" y="59" textLength={node.label.length > 13 ? 116 : undefined}
                lengthAdjust="spacingAndGlyphs">{node.label}</text>
              {status === "crash" && <g className="replay-crash" key={step.kind === "crash" && i === active ? position : "held"}
                data-flash={step.kind === "crash" && i === active} transform="translate(121 23)">
                <circle r="12" /><path d="M-4-4l8 8 M4-4l-8 8" />
              </g>}
              <text className="replay-node-kind" x="14" y="76">
                {status === "crash" ? "CRASHED" : node.kind === "database" ? "TABLES" : node.kind === "broker" ? "TOPIC LOG" : "PROCESS"}
              </text>
              {stores.map((name, j) => {
                const key = storeKey(node.id, name);
                return <Store key={`${key}:${step?.reset ? position : ""}`} name={name} count={counts.get(key) ?? 0}
                  previous={previous.get(key) ?? 0} topic={Boolean(node.topics)} y={84 + j * 36} />;
              })}
            </g>
          );
        })}
        {activeRoute && <EventToken key={position} path={activeRoute.d} />}
      </svg>
    </div>
  );
}
