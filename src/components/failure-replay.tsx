"use client";

import { useEffect, useId, useRef, useState, type KeyboardEvent } from "react";
import { ReplayDiagram } from "@/components/replay-diagram";
import { getReplayStatuses } from "@/lib/replay-status";
import type { FailureReplayData } from "@/lib/content-source.mjs";

export function FailureReplay({ replay }: { replay: FailureReplayData }) {
  const id = useId();
  const tabs = useRef<(HTMLButtonElement | null)[]>([]);
  const [scenarioIndex, setScenarioIndex] = useState(0);
  const [position, setPosition] = useState(-1);
  const [playing, setPlaying] = useState(false);
  const { scenarios, components, title } = replay;
  const { name, steps } = scenarios[scenarioIndex];
  const step = steps[position];
  const last = steps.length - 1;
  const atEnd = position === last;
  const { statuses, changed } = getReplayStatuses(steps, position);

  useEffect(() => {
    if (!playing || position >= last) return;
    const timer = window.setTimeout(() => {
      setPosition(position + 1);
      if (position + 1 === last) setPlaying(false);
    }, 2200);
    return () => window.clearTimeout(timer);
  }, [playing, position, last]);

  function reset() {
    setPlaying(false);
    setPosition(-1);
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
    setPosition(next);
    setPlaying(next < last);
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
            <div className="replay-controls">
              <button type="button" onClick={play}>{playing ? "Pause" : "Play"}</button>
              <button type="button" aria-disabled={atEnd} onClick={() => {
                if (atEnd) return;
                setPlaying(false);
                setPosition(position + 1);
              }}>Step</button>
              <button type="button" onClick={reset}>Reset</button>
            </div>
            <ReplayDiagram components={components} steps={steps} position={position} id={id} statuses={statuses} />
            <div className="replay-caption" aria-live="polite" aria-atomic="true">
              {step ? <>
                <p className="metadata">Step {position + 1} of {steps.length}{step.kind === "crash" && " · Crash"}</p>
                <p>{step.caption}</p>
                {changed.length > 0 && <p className="sr-only">
                  {components.filter(({ id }) => changed.includes(id)).map(({ id, label }) => `${label}: ${statuses.get(id)?.text}`).join("; ")}.
                </p>}
                {step.outcomes && <ul className="replay-results" aria-label="Outcomes">
                  {step.outcomes.map((outcome, i) => <li key={i} data-ok={outcome.ok}>{outcome.label}</li>)}
                </ul>}
              </> : <>
                <p className="metadata">{name} · {steps.length} steps</p>
                <p>Press Play to watch once, or Step to advance at your own pace.</p>
              </>}
            </div>
          </>}
        </div>
      ))}
    </section>
  );
}
