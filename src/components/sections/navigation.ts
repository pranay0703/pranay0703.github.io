import { paceWheel } from "./pace";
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
  const stopWheel = paceWheel();
  const stopJumps = sectionJumps();
  const stopFigures = bindFigures();
  const stopDial = bindDial();
  const nav = header.querySelector("nav")!;
  const tabs = [...nav.querySelectorAll("a")];
  const sections = links.map(([id]) => document.getElementById(id));
  const heading = document.querySelector<HTMLElement>(".identity h1");
  const icon = nav.querySelector("svg")!;
  let iconThreshold = Infinity;
  let last = -1;
  let frame = 0;
  let docked = false;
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

    // Swap only after the name has passed behind the sticky header.
    const showIcon = y >= iconThreshold;
    const changed = showIcon !== docked;
    if (changed) {
      docked = showIcon;
      header.toggleAttribute("data-docked", docked);
    }
    header.toggleAttribute("data-scrolled", y > 2);
    if (index < 0 || (index === last && !(index === 0 && changed))) return;
    if (index !== last) {
      const tab = tabs[index];
      tabs[last]?.removeAttribute("aria-current");
      tab.setAttribute("aria-current", "location");
      last = index;
    }
    const { x, width } = tabSizes[index];
    const rail = index === 0 && docked ? iconWidth : width;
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
    if (heading) iconThreshold = heading.getBoundingClientRect().bottom + window.scrollY - headerHeight;
    document.documentElement.style.setProperty("--mast", headerHeight + "px");
    tabs[last]?.removeAttribute("aria-current");
    last = -1;
    schedule();
  }
  const resize = new ResizeObserver(measure);
  resize.observe(header);
  resize.observe(document.body);
  sections.forEach(section => { if (section) resize.observe(section); });
  if (heading) resize.observe(heading);
  tabs.forEach(tab => resize.observe(tab));
  measure();
  window.addEventListener("scroll", schedule, { passive: true });
  window.addEventListener("hashchange", schedule);
  return () => {
    stopWheel();
    stopJumps();
    stopFigures();
    stopDial();
    document.documentElement.style.removeProperty("--mast");
    cancelAnimationFrame(frame);
    header.removeAttribute("data-docked");
    resize.disconnect();
    window.removeEventListener("scroll", schedule);
    window.removeEventListener("hashchange", schedule);
  };
}
