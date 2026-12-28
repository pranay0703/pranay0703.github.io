export type NoteKind = "note" | "experiment" | "ship" | "link";

export type NoteItem = {
  slug: string;
  title: string;
  excerpt: string;
  kind: NoteKind;
  date: string;
  tags: string[];
};

export type ProjectOutcome = {
  label: string;
  value: string;
};

export type ProjectVisual = {
  title: string;
  caption: string;
  tones: [string, string];
};

export type ProjectCaseStudy = {
  context: string;
  problem: string;
  role: string;
  team: string;
  constraints: string[];
  approach: string[];
  outcomes: ProjectOutcome[];
  reflection: string;
  visuals: ProjectVisual[];
};

export type ProjectStatus = "shipped" | "in-progress" | "concept";

export type Project = {
  slug: string;
  title: string;
  tagline: string;
  summary: string;
  year: string;
  role: string;
  client: string;
  category: string;
  status: ProjectStatus;
  stack: string[];
  cover: [string, string];
  caseStudy: ProjectCaseStudy;
};
