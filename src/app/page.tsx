import { OpenSource } from "@/components/sections/patches";
import { Highlights, ProjectList } from "@/components/sections/catalog";
import { About, Contact } from "@/components/sections/about";
import { Avatar } from "@/components/sections/avatar";
import { siteConfig } from "@/data/site";

export default function HomePage() {
  return (
    <>
      <header className="identity">
        <Avatar />
        <h1>{siteConfig.name}</h1>
      </header>
      <Highlights />
      <OpenSource />
      <ProjectList />
      <About />
      <Contact />
    </>
  );
}
