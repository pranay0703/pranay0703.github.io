import { Entry } from "@/components/sections/catalog";
import { siteConfig } from "@/data/site";

export const metadata = { title: "Contact", description: siteConfig.availability };

export default function ContactPage() {
  return (
    <>
      <header className="page-title">
        <h1>Contact</h1>
        <p>{siteConfig.availability} · {siteConfig.location}</p>
      </header>
      {siteConfig.links.map(({ href, label, note }) => <Entry key={href} href={href} title={label} summary={note} />)}
    </>
  );
}
