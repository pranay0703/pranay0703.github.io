"use client";

import { useEffect, useRef } from "react";
import { trackIllustrations } from "./illustrations";

// Keep the illustrated margin in sync without re-rendering the article on scroll.
export function Reading({ children }: { children: React.ReactNode }) {
  const container = useRef<HTMLDivElement>(null);

  useEffect(() => trackIllustrations(container.current!), []);

  return <div data-illustrations="" ref={container}>{children}</div>;
}
