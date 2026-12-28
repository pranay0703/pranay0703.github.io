export function trackIllustrations(root: HTMLElement) {
  const mast = document.querySelector<HTMLElement>(".mast")!;
  const groups = Array.from(root.querySelectorAll<HTMLElement>(".experiments"), group => {
    const topic = group.closest("details")!;
    const summary = topic.querySelector("summary")!;
    const miniature = summary.querySelector("use")!;
    const entries = [...group.querySelectorAll<HTMLElement>(".entry")];
    const sketches = group.querySelectorAll("svg");
    let active = 0;

    function show(index: number) {
      if (active === index) return;
      entries[active].removeAttribute("data-view");
      sketches[active].removeAttribute("data-view");
      entries[index].setAttribute("data-view", "");
      sketches[index].setAttribute("data-view", "");
      miniature.setAttribute("href", `#drawing-${entries[index].id}`);
      active = index;
    }

    function read() {
      if (!topic.open) return;
      const box = group.getBoundingClientRect();
      if (!box.height || box.bottom < 0 || box.top > innerHeight) return;
      const rect = summary.getBoundingClientRect();
      const stacked = getComputedStyle(summary).position === "sticky";
      const top = mast.offsetHeight + (stacked && rect.top <= mast.offsetHeight + 1 ? rect.height : 0);
      const focused = entries.findIndex(entry => entry.matches(":focus-visible"));
      if (focused >= 0) {
        const bounds = entries[focused].getBoundingClientRect();
        if (bounds.bottom > top && bounds.top < innerHeight) return show(focused);
      }
      // A fixed reading line lets even the shortest first and last rows take a turn.
      const line = mast.offsetHeight + (stacked ? rect.height + 46 : 86);
      const index = entries.findIndex(entry => entry.getBoundingClientRect().bottom > line);
      show(index === -1 ? entries.length - 1 : index);
    }

    function preview(event: Event) {
      if (event instanceof PointerEvent && event.pointerType !== "mouse") return;
      const entry = (event.target as Element).closest<HTMLElement>(".entry");
      if (entry) show(entries.indexOf(entry));
    }

    group.addEventListener("pointerover", preview);
    group.addEventListener("pointerleave", read);
    group.addEventListener("focusin", preview);
    return {
      group, read,
      dispose() {
        group.removeEventListener("pointerover", preview);
        group.removeEventListener("pointerleave", read);
        group.removeEventListener("focusin", preview);
      },
    };
  });

  let frame = 0;
  function schedule() {
    if (!frame) frame = requestAnimationFrame(() => {
      frame = 0;
      groups.forEach(item => { if (visible.has(item.group)) item.read(); });
    });
  }
  // Closed topics and offscreen diagrams need no per-frame reading line.
  const visible = new Set<Element>();
  const observer = new IntersectionObserver(entries => {
    for (const entry of entries) {
      if (entry.isIntersecting) visible.add(entry.target);
      else visible.delete(entry.target);
    }
    if (visible.size) {
      window.addEventListener("scroll", schedule, { passive: true });
      schedule();
    } else window.removeEventListener("scroll", schedule);
  });
  groups.forEach(({ group }) => observer.observe(group));
  // Native disclosures remain usable without the optional bulk control.
  const button = root.parentElement!.querySelector<HTMLButtonElement>("[data-expand]")!;
  const caption = button.querySelector("[data-caption]")!;
  const ticks = button.querySelectorAll(".scale i");
  const topics = [...root.querySelectorAll("details")];
  const allOpen = () => topics.every(topic => topic.open);
  function sync() {
    caption.textContent = allOpen() ? "Collapse all" : "Expand all";
    ticks.forEach((tick, i) => tick.toggleAttribute("data-selected", topics[i].open));
    schedule();
  }
  function keepPlace(event: MouseEvent) {
    const summary = (event.target as Element).closest("summary");
    if (!summary) return;
    const topic = summary.closest("details")!;
    const top = topic.getBoundingClientRect().top;
    // On mobile the heading is also the close control. Return it to the same
    // screen position before its expanded content leaves the document.
    if (topic.open && top < mast.offsetHeight) {
      window.scrollBy({ top: top - mast.offsetHeight, behavior: "instant" });
    } else if (!topic.open && summary.getBoundingClientRect().bottom > innerHeight - 140) {
      summary.scrollIntoView({ block: "center" });
    }
  }
  function toggleAll() {
    const open = !allOpen();
    topics.forEach(topic => { topic.open = open; });
    sync();
  }
  button.hidden = false;
  button.addEventListener("click", toggleAll);
  root.addEventListener("click", keepPlace);
  root.addEventListener("toggle", sync, true);
  sync();
  const resize = new ResizeObserver(schedule);
  resize.observe(root);
  return () => {
    button.removeEventListener("click", toggleAll);
    root.removeEventListener("click", keepPlace);
    root.removeEventListener("toggle", sync, true);
    cancelAnimationFrame(frame);
    resize.disconnect();
    observer.disconnect();
    window.removeEventListener("scroll", schedule);
    groups.forEach(group => group.dispose());
  };
}
