import { changes, contributions, groups, lab, profile, projectIndex, projects } from "@/data/github";
import { hackathon, resumeProjects } from "@/data/resume";
import { IntervalFigure, StreamFigure, TreeFigure, SmallFigure } from "./figures";
import { Reading } from "./reading";
import { Sketch } from "./sketches";
import { TopicMark } from "./topic-mark";

type SectionProps = { standalone?: boolean };

const picks = [
  { id: "vstreamcheck", Figure: StreamFigure },
  { id: "roundpanel", Figure: TreeFigure },
  { id: "scrapetwins", Figure: IntervalFigure },
];

function selected(id: string) {
  return picks.some(pick => pick.id === id);
}

export function Highlights({ standalone }: SectionProps) {
  const Title = standalone ? "h1" : "h2";
  return (
    <section className="selection">
      <Title>Selected projects</Title>
      <div className="picks">
        {picks.map(({ id, Figure }) => {
          const project = projectIndex.find(p => p.id === id)!;
          return (
            <a className="pick" id={id} href={project.href} key={id}>
              <Figure />
              <SmallFigure id={id} />
              <h3>{project.title}</h3>
              <p>{project.summary}</p>
            </a>
          );
        })}
      </div>
    </section>
  );
}

const topics: Record<string, [string, string]> = {
  storage: ["Storage & recovery", "Backups, crashes and missing transactions"],
  releases: ["Compatibility", "Version conflicts, build order and offline edits"],
  timing: ["Timing", "Late data, retry loops and missed connections"],
  measurements: ["Measurement", "Sampling gaps, ambiguous totals and outages"],
  repositories: ["Models & visualizations", "Story logic, song data and supply chains"],
  applied: ["Data & simulation", "Shipments, adoption, outages and a 3D puzzle"],
};

function Topic({ id, count, firstSketch, standalone, children }: SectionProps & {
  id: string; count: number; firstSketch?: string; children: React.ReactNode;
}) {
  const [title, hint] = topics[id];
  return (
    <details className="topic" data-topic={id} open={standalone}>
      <summary>
        <TopicMark topic={id} />
        <span className="topic-name">{title}</span>
        <span className="hint">{hint}</span>
        <span className="count">{count}<span> projects</span></span>
        {firstSketch && (
          <svg className="mobile-sketch figure" viewBox="0 0 320 156" aria-hidden="true">
            <use href={`#drawing-${firstSketch}`} />
          </svg>
        )}
      </summary>
      {children}
    </details>
  );
}

const otherProjects = projects.filter(p => !selected(p.repo));

export function ProjectList({ standalone }: SectionProps) {
  return (
    <section className="chapter" id="projects">
      <div className="section-title">
        <h2>More projects</h2>
        <button type="button" data-expand="" hidden>Expand all</button>
      </div>
      <Reading>
        {groups.map(({ id, name, items }) => {
          const rows = items.filter(item => !selected(item.slug));
          return (
            <Topic key={id} id={id} count={rows.length} firstSketch={rows[0].slug} standalone={standalone}>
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
        <Topic id="repositories" count={otherProjects.length} standalone={standalone}>
          <section className="collection" id="repositories" aria-label={topics.repositories[0]}>
            {otherProjects.map(p => (
              <a className="entry" id={p.repo} key={p.repo} href={`${profile}/${p.repo}`}>
                <h3>{p.title}</h3>
                <p>{p.summary}</p>
              </a>
            ))}
          </section>
        </Topic>
        <Topic id="applied" count={resumeProjects.length + 1} standalone={standalone}>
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
        <a href={lab}>Counterexample Lab</a>
        <a href={`${lab}/blob/main/benchmarks/RESULTS.md`}>Benchmarks</a>
      </nav>
    </section>
  );
}

// Three changes that can be understood from the symptom alone.
const featured = [
  ["vlang/v", 33903],
  ["jenkinsci/testng-plugin-plugin", 516],
  ["marimo-team/marimo", 8682],
] as const;
const highlights = featured.map(([repo, number]) => changes.find(c => c.repo === repo && c.number === number)!);
const rest = changes.filter(change => !highlights.includes(change));

function Patch({ change, id }: { change: (typeof changes)[number]; id?: string }) {
  return (
    <a className="change" id={id} href={change.href}>
      <strong>{change.name}</strong>
      <span>{change.summary}</span>
      <span className="number">#{change.number}</span>
    </a>
  );
}

export function OpenSource({ standalone }: SectionProps) {
  const Title = standalone ? "h1" : "h2";
  return (
    <section className="chapter" id="open-source">
      <div className="section-title">
        <Title>Open source</Title>
        <span className="merged">{changes.length} merged pull requests</span>
      </div>
      {highlights.map(change => (
        <Patch change={change} key={change.href}
          id={rest.some(c => c.repo === change.repo) ? undefined : change.repo.split("/")[1]} />
      ))}
      <details className="patches" open={standalone}>
        <summary>
          <span className="closed-label">{rest.length} more merged pull requests</span>
          <span className="open-label">Show fewer pull requests</span>
          <span className="hint">{[...new Set(rest.map(c => c.name.split(" · ")[0]))].join(", ")}</span>
        </summary>
        <div>
          {contributions.map(({ repo }) =>
            rest.filter(change => change.repo === repo).map((change, i) =>
              <Patch change={change} key={change.href} id={i === 0 ? repo.split("/")[1] : undefined} />
            )
          )}
          <nav className="sources" aria-label="More on GitHub">
            <a href={`${profile}/vstreamcheck/blob/main/examples/probe.v`}>Reproduce the four reader bugs</a>
            <a href="https://github.com/search?q=author%3Apranay0703+is%3Apr+is%3Aopen+is%3Apublic&type=pullrequests">Open pull requests</a>
          </nav>
        </div>
      </details>
    </section>
  );
}
