"use client";

// Follows the device until the reader picks a mode; going back to the device's mode clears the choice.
function toggleTheme() {
  const root = document.documentElement;
  const device = matchMedia("(prefers-color-scheme: light)").matches ? "light" : "dark";
  const next = (root.dataset.theme ?? device) === "light" ? "dark" : "light";
  if (next === device) delete root.dataset.theme;
  else root.dataset.theme = next;
  try {
    if (next === device) localStorage.removeItem("theme");
    else localStorage.setItem("theme", next);
  } catch {
    // Storage can be blocked; the choice then lasts for this page only.
  }
}

const icon = {
  viewBox: "0 0 24 24", width: 18, height: 18, fill: "none", stroke: "currentColor", strokeWidth: 2,
  strokeLinecap: "round", strokeLinejoin: "round", "aria-hidden": true, focusable: false,
} as const;

export function ThemeToggle() {
  return (
    <button type="button" className="theme-toggle" onClick={toggleTheme}>
      <span className="dark-only" title="Switch to light mode">
        <span className="sr-only">Switch to light mode</span>
        <svg {...icon}>
          <circle cx="12" cy="12" r="4" />
          <path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4" />
        </svg>
      </span>
      <span className="light-only" title="Switch to dark mode">
        <span className="sr-only">Switch to dark mode</span>
        <svg {...icon}><path d="M20.5 14.5A8.5 8.5 0 0 1 9.5 3.5a8.5 8.5 0 1 0 11 11z" /></svg>
      </span>
    </button>
  );
}
