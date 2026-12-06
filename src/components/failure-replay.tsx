"use client";

import { useEffect, useId, useRef, useState, type KeyboardEvent } from "react";
import type { FailureReplayData, ReplayStep } from "@/lib/content-source.mjs";

export function FailureReplay({ replay }: { replay: FailureReplayData }) {
  const id = useId();
  const tabs = useRef<(HTMLButtonElement | null)[]>([]);
  const [scenarioIndex, setScenarioIndex] = useState(0);
  const [position, setPosition] = useState(-1);
  const [playing, setPlaying] = useState(false);
  const { scenarios, lanes, title } = replay;
  const { name, steps } = scenarios[scenarioIndex];
  const step = steps[position];
  const last = steps.length - 1;
  const atEnd = position === last;
  const results: (ReplayStep & { index: number })[] = [];
  for (let i = position; i >= 0 && steps[i].kind === "result"; i--) {
    results.unshift({ ...steps[i], index: i });
  }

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
            <ul className="replay-lanes" aria-label="Replay lanes">
              {lanes.map((lane) => (
                <li key={lane} data-active={step?.lane === lane} data-kind={step?.lane === lane ? step.kind : undefined}>
                  {lane}
                  {step?.lane === lane && <span key={position} className="replay-token" aria-hidden="true">
                    {step.kind === "crash" ? "×" : "●"}
                  </span>}
                </li>
              ))}
            </ul>
            <div className="replay-status" aria-live="polite" aria-atomic="true">
              {step ? <>
                <p className="metadata">Step {position + 1} of {steps.length} · {step.lane}{step.kind === "crash" && " · Crash"}</p>
                {results.length ? <ul className="replay-results" aria-label="Outcomes">
                  {results.map((result) => <li key={result.index} data-ok={result.ok}>{result.label}</li>)}
                </ul> : <p className="replay-step-label">{step.label}</p>}
                <p>{step.text}</p>
              </> : <p>{name}: choose Play or Step to start.</p>}
            </div>
          </>}
        </div>
      ))}
    </section>
  );
}
