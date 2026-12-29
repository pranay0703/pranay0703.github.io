// Ease vertical wheel input on the document itself. Keep touch, keyboard,
// browser zoom, scrollbar drags and the pull request reader native.
export function paceWheel() {
  const enabled = matchMedia("(any-pointer: fine) and (prefers-reduced-motion: no-preference)");
  let frame = 0;
  let lastTime = 0;
  let position = 0;
  let target = 0;

  function stop() {
    cancelAnimationFrame(frame);
    frame = 0;
  }

  function advance(now: number) {
    frame = 0;
    // A bookmark, focus change or scrollbar movement wins over a pending glide.
    if (Math.abs(scrollY - position) > 1) return;
    const remaining = target - position;
    // Wheel input can arrive just after the current frame timestamp.
    // Start moving on the first frame even in that case.
    const elapsed = lastTime ? now - lastTime : 8;
    lastTime = now;
    // Time-based decay keeps the same feel on 60 and 120 Hz displays.
    position += remaining * (1 - Math.exp(-elapsed / 52));
    if (Math.abs(target - position) < 0.75) position = target;
    window.scrollTo({ top: position, behavior: "instant" });
    if (position !== target) frame = requestAnimationFrame(advance);
  }

  function wheel(event: WheelEvent) {
    const { deltaY, deltaX } = event;
    if (event.defaultPrevented || !event.cancelable || event.deltaMode !== WheelEvent.DOM_DELTA_PIXEL ||
        event.ctrlKey || event.metaKey || event.altKey || event.shiftKey ||
        Math.abs(deltaY) <= Math.abs(deltaX) ||
        (event.target instanceof Element && event.target.closest('[data-dial]:not([data-passing]), textarea, select, [contenteditable]'))) {
      stop();
      return;
    }

    const y = scrollY;
    const limit = document.documentElement.scrollHeight - innerHeight;
    if (deltaY < 0 ? y <= 0 : y >= limit) {
      stop();
      return;
    }
    event.preventDefault();
    // Discard momentum on reversal. Fractional positions keep tiny trackpad
    // movements accumulating even when the browser rounds to whole pixels.
    if (!frame || Math.abs(y - position) > 1 || (target - position) * deltaY < 0) {
      position = target = y;
      lastTime = 0;
    }
    const distance = Math.abs(target - position) + Math.abs(deltaY);
    const gain = 1 - .36 * distance / (distance + 32);
    target = Math.max(0, Math.min(limit, target + deltaY * gain));
    if (!frame) frame = requestAnimationFrame(advance);
  }

  let listeners: AbortController | undefined;
  function configure() {
    stop();
    listeners?.abort();
    if (!enabled.matches) return;
    listeners = new AbortController();
    const { signal } = listeners;
    window.addEventListener("wheel", wheel, { passive: false, signal });
    for (const event of ["pointerdown", "keydown", "hashchange", "pagehide", "blur"]) {
      window.addEventListener(event, stop, { capture: true, signal });
    }
  }

  enabled.addEventListener("change", configure);
  configure();
  return () => {
    stop();
    listeners?.abort();
    enabled.removeEventListener("change", configure);
  };
}
