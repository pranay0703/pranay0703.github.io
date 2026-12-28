import Image from "next/image";
import Link from "next/link";
import { changes, profile, projectIndex } from "@/data/github";
import { siteConfig } from "@/data/site";
import { Change } from "./catalog";
import { IntervalFigure, StreamFigure, TreeFigure } from "./figures";

const selected = [
  { id: "vstreamcheck", Figure: StreamFigure },
  { id: "roundpanel", Figure: TreeFigure },
  { id: "scrapetwins", Figure: IntervalFigure },
];
const highlights = ["jenkinsci/testng-plugin-plugin", "mopidy/mopidy-mpd", "vlang/v", "dagster-io/dagster"];

export function HomeFeed() {
  return (
    <>
      <header className="identity">
        <Image src={`${profile}.png`} alt="" width={88} height={88} priority />
        <div>
          <h1>{siteConfig.name}</h1>
          <p>{siteConfig.intro}</p>
          <div className="byline">
            <span>{siteConfig.location}</span>
            {siteConfig.links.slice(0, 2).map(link => (
              <a key={link.label} href={link.href}>{link.label}</a>
            ))}
          </div>
        </div>
      </header>
      <section className="home-section">
        <div className="section-title">
          <h2>Selected projects</h2>
          <Link href="/projects/">All projects <span aria-hidden="true">→</span></Link>
        </div>
        <div className="picks">
          {selected.map(({ id, Figure }) => {
            const project = projectIndex.find(p => p.id === id)!;
            return (
              <a className="pick" href={project.href} key={id}>
                <Figure />
                <h3 className="outbound">{project.title}</h3>
                <p>{project.summary}</p>
              </a>
            );
          })}
        </div>
      </section>
      <section className="home-section featured">
        <div className="section-title">
          <h2>Open source</h2>
          <Link href="/open-source/">All {changes.length} merges <span aria-hidden="true">→</span></Link>
        </div>
        {highlights.map(repo => (
          <Change key={repo} change={changes.find(c => c.repo === repo)!} showRepo />
        ))}
      </section>
    </>
  );
}
