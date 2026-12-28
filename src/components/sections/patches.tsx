import { changes, contributions, profile } from "@/data/github";

// Keep each link in one place in the DOM. The full list keeps related fixes together.
const leading = new Map([
  ["vlang/v", 33903],
  ["jenkinsci/testng-plugin-plugin", 516],
  ["marimo-team/marimo", 8682],
]);
const repos = [...leading.keys(), ...contributions.map(c => c.repo).filter(repo => !leading.has(repo))];

export function OpenSource({ standalone = false }: { standalone?: boolean }) {
  const Title = standalone ? "h1" : "h2";
  return (
    <section className="chapter" id="open-source">
      <div className="section-title">
        <div>
          <Title>Open source</Title>
          <p className="merge-note">Merged pull requests</p>
        </div>
        <fieldset className="scope">
          <legend className="sr-only">Merged pull requests to display</legend>
          <label>
            <input type="radio" name="merges" value="selected" defaultChecked={!standalone} />
            <span>Selected</span>
          </label>
          <label>
            <input type="radio" name="merges" value="all" defaultChecked={standalone} />
            <span>All {changes.length}</span>
          </label>
        </fieldset>
      </div>
      <div className="patches">
        {repos.map(repo => {
          const group = changes.filter(c => c.repo === repo);
          const first = group.find(c => c.number === leading.get(repo));
          const rows = first ? [first, ...group.filter(c => c !== first)] : group;
          return (
            <section className="repository" id={repo.split("/")[1]} key={repo} data-lead={first ? "" : undefined}>
              <h3>{rows[0].name}</h3>
              <div>
                {rows.map(change => (
                  <a className="change" id={`pr-${repo.split("/")[1]}-${change.number}`} key={change.href}
                    data-extra={first !== change ? "" : undefined} href={change.href}>
                    <span>{change.summary}</span>
                    <span className="number"><span className="sr-only">{change.name} merged pull request </span>#{change.number}</span>
                  </a>
                ))}
              </div>
            </section>
          );
        })}
      </div>
      <nav className="sources patch-sources" aria-label="More on GitHub">
        <a href={`${profile}?tab=repositories`}>Repositories</a>
        <a href="https://github.com/search?q=author%3Apranay0703+is%3Apr+is%3Aopen+is%3Apublic&type=pullrequests">Open pull requests</a>
      </nav>
    </section>
  );
}
