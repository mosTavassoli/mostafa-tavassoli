"use client";

import { useEffect, useId, useRef, useState } from "react";
import { ReplayDiagram } from "@/components/replay-diagram";
import type { ReplayComponent, ReplayStep } from "@/lib/content-source.mjs";
import { getReplayStatuses } from "@/lib/replay-status";
import "./crash-guess.css";

type Round = { setup: string; answer: string; steps: ReplayStep[] };
type Props = { title: string; intro: string; question: string; options: string[]; rounds: Round[]; components: ReplayComponent[]; href: string };

/** Visitors guess the result of a tested crash, then watch it happen. */
export function CrashGuess({ title, intro, question, options, rounds, components, href }: Props) {
  const id = useId();
  const setupText = useRef<HTMLParagraphElement>(null);
  const [round, setRound] = useState(0);
  const [guesses, setGuesses] = useState<string[]>([]);
  const [{ position, animate }, setCursor] = useState({ position: -1, animate: false });
  const { setup, answer, steps } = rounds[round];
  const guess = guesses[round];
  const last = steps.length - 1;
  const step = steps[position];
  const done = position === last;
  const finished = done && round === rounds.length - 1;
  const score = rounds.filter((item, i) => guesses[i] === item.answer).length;

  useEffect(() => {
    if (position < 0 || position >= last) return;
    const timer = window.setTimeout(() => setCursor({ position: position + 1, animate: true }), 2000);
    return () => window.clearTimeout(timer);
  }, [position, last]);

  function choose(option: string) {
    if (guess) return;
    setGuesses([...guesses, option]);
    setCursor({ position: 0, animate: true });
  }

  function next() {
    setCursor({ position: -1, animate: false });
    setRound(finished ? 0 : round + 1);
    if (finished) setGuesses([]);
    // This button disappears, so keyboard and screen reader users continue at the new question.
    setupText.current?.focus({ preventScroll: true });
  }

  return (
    <section className="crash-guess" aria-labelledby={`${id}-title`}>
      <div className="crash-guess-ask">
        <h2 id={`${id}-title`}>{title}</h2>
        <p className="muted">{intro}</p>
        <p className="crash-guess-setup" ref={setupText} tabIndex={-1}>
          <strong>Crash {round + 1} of {rounds.length}</strong><br />{setup}
        </p>
        <p id={`${id}-question`} className="crash-guess-question">{question}</p>
        <div className="crash-guess-options" role="group" aria-labelledby={`${id}-question`}>
          {options.map((option) => (
            <button key={option} type="button" aria-pressed={guess === option} aria-disabled={Boolean(guess)}
              data-result={done ? (option === answer ? "right" : option === guess ? "wrong" : undefined) : undefined}
              onClick={() => choose(option)}>{option}</button>
          ))}
        </div>
      </div>
      <div className="crash-guess-stage">
        <div className="crash-guess-now">
          <div aria-live="polite">
            {done ? <p><strong>{guess === answer ? "You guessed it." : `Not this time: ${answer.toLowerCase()}.`}</strong> {step.caption}</p>
              : step ? <p data-crash={step.kind === "crash"}><strong>{step.kind === "crash" ? "Crash. " : `Step ${position + 1}. `}</strong>{step.caption}</p>
                : <p className="muted">Choose an answer to start the crash.</p>}
            {finished && <p>You got {score} of {rounds.length}.</p>}
          </div>
          {guess && <p className="crash-guess-actions">
            {done ? <button type="button" onClick={next}>{finished ? "Start again" : "Next crash →"}</button>
              : <button type="button" onClick={() => setCursor({ position: last, animate: false })}>Skip to the result</button>}
          </p>}
        </div>
        <ReplayDiagram components={components} steps={steps} position={position} id={id}
          statuses={getReplayStatuses(steps, position)} animate={animate} />
      </div>
      <p className="crash-guess-more"><a href={href}>See how I tested this →</a></p>
    </section>
  );
}
