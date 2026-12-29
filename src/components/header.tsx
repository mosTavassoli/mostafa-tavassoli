import { SiteNav } from "@/components/site-nav";
import { ThemeToggle } from "@/components/theme-toggle";
import { siteName } from "@/data/site";

export function Header() {
  return (
    <header className="site-header">
      <div className="column header-row">
        <a className="brand" href="/">{siteName}</a>
        <div className="header-tools">
          <SiteNav />
          <ThemeToggle />
        </div>
      </div>
    </header>
  );
}
