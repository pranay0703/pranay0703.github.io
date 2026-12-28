import { Contact, OpenSource, ProjectList, Resume } from "@/components/sections/catalog";
import { Avatar } from "@/components/sections/avatar";
import { siteConfig } from "@/data/site";

export default function HomePage() {
  return (
    <>
      <header className="identity">
        <Avatar />
        <h1>{siteConfig.name}</h1>
      </header>
      <ProjectList />
      <OpenSource />
      <Resume />
      <Contact />
    </>
  );
}
