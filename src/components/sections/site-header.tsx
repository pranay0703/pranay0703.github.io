"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef } from "react";
import { links, trackSections } from "./navigation";
import { siteConfig } from "@/data/site";
import { Avatar } from "./avatar";

export function SiteHeader() {
  const path = usePathname();
  const root = path === "/";
  const bar = useRef<HTMLElement>(null);

  useEffect(() => trackSections(bar.current!, path === "/"), [path]);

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
      <div className="quick">
        <a className="github" href="https://github.com/pranay0703">GitHub</a>
        <a href={siteConfig.links.find(link => link.label === "Email")!.href} aria-label="Email">
          <span>Email</span>
          <svg className="envelope" width="22" height="22" viewBox="0 0 24 24" aria-hidden="true"
            stroke="currentColor" strokeWidth="1.65" strokeLinejoin="round" fill="none">
            <rect x="2" y="4.5" width="20" height="15" rx="2.5" />
            <path d="m3 6 9 7 9-7" />
          </svg>
        </a>
      </div>
    </header>
  );
}

export function SiteFooter() {
  return (
    <footer className="foot">
      <a href="#home" aria-label="Back to top">
        <span>Back to top</span>
        <svg aria-hidden="true" width="18" height="18" viewBox="0 0 20 20" fill="none"
          stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
          <path d="M10 17V3M4 9l6-6 6 6" />
        </svg>
      </a>
    </footer>
  );
}
