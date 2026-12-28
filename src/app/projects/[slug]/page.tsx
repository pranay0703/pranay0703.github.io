// These URLs predate the catalog. Serve real projects instead of placeholder case studies.
export { default, metadata } from "../page";

export function generateStaticParams() {
  return ["atlas-checkout", "mercury-ops-canvas", "northstar-storyboard"].map(slug => ({ slug }));
}
