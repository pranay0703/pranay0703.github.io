import { Scale } from "./scale";
import { groups, lab, profile, projectIndex, projects } from "@/data/github";
import { hackathon, resumeProjects } from "@/data/resume";
import { IntervalFigure, StreamFigure, TreeFigure } from "./figures";
import { Reading } from "./reading";
import { Sketch } from "./sketches";
import { TopicMark } from "./topic-mark";

type SectionProps = { standalone?: boolean };

const picks = [
  {
    id: "vstreamcheck", Figure: StreamFigure,
    title: "Silent read errors in V",
    story: "I fixed four bugs in V’s standard library. One made a failed copy look successful.",
    proof: "Read the test code", path: "/blob/main/examples/probe.v",
  },
  {
    id: "roundpanel", Figure: TreeFigure,
    title: "NumPy and rounding",
    story: "I tested 58,786 ways to add monthly CO₂ readings. Only 12 matched NumPy for 32 years.",
    proof: "Compare the sums", path: "/field",
  },
  {
    id: "scrapetwins", Figure: IntervalFigure,
    title: "What a histogram hides",
    story: "I counted 298 requests over 150 ms. The histogram alone put the range at 162 to 416.",
    proof: "Check the timings", path: "/lighthouse",
  },
];

function selected(id: string) {
  return picks.some(pick => pick.id === id);
}

export function Highlights({ standalone }: SectionProps) {
  const Title = standalone ? "h1" : "h2";
  return (
    <section className="selection" id="selected">
      <div className="section-title">
        <Title>Selected projects</Title>
        <button className="playback action" type="button" aria-controls="figures">
          <Scale count={12} />
          <span className="when-playing">Pause</span>
          <span className="when-paused">Play</span>
          <span className="sr-only"> project illustrations</span>
        </button>
      </div>
      <div className="picks" id="figures">
        {picks.map(({ id, Figure, title, story, proof, path }) => {
          const project = projectIndex.find(p => p.id === id)!;
          return (
            <article className="pick" id={id} key={id}>
              <a className="project" href={project.href} aria-label={`${title} on GitHub, ${id}`}>
                <Figure />
                <h3>{title}</h3>
              </a>
              <p>{story}</p>
              <a className="proof" href={project.href + path}>{proof}</a>
            </article>
          );
        })}
      </div>
    </section>
  );
}

const topics: Record<string, [string, string]> = {
  storage: ["Storage & recovery", "Backups, crashes and missing transactions"],
  releases: ["Software releases", "Version conflicts, build order and offline edits"],
  timing: ["Timing & retries", "Late data, clock drift and missed connections"],
  measurements: ["Measurement", "Sampling gaps, ambiguous totals and outages"],
  repositories: ["Models & charts", "Music, logistics and story analysis"],
  applied: ["Data & simulation", "Shipments, adoption, outages and a 3D puzzle"],
};

function Topic({ id, count, drawings, children }: {
  id: string; count: number; drawings?: string[]; children: React.ReactNode;
}) {
  const [title, hint] = topics[id];
  return (
    <details className="topic" data-topic={id} open={!!drawings}>
      <summary>
        <TopicMark topic={id} />
        <span className="topic-name">{title}</span>
        <span className="hint">{hint}</span>
        <span className="topic-meta">
          <span className="count">{count} projects</span>
          <span className="topic-action" aria-hidden="true">
            <span>Expand</span><span>Collapse</span>
          </span>
        </span>
        <svg className="topic-caret" viewBox="0 0 20 20" aria-hidden="true">
          <path d="m4 7 6 6 6-6" />
        </svg>
        {drawings && (
          <svg className="mobile-sketch figure" viewBox="0 0 320 156" aria-hidden="true">
            {drawings.map((slug, i) => (
              <use key={slug} href={`#drawing-${slug}`} data-view={i === 0 ? "" : undefined} />
            ))}
          </svg>
        )}
      </summary>
      {children}
    </details>
  );
}

const otherProjects = projects.filter(p => !selected(p.repo));

export function ProjectList() {
  return (
    <section className="chapter" id="projects">
      <div className="section-title">
        <h2>Project index</h2>
        <Scale count={groups.length + 2} selected={groups.length} />
      </div>
      <Reading>
        {groups.map(({ id, name, items }) => {
          const rows = items.filter(item => !selected(item.slug));
          return (
            <Topic key={id} id={id} count={rows.length} drawings={rows.map(row => row.slug)}>
              <section className="group experiments" id={id} aria-label={name}>
                <div className="plate">
                  <div className="figure">
                    {rows.map(({ slug }, i) => <Sketch key={slug} id={slug} index={i} />)}
                  </div>
                </div>
                <div className="entries">
                  {rows.map(({ slug, title, summary }, i) => (
                    <a key={slug} className="entry" id={slug} data-view={i === 0 ? "" : undefined} href={`${lab}/tree/main/${slug}`}>
                      <h3>{title}</h3>
                      <p>{summary}</p>
                    </a>
                  ))}
                </div>
              </section>
            </Topic>
          );
        })}
        <Topic id="repositories" count={otherProjects.length}>
          <section className="collection" id="repositories" aria-label={topics.repositories[0]}>
            {otherProjects.map(p => (
              <a className="entry" id={p.repo} key={p.repo} href={`${profile}/${p.repo}`}>
                <h3>{p.title}</h3>
                <p>{p.summary}</p>
              </a>
            ))}
          </section>
        </Topic>
        <Topic id="applied" count={resumeProjects.length + 1}>
          <section className="collection" id="applied" aria-label={topics.applied[0]}>
            <article className="entry" id="paradox">
              <h3>{hackathon.title}</h3>
              <p>{hackathon.summary}</p>
              <small>{hackathon.award}</small>
            </article>
            {resumeProjects.map(({ title, stack, summary }) => (
              <article className="entry" key={title}>
                <h3>{title}</h3>
                <p>{summary}</p>
                <small>{stack}</small>
              </article>
            ))}
          </section>
        </Topic>
      </Reading>
      <nav className="sources" aria-label="Experiment resources">
        <a href="#selected">Featured</a>
        <a href={lab} aria-label="Lab code on GitHub">Lab code</a>
        <a href={`${lab}/blob/main/benchmarks/RESULTS.md`}>Benchmarks</a>
      </nav>
    </section>
  );
}
