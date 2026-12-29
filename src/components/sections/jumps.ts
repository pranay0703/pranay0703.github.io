// A short jump should reveal how two sections connect. Crossing thousands of
// pixels in the same time makes the copy illegible, so dissolve the distance.
// Native fragments still own focus, history and the URL. Never handle wheel or touch.
export function sectionJumps() {
  const root = document.documentElement;
  let latest = 0;
  const reduced = matchMedia("(prefers-reduced-motion: reduce)");

  function jump(event: MouseEvent) {
    if (event.defaultPrevented || event.button || event.metaKey || event.ctrlKey ||
        event.altKey || event.shiftKey || reduced.matches) return;
    // Let incoming bookmarks land immediately. WebKit can otherwise animate
    // toward an obsolete position while the initial layout is settling.
    const link = (event.target as Element).closest<HTMLAnchorElement>('a[href^="#"]');
    if (!link) return;
    root.setAttribute("data-smooth", "");
    if (!link.matches(".mast nav a, .foot a")) return;
    const target = document.getElementById(link.hash.slice(1));
    if (!target) return;

    const distance = target.getBoundingClientRect().top - parseFloat(getComputedStyle(root).scrollPaddingTop);
    if (Math.abs(distance) < innerHeight * 2 || !document.startViewTransition) return;

    event.preventDefault();
    const direction = distance < 0 ? "up" : "down";
    const sequence = ++latest;
    root.dataset.jump = direction;
    const transition = document.startViewTransition(() => {
      location.hash = link.hash;
      target.scrollIntoView({ behavior: "instant" });
    });
    const clear = () => {
      if (sequence === latest) delete root.dataset.jump;
    };
    transition.finished.then(clear, clear);
  }

  document.addEventListener("click", jump);
  return () => {
    root.removeAttribute("data-smooth");
    document.removeEventListener("click", jump);
  };
}
