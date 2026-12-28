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
        <a href={siteConfig.links.find(link => link.label === "Email")!.href}>Email</a>
      </div>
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
