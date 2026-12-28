import { Entry, Index } from "@/components/sections/catalog";
import { experiments, groups, lab, profile, projects } from "@/data/github";
import { resumeProjects, hackathon } from "@/data/resume";

export const metadata = {
  title: "Projects",
  description: "Software experiments, developer tools and data projects by Venkata Pranay Bathini.",
};

export default function ProjectsPage() {
  return (
    <Index
      title="Projects"
      intro={<>
        <a href={lab}>Counterexample Lab</a> is a collection of {experiments.length} experiments in Python, Go and C++.
        Each comes with a case you can run. <a href={`${lab}/blob/main/benchmarks/RESULTS.md`}>Read the benchmarks.</a>
      </>}
      sections={[
        ...groups,
        { id: "repositories", name: "Other repositories" },
        { id: "applied", name: "Applied work" },
      ]}
    >
      {groups.map(({ id, name, items }) => (
        <section key={id} id={id}>
          <h2>{name}</h2>
          {items.map(({ title, slug, summary }) => (
            <Entry key={slug} title={title} summary={summary} href={`${lab}/tree/main/${slug}`} />
          ))}
        </section>
      ))}
      <section id="repositories">
        <h2>Other repositories</h2>
        {projects.map(({ repo, title, summary }) => (
          <Entry key={repo} title={title} summary={summary} href={`${profile}/${repo}`} />
        ))}
      </section>
      <section id="applied">
        <h2>Applied work</h2>
        {resumeProjects.map(({ title, stack, summary }) => (
          <Entry key={title} title={title} summary={summary} meta={stack} />
        ))}
        <Entry title={hackathon.title} summary={hackathon.summary} meta={hackathon.award} />
      </section>
    </Index>
  );
}
