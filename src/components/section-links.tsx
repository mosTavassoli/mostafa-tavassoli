"use client";

import { useEffect, useRef, useState } from "react";

type Heading = { id: string; label: string };

// A section counts as current once its heading passes just below the sticky header.
const readingLine = 120;

// Sections near the end can't scroll up that far, so the line moves down to meet them over the last half screen.
function currentLine() {
  const maxScroll = document.documentElement.scrollHeight - window.innerHeight;
  const range = Math.min(window.innerHeight / 2, maxScroll);
  const progress = range > 0 ? Math.max(0, 1 - (maxScroll - window.scrollY) / range) : 0;
  return readingLine + (window.innerHeight - readingLine) * progress;
}

/** Section links that mark the one being read. Without JavaScript they stay plain links. */
export function SectionLinks({ headings }: { headings: Heading[] }) {
  const [current, setCurrent] = useState<string>();
  const clicked = useRef<{ id: string; y: number } | null>(null);

  useEffect(() => {
    let frame = 0;
    const update = () => {
      frame = 0;
      // After a click, keep the chosen section until the reader scrolls on.
      if (clicked.current?.y === window.scrollY) return setCurrent(clicked.current.id);
      clicked.current = null;
      const line = currentLine();
      const passed = headings.filter(({ id }) => {
        const heading = document.getElementById(id);
        return heading && heading.getBoundingClientRect().top <= line;
      });
      setCurrent(passed.at(-1)?.id);
    };
    const schedule = () => { frame ||= requestAnimationFrame(update); };
    schedule();
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
    };
  }, [headings]);

  // The browser jumps right after the click, so read the position on the next frame.
  const onClick = (id: string) => requestAnimationFrame(() => {
    clicked.current = { id, y: window.scrollY };
    setCurrent(id);
  });

  return (
    <ul role="list">
      {headings.map(({ id, label }) => (
        <li key={id}>
          <a href={`#${id}`} aria-current={id === current ? "location" : undefined}
            onClick={() => onClick(id)} dangerouslySetInnerHTML={{ __html: label }} />
        </li>
      ))}
    </ul>
  );
}
