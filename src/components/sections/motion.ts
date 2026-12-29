// Let the browser run the timeline. Leaving the viewport suspends it without losing the reader's pause.
export function bindFigures() {
  const control = document.querySelector<HTMLButtonElement>(".playback");
  const selection = control?.closest<HTMLElement>(".selection");
  if (!selection || !control) return () => {};

  const visible = new Set<Element>();
  let paused = false;
  function sync() {
    selection!.toggleAttribute("data-running", visible.size > 0 && !document.hidden && !paused);
  }
  function toggle() {
    paused = !paused;
    control!.toggleAttribute("data-paused", paused);
    sync();
  }
  // Stacked illustrations start their own demonstration as they enter the reading area.
  const observer = new IntersectionObserver(entries => {
    for (const entry of entries) {
      const shown = entry.intersectionRatio >= .4;
      entry.target.toggleAttribute("data-visible", shown);
      if (shown) visible.add(entry.target);
      else visible.delete(entry.target);
    }
    sync();
  }, { threshold: .4 });
  selection.querySelectorAll(".project .figure").forEach(figure => observer.observe(figure));
  control.addEventListener("click", toggle);
  document.addEventListener("visibilitychange", sync);
  return () => {
    observer.disconnect();
    control.removeEventListener("click", toggle);
    document.removeEventListener("visibilitychange", sync);
  };
}
