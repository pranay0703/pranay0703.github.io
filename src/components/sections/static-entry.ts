// Production HTML is already complete. Attach only the behaviours present here.
import { trackSections } from "./navigation";
import { trackIllustrations } from "./illustrations";

const header = document.querySelector<HTMLElement>(".mast");
if (header) trackSections(header, !!document.querySelector(".identity"));
const projects = document.querySelector<HTMLElement>("[data-illustrations]");
if (projects) trackIllustrations(projects);
