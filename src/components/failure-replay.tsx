"use client";

import { useEffect, useId, useRef, useState, useSyncExternalStore, type KeyboardEvent } from "react";
import { ReplayDiagram } from "@/components/replay-diagram";
import { getReplayStatuses } from "@/lib/replay-status";
import type { FailureReplayData } from "@/lib/content-source.mjs";

const start = { position: -1, previous: -1, animate: false };
// Keep in sync with the CSS trace layout breakpoint.
const wideTraceQuery = "(min-width: 58rem)";
const getWideTrace = () => window.matchMedia(wideTraceQuery).matches;
const getServerWideTrace = () => false;

function subscribeWideTrace(onChange: () => void) {
  const media = window.matchMedia(wideTraceQuery);
  media.addEventListener("change", onChange);
  return () => media.removeEventListener("change", onChange);
}

export function FailureReplay({ replay }: { replay: FailureReplayData }) {
  const id = useId();
  const tabs = useRef<(HTMLButtonElement | null)[]>([]);
  const [scenarioIndex, setScenarioIndex] = useState(0);
  const [{ position, previous, animate }, setCursor] = useState(start);
  const [playing, setPlaying] = useState(false);
  const [traceOverride, setTraceOverride] = useState<boolean | null>(null);
  const wideTrace = useSyncExternalStore(subscribeWideTrace, getWideTrace, getServerWideTrace);
  const traceOpen = traceOverride ?? wideTrace;
  // CSS resolves "auto" before hydration; the media subscription supplies aria-expanded.
  const traceMode = traceOverride === null ? "auto" : traceOpen ? "open" : "closed";
  const { scenarios, components, title } = replay;
  const { name, steps } = scenarios[scenarioIndex];
  const step = steps[position];
  const last = steps.length - 1;
  const atEnd = position === last;
  const statuses = getReplayStatuses(steps, position);
  const previousStatuses = getReplayStatuses(steps, previous);
  const changes = components.flatMap(({ id, label }) => {
    const before = previousStatuses.get(id);
    const after = statuses.get(id);
    return before?.text !== after?.text || before?.tone !== after?.tone
      ? [`${label}: ${after?.text ?? "status cleared"}`] : [];
  });

  useEffect(() => {
    if (!playing || position >= last) return;
    const timer = window.setTimeout(() => {
      setCursor({ position: position + 1, previous: position, animate: true });
      if (position + 1 === last) setPlaying(false);
    }, 2200);
    return () => window.clearTimeout(timer);
  }, [playing, position, last]);

  function reset() {
    setPlaying(false);
    setCursor(start);
  }

  function select(index: number) {
    if (index === scenarioIndex) return;
    reset();
    setScenarioIndex(index);
  }

  function onTabKey(event: KeyboardEvent<HTMLButtonElement>, index: number) {
    let next;
    switch (event.key) {
      case "ArrowLeft": next = (index + scenarios.length - 1) % scenarios.length; break;
      case "ArrowRight": next = (index + 1) % scenarios.length; break;
      case "Home": next = 0; break;
      case "End": next = scenarios.length - 1; break;
      default: return;
    }
    event.preventDefault();
    select(next);
    tabs.current[next]?.focus();
  }

  function play() {
    if (playing) {
      setPlaying(false);
      return;
    }
    const next = atEnd || position < 0 ? 0 : position;
    if (next !== position) setCursor({ position: next, previous: position, animate: true });
    setPlaying(next < last);
  }

  function jump(next: number) {
    setPlaying(false);
    setCursor({ position: next, previous: position, animate: false });
  }

  return (
    <section className="failure-replay" aria-labelledby={`${id}-title`}>
      <h2 id={`${id}-title`}>{title}</h2>
      <div className="replay-tabs" role="tablist" aria-label="Replay scenarios">
        {scenarios.map((scenario, index) => (
          <button key={scenario.name} ref={(tab) => { tabs.current[index] = tab; }}
            type="button" role="tab" id={`${id}-tab-${index}`} aria-controls={`${id}-panel-${index}`}
            aria-selected={index === scenarioIndex} tabIndex={index === scenarioIndex ? 0 : -1}
            onClick={() => select(index)} onKeyDown={(event) => onTabKey(event, index)}>
            {scenario.name}
          </button>
        ))}
      </div>
      {scenarios.map((scenario, index) => (
        <div key={scenario.name} role="tabpanel" id={`${id}-panel-${index}`}
          aria-labelledby={`${id}-tab-${index}`} hidden={index !== scenarioIndex}>
          {index === scenarioIndex && <>
            <div className="replay-layout" data-trace={traceMode}>
              <div className="replay-stage">
                <div className="replay-controls">
                  <button type="button" onClick={play}>{playing ? "Pause" : "Play"}</button>
                  <button type="button" aria-disabled={atEnd} onClick={() => {
                    if (atEnd) return;
                    setPlaying(false);
                    setCursor({ position: position + 1, previous: position, animate: true });
                  }}>Step</button>
                  <button type="button" onClick={reset}>Reset</button>
                </div>
                <ReplayDiagram components={components} steps={steps} position={position} id={id} statuses={statuses} animate={animate} />
                {step && <p className="replay-trace-summary" data-crash={step.kind === "crash"}>
                  <strong>{step.kind === "crash" && <span aria-hidden="true">⚡&#xfe0e; </span>}Step {position + 1}</strong>
                  {" · "}{step.caption}
                </p>}
              </div>
              <div className="replay-trace">
                <button type="button" className="replay-trace-toggle" aria-expanded={traceOpen} aria-controls={`${id}-trace-body`}
                  onClick={() => setTraceOverride((value) => !(value ?? getWideTrace()))}>
                  <span className="replay-trace-show">All steps ({steps.length}) <span aria-hidden="true">▾</span></span>
                  <span className="replay-trace-hide">Hide steps <span aria-hidden="true">▴</span></span>
                </button>
                <div id={`${id}-trace-body`} className="replay-trace-body">
                  <h3 id={`${id}-trace`}>Failure trace</h3>
                  <p className="replay-trace-help">Choose any step to jump to it.</p>
                  <ol className="replay-trace-list" role="list" aria-labelledby={`${id}-trace`}>
                    {steps.map((item, i) => {
                      const current = i === position;
                      const past = i < position;
                      const crash = item.kind === "crash";
                      return (
                        <li key={i}>
                          <button type="button" className="replay-trace-step" data-state={current ? "current" : past ? "past" : "future"}
                            data-crash={crash} aria-current={current ? "step" : undefined} onClick={() => jump(i)}>
                            <span className="replay-trace-number">{i + 1}</span>
                            <span className="replay-trace-copy">
                              {current && <span className="sr-only">You are here</span>}
                              {(past || crash) && <span className="replay-trace-markers">
                                {past && <span><span aria-hidden="true">✓</span><span className="sr-only">Completed</span></span>}
                                {crash && <span className="replay-trace-crash"><span aria-hidden="true">⚡&#xfe0e;</span> Crash</span>}
                              </span>}
                              <span>{item.caption}</span>
                              {current && item.outcomes && <span className="replay-results">
                                {item.outcomes.map((outcome, j) => <span key={j} data-ok={outcome.ok}>{outcome.label}</span>)}
                              </span>}
                            </span>
                          </button>
                        </li>
                      );
                    })}
                  </ol>
                </div>
              </div>
            </div>
            <div className="sr-only" aria-live="polite" aria-atomic="true">
              {step ? <>
                <p>Step {position + 1} of {steps.length}{step.kind === "crash" && " · Crash"}</p>
                <p>{step.caption}</p>
                {changes.length > 0 && <p>{changes.join("; ")}.</p>}
                {step.outcomes && <p>{step.outcomes.map(({ label }) => label).join("; ")}.</p>}
              </> : <p>{name}: {steps.length} steps. Ready to play.</p>}
            </div>
          </>}
        </div>
      ))}
    </section>
  );
}
