"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef } from "react";
import { Avatar } from "./avatar";

const links = [
  ["home", "Home"],
  ["projects", "Projects"],
  ["open-source", "Open source"],
  ["resume", "Résumé"],
  ["contact", "Contact"],
];

export function SiteHeader() {
  const path = usePathname();
  const root = path === "/";
  const bar = useRef<HTMLElement>(null);

  useEffect(() => {
    const header = bar.current!;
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

    function update() {
      frame = 0;
      const y = Math.max(0, window.scrollY);
      const line = header.offsetHeight + 64;
      const end = y + innerHeight >= document.documentElement.scrollHeight - 2;
      const index = root
        ? end ? links.length - 1 : Math.max(0, sections.findLastIndex(s => s && s.getBoundingClientRect().top <= line))
        : sections.findIndex((s, i) => i > 0 && s);

      // Hand off the portrait when both centers coincide. No layout changes on scroll.
      if (portrait && travel > 0) {
        const t = Math.min(1, y / travel);
        if (dock !== t) {
          dock = t;
          const eased = t * t * (3 - 2 * t);
          portrait.style.transform = reduced.matches ? "" : `scale(${1 - (1 - ratio) * eased})`;
          portrait.style.visibility = t === 1 ? "hidden" : "";
          header.style.setProperty("--label", String(reduced.matches ? +(t < 1) : Math.max(0, 1 - t * 1.6)));
          header.toggleAttribute("data-docked", t === 1);
        }
      }
      header.toggleAttribute("data-scrolled", y > 2);
      if (index !== last && index >= 0) {
        const tab = tabs[index];
        tabs[last]?.removeAttribute("aria-current");
        tab.setAttribute("aria-current", "location");
        nav.style.setProperty("--rail", `translateX(${tab.offsetLeft}px) scaleX(${tab.offsetWidth})`);
        last = index;
      }
    }

    function schedule() {
      if (!frame) frame = requestAnimationFrame(update);
    }
    function measure() {
      if (portrait) {
        const size = portrait.clientWidth;
        travel = portrait.getBoundingClientRect().top + portrait.getBoundingClientRect().height / 2
          + window.scrollY - header.offsetHeight / 2;
        ratio = icon.clientWidth / size;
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
    reduced.addEventListener("change", measure);
    return () => {
      cancelAnimationFrame(frame);
      resize.disconnect();
      window.removeEventListener("scroll", schedule);
      reduced.removeEventListener("change", measure);
    };
  }, [root]);

  return (
    <header className="mast" ref={bar}>
      <a className="skip" href="#main">Skip to content</a>
      <nav aria-label="Main">
        {links.map(([id, label]) => {
          const content = <>{id === "home" && <Avatar />}<span>{label}</span></>;
          return root
            ? <a key={id} href={`#${id}`}>{content}</a>
            : <Link key={id} href={`/#${id}`}>{content}</Link>;
        })}
      </nav>
      <a className="github" href="https://github.com/pranay0703">GitHub</a>
    </header>
  );
}

export function SiteFooter() {
  return (
    <footer className="foot">
      <a href="#home">Back to top</a>
    </footer>
  );
}
