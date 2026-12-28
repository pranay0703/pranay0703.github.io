import { Change, Index } from "@/components/sections/catalog";
import { changes, contributions, profile } from "@/data/github";

export const metadata = {
  title: "Open source",
  description: "Merged pull requests by Venkata Pranay Bathini, with links to the patches and reviews.",
};

const sections = contributions.map(({ repo, name }) => ({
  id: repo.split("/")[1], name, repo,
}));

export default function ContributionsPage() {
  return (
    <Index
      title="Open source"
      intro={<>
        {changes.length} merged pull requests across {sections.length} repositories.{" "}
        <a href="https://github.com/search?q=author%3Apranay0703+is%3Apr+is%3Aopen+is%3Apublic&type=pullrequests">Open pull requests</a>
      </>}
      sections={sections}
    >
      {sections.map(({ id, repo, name }) => (
        <section id={id} key={repo}>
          <h2>{name}</h2>
          {changes.filter(c => c.repo === repo).map(change => (
            <Change key={change.href} change={change} />
          ))}
          {repo === "vlang/v" && (
            <p className="aside-note">
              The <a href={`${profile}/vstreamcheck/blob/main/examples/probe.v`}>vstreamcheck probe</a> reproduces
              the four reader bugs on older versions of V.
            </p>
          )}
        </section>
      ))}
    </Index>
  );
}
