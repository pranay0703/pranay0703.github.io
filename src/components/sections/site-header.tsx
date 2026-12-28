import Link from "next/link";
import { profile } from "@/data/github";
import { siteConfig } from "@/data/site";

export function SiteHeader() {
  return (
    <header className="mast">
      <a className="skip" href="#main">Skip to content</a>
      <nav aria-label="Main">
        <Link href="/">Home</Link>
        <Link href="/projects/">Projects</Link>
        <Link href="/open-source/">Open source</Link>
        <Link href="/about/">Résumé</Link>
      </nav>
      <a href={profile} className="outbound">GitHub</a>
    </header>
  );
}

export function SiteFooter() {
  return (
    <footer className="foot">
      <Link href="/">{siteConfig.name}</Link>
      <nav aria-label="Contact">
        {siteConfig.links.slice(0, 3).map(({ label, href }) => (
          <a key={label} href={href}>{label}</a>
        ))}
        <Link href="/contact/">Contact</Link>
      </nav>
    </footer>
  );
}
