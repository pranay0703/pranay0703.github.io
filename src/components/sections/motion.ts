// Let the browser run the timeline. Leaving the viewport suspends it without losing the reader's pause.
export function bindFigures() {
  const control = document.querySelector<HTMLButtonElement>(".playback");
  const selection = control?.closest<HTMLElement>(".selection");
  if (!selection || !control) return () => {};

  let inView = false;
  let paused = false;
  function sync() {
    selection!.toggleAttribute("data-running", inView && !document.hidden && !paused);
  }
  function toggle() {
    paused = !paused;
    control!.toggleAttribute("data-paused", paused);
    sync();
  }
  const observer = new IntersectionObserver(([entry]) => {
    inView = entry.isIntersecting;
    sync();
  });
  observer.observe(selection);
  control.addEventListener("click", toggle);
  document.addEventListener("visibilitychange", sync);
  return () => {
    observer.disconnect();
    control.removeEventListener("click", toggle);
    document.removeEventListener("visibilitychange", sync);
  };
}
