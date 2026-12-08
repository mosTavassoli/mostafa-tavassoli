"use client";

import { useEffect, useRef, useState, useSyncExternalStore } from "react";

type Feedback = "copied" | "manual" | null;

const subscribe = () => () => {};
const hasClipboard = () => typeof navigator.clipboard?.writeText === "function";
const noClipboard = () => false;

export function CopyButton({ label, target }: {
  label: string;
  target: () => HTMLElement | null;
}) {
  const canCopy = useSyncExternalStore(subscribe, hasClipboard, noClipboard);
  const [feedback, setFeedback] = useState<Feedback>(null);
  const timer = useRef<number | undefined>(undefined);
  const request = useRef(0);

  useEffect(() => () => {
    ++request.current;
    window.clearTimeout(timer.current);
  }, []);

  async function copy() {
    const code = target();
    if (!code) return;
    const attempt = ++request.current;
    let result: Feedback = "copied";
    try {
      await navigator.clipboard.writeText(code.textContent ?? "");
    } catch {
      result = "manual";
    }
    if (attempt !== request.current) return;

    if (result === "manual") {
      const selection = window.getSelection();
      const range = document.createRange();
      range.selectNodeContents(code);
      selection?.removeAllRanges();
      selection?.addRange(range);
    }

    window.clearTimeout(timer.current);
    setFeedback(result);
    timer.current = window.setTimeout(() => setFeedback(null), result === "manual" ? 5000 : 2000);
  }

  if (!canCopy) return null;

  const status = feedback === "copied" ? "Copied" : feedback === "manual" ? "Code selected; copy manually" : "";
  return (
    <>
      <span className="copy-status" role="status">{status}</span>
      <button className="copy-button" type="button" onClick={copy} aria-label={label}>
        Copy
      </button>
    </>
  );
}

export function CopyCommand({ command }: { command: string }) {
  const commandText = useRef<HTMLElement>(null);

  return (
    <>
      <pre><code ref={commandText}>{command}</code></pre>
      <CopyButton label="Copy command" target={() => commandText.current} />
    </>
  );
}
