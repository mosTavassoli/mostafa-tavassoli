"use client";

import { useCallback, useState } from "react";
import { createPortal } from "react-dom";
import { CopyButton } from "./copy-command";

export function MarkdownBody({ html }: { html: string }) {
  const [blocks, setBlocks] = useState<HTMLElement[]>([]);
  const bodyRef = useCallback((body: HTMLDivElement | null) => {
    if (body) setBlocks(Array.from(body.querySelectorAll<HTMLElement>(".article-code-header")));
  }, []);

  return (
    <>
      <div ref={bodyRef} className="article-body" dangerouslySetInnerHTML={{ __html: html }} />
      {blocks.map((header, index) => createPortal(
        <CopyButton label="Copy code" target={() => header.parentElement?.querySelector("pre > code") ?? null} />,
        header,
        index,
      ))}
    </>
  );
}
