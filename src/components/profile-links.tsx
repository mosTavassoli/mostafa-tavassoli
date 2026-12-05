import { profiles } from "@/data/site";
import { Icon, type IconName } from "./icons";

const links: { name: IconName; label: string; href: string }[] = [
  { name: "github", label: "GitHub", href: profiles.github },
  { name: "linkedin", label: "LinkedIn", href: profiles.linkedin },
  { name: "dev", label: "DEV", href: profiles.dev },
  { name: "rss", label: "RSS", href: "/feed.xml" },
];

// Icon plus visible text: recognizable at a glance, clear for screen readers.
export function ProfileLinks({ label = "Profiles and feed" }: { label?: string }) {
  return (
    <ul className="profile-links" aria-label={label}>
      {links.map(({ name, label: text, href }) => (
        <li key={name}>
          <a href={href}><Icon name={name} />{text}</a>
        </li>
      ))}
    </ul>
  );
}
