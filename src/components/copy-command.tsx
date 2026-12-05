"use client";

import { useState } from "react";

export function CopyCommand({ command }: { command: string }) {
  const [message, setMessage] = useState("");

  async function copy() {
    try {
      await navigator.clipboard.writeText(command);
      setMessage("Command copied.");
    } catch {
      setMessage("Couldn’t copy. Select the command to copy it manually.");
    }
  }

  return (
    <div className="copy-command">
      <button type="button" onClick={copy} aria-label="Copy command">Copy</button>
      <span role="status">{message}</span>
    </div>
  );
}
