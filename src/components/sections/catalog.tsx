import { Reading } from "./reading";
import { Sketch } from "./sketches";
import { contributions, changes, groups, lab, profile, projectIndex, projects } from "@/data/github";
import { hackathon, resumeEducation, resumeExperience, resumeProjects, resumePublications, resumeTechnicalSkills } from "@/data/resume";
import { siteConfig } from "@/data/site";
import { IntervalFigure, StreamFigure, TreeFigure } from "./figures";

const picks = [
  { id: "vstreamcheck", Figure: StreamFigure },
  { id: "roundpanel", Figure: TreeFigure },
  { id: "scrapetwins", Figure: IntervalFigure },
];

function selected(id: string) {
  return picks.some(pick => pick.id === id);
}

type SectionProps = { standalone?: boolean };

export function ProjectList({ standalone }: SectionProps) {
  const Title = standalone ? "h1" : "h2";
  return (
    <>
      <section className="selection">
        <Title>Selected projects</Title>
        <div className="picks">
          {picks.map(({ id, Figure }) => {
            const project = projectIndex.find(p => p.id === id)!;
            return (
              <a className="pick" href={project.href} key={id}>
                <Figure />
                <h3>{project.title}</h3>
                <p>{project.summary}</p>
              </a>
            );
          })}
        </div>
      </section>
      <section className="chapter" id="projects">
        <div className="section-title">
          <h2>More projects</h2>
          <nav aria-label="Experiment resources">
            <a href={lab}>Counterexample Lab</a>
            <a href={`${lab}/blob/main/benchmarks/RESULTS.md`}>Benchmarks</a>
          </nav>
        </div>
        <Reading>
          {groups.map(({ id, name, items }) => {
            const rows = items.filter(item => !selected(item.slug));
            return (
              <section className="group experiments" key={id} id={id}>
                <div className="plate">
                  <h3>{name}</h3>
                  <div className="figure">
                    {rows.map(({ slug }, i) => <Sketch key={slug} id={slug} index={i} />)}
                  </div>
                </div>
                <div className="entries">
                  {rows.map(({ slug, title, summary }, i) => (
                    <a key={slug} className="entry" data-view={i === 0 ? "" : undefined} href={`${lab}/tree/main/${slug}`}>
                      <h4>{title}</h4>
                      <p>{summary}</p>
                    </a>
                  ))}
                </div>
              </section>
            );
          })}
        </Reading>
        <section className="group" id="repositories">
          <h3>Other repositories</h3>
          <div>
            {projects.filter(p => !selected(p.repo)).map(p => (
              <a className="entry" key={p.repo} href={`${profile}/${p.repo}`}>
                <h4>{p.title}</h4>
                <p>{p.summary}</p>
              </a>
            ))}
          </div>
        </section>
        <section className="group" id="applied">
          <h3>Applied work</h3>
          <div>
            {resumeProjects.map(({ title, stack, summary }) => (
              <article className="entry" key={title}>
                <h4>{title}</h4>
                <p>{summary}</p>
                <small>{stack}</small>
              </article>
            ))}
            <article className="entry" id="paradox">
              <h4>{hackathon.title}</h4>
              <p>{hackathon.summary}</p>
              <small>{hackathon.award}</small>
            </article>
          </div>
        </section>
      </section>
    </>
  );
}

export function OpenSource({ standalone }: SectionProps) {
  const Title = standalone ? "h1" : "h2";
  return (
    <section className="chapter" id="open-source">
      <div className="section-title">
        <Title>Open source</Title>
        <span className="merged">{changes.length} merged pull requests</span>
        <a href="https://github.com/search?q=author%3Apranay0703+is%3Apr+is%3Aopen+is%3Apublic&type=pullrequests">Open pull requests</a>
      </div>
      {contributions.map(({ repo, name }) => (
        <section key={repo} className="group patches" id={repo.split("/")[1]}>
          <h3>{name}</h3>
          <div>
            {changes.filter(c => c.repo === repo).map(({ href, number, summary }) => (
              <a className="change" key={href} href={href}>
                <span>#{number}</span>
                <p>{summary}</p>
              </a>
            ))}
            {repo === "vlang/v" && (
              <a className="resource" href={`${profile}/vstreamcheck/blob/main/examples/probe.v`}>Reproduce the four reader bugs</a>
            )}
          </div>
        </section>
      ))}
    </section>
  );
}

export function Resume({ standalone }: SectionProps) {
  const Title = standalone ? "h1" : "h2";
  return (
    <section className="chapter" id="resume">
      <div className="section-title"><Title>Résumé</Title></div>
      <section className="group" id="experience">
        <h3>Experience</h3>
        <div>
          {resumeExperience.map(item => (
            <article className="entry" key={item.role}>
              <h4>{item.organization}</h4>
              <small>{item.dates} · {item.employmentType}</small>
              <p>{item.role}</p>
              <p>{item.bullets.join(" ")}</p>
            </article>
          ))}
        </div>
      </section>
      <section className="group" id="education">
        <h3>Education</h3>
        <div>
          {resumeEducation.map(item => (
            <article className="entry" key={item.institution}>
              <h4>{item.institution}</h4>
              <p>{item.degree}</p>
              <small>{item.dates}</small>
            </article>
          ))}
        </div>
      </section>
      <section className="group" id="skills">
        <h3>Technical skills</h3>
        <dl>
          {resumeTechnicalSkills.map(item => (
            <div key={item.category} className="skill">
              <dt>{item.category}</dt><dd>{item.details}</dd>
            </div>
          ))}
        </dl>
      </section>
      <section className="group" id="research">
        <h3>Research</h3>
        <div>
          {resumePublications.map(p => (
            <a className="entry" key={p.href} href={p.href}>
              <h4>{p.title}</h4>
              <small>{p.venue} · {p.year}</small>
            </a>
          ))}
          {standalone && <p>{hackathon.title} · {hackathon.award}</p>}
        </div>
      </section>
    </section>
  );
}

export function Contact({ standalone }: SectionProps) {
  const Title = standalone ? "h1" : "h2";
  return (
    <section className="chapter" id="contact">
      <div className="section-title"><Title>Contact</Title></div>
      <div className="group">
        <div>
          <h3>{siteConfig.location}</h3>
          <p>{siteConfig.availability}</p>
        </div>
        <div>
          {siteConfig.links.map(({ href, label, note }) => (
            <a className="address" href={href} key={label}><span>{label}</span><strong>{note}</strong></a>
          ))}
        </div>
      </div>
    </section>
  );
}
