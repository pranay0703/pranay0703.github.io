import { OpenSource } from "@/components/sections/patches";
import { Highlights, ProjectList } from "@/components/sections/catalog";
import { About, Contact } from "@/components/sections/about";
import { Avatar } from "@/components/sections/avatar";
import { WorkBadge } from "@/components/sections/work-badge";
import { siteConfig } from "@/data/site";

export default function HomePage() {
  return (
    <>
      <header className="identity">
        <Avatar />
        <div className="nameplate">
          <h1>{siteConfig.name}</h1>
          <WorkBadge />
        </div>
      </header>
      <Highlights />
      <About />
      <OpenSource />
      <ProjectList />
      <Contact />
    </>
  );
}
