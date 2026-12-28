import { bindDial } from "./dial";
import { bindFigures } from "./motion";
import { sectionJumps } from "./jumps";

export const links = [
  ["home", "Home"],
  ["about", "About"],
  ["open-source", "Open source"],
  ["projects", "Projects"],
];

export function trackSections(header: HTMLElement, root: boolean) {
  const stopJumps = sectionJumps();
  const stopFigures = bindFigures();
  const stopDial = bindDial();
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
  let headerHeight = 0;
  let pageHeight = 0;
  let tops: number[] = [];

  function update() {
    frame = 0;
    const y = Math.max(0, window.scrollY);
    const line = y + headerHeight + 64;
    const end = y + innerHeight >= pageHeight - 2;
    let index = sections.findIndex((section, i) => i > 0 && section);
    if (root) {
      index = Math.max(0, tops.findLastIndex(top => top <= line));
      if (end) {
        // On tall displays the final two links may share the same scroll limit.
        const target = sections.findIndex((s, i) => s && "#" + s.id === location.hash &&
          tops[i] >= y + headerHeight);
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
    // Recalculate boundaries on resize and disclosure changes, not every frame.
    headerHeight = header.offsetHeight;
    pageHeight = document.documentElement.scrollHeight;
    tops = sections.map(section => section ? section.getBoundingClientRect().top + window.scrollY : Infinity);
    tabSizes = tabs.map(tab => ({ x: tab.offsetLeft, width: tab.offsetWidth }));
    iconWidth = icon.clientWidth;
    if (portrait) {
      const size = portrait.clientWidth;
      const box = portrait.getBoundingClientRect();
      travel = box.top + box.height / 2
        + window.scrollY - headerHeight / 2;
      ratio = iconWidth / size;
    }
    document.documentElement.style.setProperty("--mast", headerHeight + "px");
    portrait?.toggleAttribute("data-moving", !reduced.matches);
    tabs[last]?.removeAttribute("aria-current");
    last = dock = -1;
    schedule();
  }
  const resize = new ResizeObserver(measure);
  resize.observe(header);
  resize.observe(document.body);
  sections.forEach(section => { if (section) resize.observe(section); });
  if (portrait) resize.observe(portrait);
  tabs.forEach(tab => resize.observe(tab));
  measure();
  window.addEventListener("scroll", schedule, { passive: true });
  window.addEventListener("hashchange", schedule);
  reduced.addEventListener("change", measure);
  return () => {
    stopJumps();
    stopFigures();
    stopDial();
    document.documentElement.style.removeProperty("--mast");
    cancelAnimationFrame(frame);
    header.removeAttribute("data-docked");
    header.style.removeProperty("--label");
    resize.disconnect();
    window.removeEventListener("scroll", schedule);
    window.removeEventListener("hashchange", schedule);
    reduced.removeEventListener("change", measure);
  };
}
