export function trackIllustrations(root: HTMLElement) {
  const mast = document.querySelector<HTMLElement>(".mast")!;
  const hover = matchMedia("(hover: hover)");
  const groups = Array.from(root.querySelectorAll<HTMLElement>(".experiments"), group => {
    const topic = group.closest("details")!;
    const summary = topic.querySelector("summary")!;
    const miniatures = summary.querySelectorAll("use");
    const entries = [...group.querySelectorAll<HTMLElement>(".entry")];
    const sketches = group.querySelectorAll("svg");
    let active = 0;

    function show(index: number) {
      if (active === index) return;
      entries[active].removeAttribute("data-view");
      sketches[active].removeAttribute("data-view");
      entries[index].setAttribute("data-view", "");
      sketches[index].setAttribute("data-view", "");
      miniatures[active].removeAttribute("data-view");
      miniatures[index].setAttribute("data-view", "");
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
      // Scrolling moves new rows under a stationary cursor and fires pointerover.
      // Only a deliberate mouse move should override the reading position.
      if (event instanceof PointerEvent && (!hover.matches || event.pointerType !== "mouse" ||
          (!event.movementX && !event.movementY))) return;
      const entry = (event.target as Element).closest<HTMLElement>(".entry");
      if (entry) show(entries.indexOf(entry));
    }

    group.addEventListener("pointermove", preview);
    group.addEventListener("pointerleave", read);
    group.addEventListener("focusin", preview);
    return {
      group, read,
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
  const ticks = root.parentElement!.querySelectorAll(".section-title .scale i");
  const topics = [...root.querySelectorAll("details")];
  function sync() {
    ticks.forEach((tick, i) => tick.toggleAttribute("data-selected", topics[i].open));
    schedule();
  }

  // A tap toggles immediately. Briefly show the next available action on
  // devices without hover, without stealing focus or delaying navigation.
  let feedback: HTMLElement | undefined;
  let timeout = 0;
  function clearFeedback() {
    clearTimeout(timeout);
    feedback?.removeAttribute("data-feedback");
    feedback = undefined;
  }
  function keepPlace(event: MouseEvent) {
    const summary = (event.target as Element).closest("summary");
    if (!summary) return;
    const topic = summary.closest("details")!;
    clearFeedback();
    const touch = ("pointerType" in event && event.pointerType === "touch") || !hover.matches;
    feedback = summary;
    summary.setAttribute("data-feedback", "");
    timeout = window.setTimeout(clearFeedback, touch ? 1250 : 360);
    const top = topic.getBoundingClientRect().top;
    // On mobile the heading is also the close control. Return it to the same
    // screen position before its expanded content leaves the document.
    if (topic.open && top < mast.offsetHeight) {
      window.scrollBy({ top: top - mast.offsetHeight, behavior: "instant" });
    } else if (!topic.open && summary.getBoundingClientRect().bottom > innerHeight - 140) {
      const behavior = matchMedia("(prefers-reduced-motion: reduce)").matches ? "instant" : "smooth";
      summary.scrollIntoView({ block: "center", behavior });
    }
  }
  root.addEventListener("click", keepPlace);
  root.addEventListener("toggle", sync, true);
  sync();
  const resize = new ResizeObserver(schedule);
  resize.observe(root);
  return () => {
    clearFeedback();
    root.removeEventListener("click", keepPlace);
    root.removeEventListener("toggle", sync, true);
    cancelAnimationFrame(frame);
    resize.disconnect();
    observer.disconnect();
    window.removeEventListener("scroll", schedule);
    groups.forEach(group => group.dispose());
  };
}
