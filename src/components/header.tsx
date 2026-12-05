import { profiles } from "@/data/site";

export function Header() {
  return (
    <header className="site-header">
      <div className="column header-row">
        <a className="brand" href="/">Field notebook</a>
        <nav className="site-nav links" aria-label="Main navigation">
          <a href="/notes">Notes</a>
          <a href={profiles.github}>GitHub <span aria-hidden="true">↗</span></a>
          <a href={profiles.linkedin}>LinkedIn <span aria-hidden="true">↗</span></a>
        </nav>
      </div>
    </header>
  );
}
