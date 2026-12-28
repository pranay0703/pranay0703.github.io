import { changes } from "@/data/github";

export function Entry({ href, title, summary, meta }: {
  href?: string;
  title: string;
  summary: string;
  meta?: string;
}) {
  const text = (
    <>
      <div>
        <h3>{title}</h3>
        {meta && <span className="caption">{meta}</span>}
      </div>
      <p>{summary}</p>
      {href && <span aria-hidden="true" className="arrow">↗</span>}
    </>
  );
  return href ? <a className="entry" href={href}>{text}</a> : <article className="entry">{text}</article>;
}

export function Change({ change, showRepo = false }: {
  change: (typeof changes)[number];
  showRepo?: boolean;
}) {
  return (
    <a className="change" href={change.href}>
      <span className="source">
        {showRepo && <strong>{change.name}</strong>}
        <span className="number">#{change.number}</span>
      </span>
      <span>{change.summary}</span>
      <span aria-hidden="true" className="arrow">↗</span>
    </a>
  );
}

export function Index({ title, intro, sections, children }: {
  title: string;
  intro: React.ReactNode;
  sections: { id: string; name: string }[];
  children: React.ReactNode;
}) {
  return (
    <div className="directory">
      <header className="page-title">
        <h1>{title}</h1>
        <p>{intro}</p>
      </header>
      <div className="columns">
        <nav className="contents" aria-label={`Jump to a section in ${title}`}>
          {sections.map(({ id, name }) => <a href={`#${id}`} key={id}>{name}</a>)}
        </nav>
        <div className="chapters">{children}</div>
      </div>
    </div>
  );
}
