import { bindFigures } from "./motion";
import { sectionJumps } from "./jumps";

export const links = [
  ["home", "Home"],
  ["open-source", "Open source"],
  ["projects", "Projects"],
  ["about", "About"],
];

export function trackSections(header: HTMLElement, root: boolean) {
  const stopJumps = sectionJumps();
  const stopFigures = bindFigures();
  const archive = document.querySelector<HTMLButtonElement>(".scope");
  const source = archive?.closest("section");
  function revealPatch() {
    const target = document.getElementById(location.hash.slice(1));
    if (!archive || !target?.closest(".repository") || target.getClientRects().length) return;
    archive.setAttribute("aria-expanded", "true");
    target.scrollIntoView({ behavior: "instant" });
  }
  function toggleArchive() {
    if (!archive || !source) return;
    const closing = archive.getAttribute("aria-expanded") === "true";
    archive.setAttribute("aria-expanded", String(!closing));
    if (closing && source.getBoundingClientRect().top < header.offsetHeight) {
      source.scrollIntoView({ behavior: "instant" });
    }
  }
  archive?.addEventListener("click", toggleArchive);
  revealPatch();
  window.addEventListener("hashchange", revealPatch);
  const nav = header.querySelector("nav")!;
  const tabs = [...nav.querySelectorAll("a")];
  const sections = links.map(([id]) => document.getElementById(id));
  const portrait = document.querySelector<SVGElement>(".identity .avatar");
  const icon = nav.querySelector("svg")!;
  const reduced = matchMedia("(prefers-reduced-motion: reduce)");
  let travel = 0;
  let ratio = 1;
  let last = -1;
  let frame = 0;
  let dock = -1;
  let tabSizes: { x: number; width: number }[] = [];
  let iconWidth = 0;

  function update() {
    frame = 0;
    const y = Math.max(0, window.scrollY);
    const line = header.offsetHeight + 64;
    const end = y + innerHeight >= document.documentElement.scrollHeight - 2;
    let index = sections.findIndex((section, i) => i > 0 && section);
    if (root) {
      index = Math.max(0, sections.findLastIndex(s => s && s.getBoundingClientRect().top <= line));
      if (end) {
        // On tall displays the final two links may share the same scroll limit.
        const target = sections.findIndex(s => s && "#" + s.id === location.hash &&
          s.getBoundingClientRect().top >= header.offsetHeight);
        index = target >= 0 ? target : links.length - 1;
      }
    }

    // Hand off the portrait when both centers coincide. No layout changes on scroll.
    const previousDock = dock;
    if (portrait && travel > 0) {
      const t = reduced.matches ? 0 : Math.min(1, y / travel);
      if (dock !== t) {
        dock = t;
        const eased = t * t * (3 - 2 * t);
        portrait.style.transform = reduced.matches ? "" : `scale(${1 - (1 - ratio) * eased})`;
        portrait.style.visibility = t === 1 ? "hidden" : "";
        header.style.setProperty("--label", String(Math.min(1, Math.max(0, (.82 - t) / .26))));
        header.toggleAttribute("data-docked", t === 1);
      }
    }
    header.toggleAttribute("data-scrolled", y > 2);
    if (index < 0 || (index === last && (index !== 0 || previousDock === dock))) return;
    if (index !== last) {
      const tab = tabs[index];
      tabs[last]?.removeAttribute("aria-current");
      tab.setAttribute("aria-current", "location");
      last = index;
    }
    const { x, width } = tabSizes[index];
    const rail = index === 0 ? width + (iconWidth - width) * dock : width;
    nav.style.setProperty("--rail", `translateX(${x}px) scaleX(${rail})`);
  }

  function schedule() {
    if (!frame) frame = requestAnimationFrame(update);
  }
  function measure() {
    document.documentElement.style.setProperty("--mast", header.offsetHeight + "px");
    tabSizes = tabs.map(tab => ({ x: tab.offsetLeft, width: tab.offsetWidth }));
    iconWidth = icon.clientWidth;
    if (portrait) {
      portrait.toggleAttribute("data-moving", !reduced.matches);
      const size = portrait.clientWidth;
      const box = portrait.getBoundingClientRect();
      travel = box.top + box.height / 2
        + window.scrollY - header.offsetHeight / 2;
      ratio = iconWidth / size;
    }
    last = dock = -1;
    tabs.forEach(a => a.removeAttribute("aria-current"));
    schedule();
  }
  const resize = new ResizeObserver(measure);
  resize.observe(header);
  resize.observe(document.body);
  if (portrait) resize.observe(portrait);
  tabs.forEach(tab => resize.observe(tab));
  measure();
  window.addEventListener("scroll", schedule, { passive: true });
  window.addEventListener("hashchange", schedule);
  reduced.addEventListener("change", measure);
  return () => {
    stopJumps();
    stopFigures();
    archive?.removeEventListener("click", toggleArchive);
    document.documentElement.style.removeProperty("--mast");
    window.removeEventListener("hashchange", revealPatch);
    cancelAnimationFrame(frame);
    header.removeAttribute("data-docked");
    header.style.removeProperty("--label");
    resize.disconnect();
    window.removeEventListener("scroll", schedule);
    window.removeEventListener("hashchange", schedule);
    reduced.removeEventListener("change", measure);
  };
}
