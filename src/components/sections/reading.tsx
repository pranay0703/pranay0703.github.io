"use client";

import { useEffect, useRef } from "react";

// Keep the illustrated margin in sync without re-rendering the article on scroll.
export function Reading({ children }: { children: React.ReactNode }) {
  const container = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const root = container.current!;
    const mast = document.querySelector<HTMLElement>(".mast")!;
    const groups = Array.from(root.querySelectorAll<HTMLElement>(".experiments"), group => {
      const plate = group.querySelector<HTMLElement>(".plate")!;
      const entries = [...group.querySelectorAll<HTMLElement>(".entry")];
      const sketches = group.querySelectorAll("svg");
      let active = 0;

      function show(index: number) {
        if (active === index) return;
        entries[active].removeAttribute("data-view");
        sketches[active].removeAttribute("data-view");
        entries[index].setAttribute("data-view", "");
        sketches[index].setAttribute("data-view", "");
        active = index;
      }

      function read() {
        const box = group.getBoundingClientRect();
        if (box.bottom < 0 || box.top > innerHeight) return;
        const rect = plate.getBoundingClientRect();
        const stacked = rect.width > box.width * .75;
        const top = mast.offsetHeight + (stacked && rect.top <= mast.offsetHeight + 1 ? rect.height : 0);
        const focused = entries.findIndex(entry => entry.matches(":focus-visible"));
        if (focused >= 0) {
          const bounds = entries[focused].getBoundingClientRect();
          if (bounds.bottom > top && bounds.top < innerHeight) return show(focused);
        }
        // A fixed reading line lets even the shortest first and last rows take a turn.
        const line = mast.offsetHeight + (stacked && innerHeight > 520 ? rect.height + 46 : 86);
        const index = entries.findIndex(entry => entry.getBoundingClientRect().bottom > line);
        show(index === -1 ? entries.length - 1 : index);
      }

      function preview(event: Event) {
        if (event instanceof PointerEvent && event.pointerType !== "mouse") return;
        const entry = (event.target as Element).closest<HTMLElement>(".entry");
        if (entry) show(entries.indexOf(entry));
      }

      group.addEventListener("pointermove", preview);
      group.addEventListener("pointerleave", read);
      group.addEventListener("focusin", preview);
      return {
        read,
        dispose() {
          group.removeEventListener("pointermove", preview);
          group.removeEventListener("pointerleave", read);
          group.removeEventListener("focusin", preview);
        },
      };
    });

    let frame = 0;
    function schedule() {
      if (!frame) frame = requestAnimationFrame(() => {
        frame = 0;
        groups.forEach(group => group.read());
      });
    }
    const resize = new ResizeObserver(schedule);
    resize.observe(root);
    window.addEventListener("scroll", schedule, { passive: true });
    return () => {
      cancelAnimationFrame(frame);
      resize.disconnect();
      window.removeEventListener("scroll", schedule);
      groups.forEach(group => group.dispose());
    };
  }, []);

  return <div ref={container}>{children}</div>;
}
