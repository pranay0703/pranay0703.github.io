import catalog from "./catalog.json";

export const profile = "https://github.com/pranay0703";
export const lab = `${profile}/counterexample-lab`;
export const { projects, groups, contributions } = catalog;
export const experiments = groups.flatMap((group) => group.items);
export const changes = contributions.flatMap(({ repo, name, changes }) =>
  changes.map(({ number, summary }) => ({
    name, repo, number, summary, href: `https://github.com/${repo}/pull/${number}`,
  })),
);

export const projectIndex = [
  ...experiments.map(({ slug, title, summary }) => ({
    id: slug, title, summary, href: `${lab}/tree/main/${slug}`,
  })),
  ...projects.map(({ repo, title, summary }) => ({
    id: repo, title, summary, href: `${profile}/${repo}`,
  })),
];
