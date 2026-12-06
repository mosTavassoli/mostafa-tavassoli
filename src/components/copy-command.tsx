"use client";

import { useEffect, useRef, useState } from "react";

type Feedback = "copied" | "manual" | null;

export function CopyCommand({ command }: { command: string }) {
  const [feedback, setFeedback] = useState<Feedback>(null);
  const commandText = useRef<HTMLElement>(null);
  const timer = useRef<number | undefined>(undefined);
  const request = useRef(0);

  useEffect(() => () => {
    ++request.current;
    window.clearTimeout(timer.current);
  }, []);

  async function copy() {
    const attempt = ++request.current;
    let result: Feedback = "copied";
    try {
      await navigator.clipboard.writeText(command);
    } catch {
      result = "manual";
    }
    if (attempt !== request.current) return;

    if (result === "manual" && commandText.current) {
      const selection = window.getSelection();
      const range = document.createRange();
      range.selectNodeContents(commandText.current);
      selection?.removeAllRanges();
      selection?.addRange(range);
    }

    window.clearTimeout(timer.current);
    setFeedback(result);
    timer.current = window.setTimeout(() => setFeedback(null), 2000);
  }

  return (
    <>
      <pre><code ref={commandText}>{command}</code></pre>
      <div className="copy-command">
        <button type="button" onClick={copy} aria-label="Copy command">
          {feedback === "copied" ? "Copied ✓" : feedback === "manual" ? "Press Ctrl+C" : "Copy"}
        </button>
        <span className="sr-only" role="status" aria-live="polite">
          {feedback === "copied" ? "Copied" : feedback === "manual" ? "Press Ctrl+C" : ""}
        </span>
      </div>
    </>
  );
}
