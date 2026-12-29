import { Scale } from "./scale";
import { changes, profile } from "@/data/github";

// Space out fixes from the same codebase. Unlisted additions remain reachable.
const order = [33577, 516, 2524, 37722, 110, 1634, 37707, 128, 36300, 8682, 36276, 109, 36288, 1637, 33903, 127];
const ranks = new Map(order.map((number, i) => [number, i]));
const rank = (number: number) => ranks.get(number) ?? order.length;
const entries = changes.toSorted((a, b) => rank(a.number) - rank(b.number));

export function OpenSource({ standalone = false }: { standalone?: boolean }) {
  const Title = standalone ? "h1" : "h2";
  return (
    <section className="chapter" id="open-source">
      <div className="contribution-window">
        <div className="reader-head">
          <div className="section-title">
            <Title>Open source</Title>
            <div className="merge-line">
              <p className="merge-note" id="merge-label">Merged pull requests</p>
              <div className="dial-controls" hidden>
                <span className="dial-hint" aria-hidden="true">Scroll over rows</span>
                <button type="button" aria-controls="merged" aria-label="Previous pull request">
                  <svg viewBox="0 0 20 20" aria-hidden="true"><path d="m4 13 6-6 6 6" /></svg>
                </button>
                <Scale count={entries.length} selected={3} />
                <button type="button" aria-controls="merged" aria-label="Next pull request">
                  <svg viewBox="0 0 20 20" aria-hidden="true"><path d="m4 7 6 6 6-6" /></svg>
                </button>
                <span className="sr-only" id="dial-help">Use the buttons or up and down arrow keys to browse more pull requests.</span>
                <span className="sr-only" role="status" />
              </div>
            </div>
          </div>
          <div className="reader-track" aria-hidden="true" />
        </div>
        <div className="patches" id="merged" role="region" aria-labelledby="merge-label">
          <div className="patch-list">
            {entries.map((change, index) => {
              const slug = change.repo.split("/")[1];
              const first = entries.findIndex(c => c.repo === change.repo) === index;
              return (
                <a className="change" id={`pr-${slug}-${change.number}`} key={change.href} href={change.href}>
                  <span className="patch-content">
                    <span className="repo-name" id={first ? slug : undefined}>{change.name}</span>
                    <span className="patch-summary">{change.summary}</span>
                    <span className="number"><span className="sr-only">Merged pull request </span>#{change.number}</span>
                  </span>
                </a>
              );
            })}
          </div>
        </div>
        <div className="reader-foot">
          <nav className="sources patch-sources" aria-label="More on GitHub">
            <a href={`${profile}?tab=repositories`}>Repositories</a>
            <a href="https://github.com/search?q=author%3Apranay0703+is%3Apr+is%3Aopen+is%3Apublic&type=pullrequests">Open pull requests</a>
          </nav>
        </div>
      </div>
    </section>
  );
}
