import { ThemeToggle } from "@/components/theme-toggle";
import { siteName } from "@/data/site";

export function Header() {
  return (
    <header className="site-header">
      <div className="column header-row">
        <a className="brand" href="/">{siteName}</a>
        <div className="header-tools">
          <nav className="site-nav links" aria-label="Main navigation">
            <a href="/writing">Writing</a>
            <a href="/findings">Findings</a>
            <a href="/projects">Projects</a>
            <a href="/now">Now</a>
            <a href="/cv">CV</a>
          </nav>
          <ThemeToggle />
        </div>
      </div>
    </header>
  );
}
