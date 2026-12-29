export function bindDial() {
  const viewport = document.querySelector<HTMLElement>("#merged");
  const controls = document.querySelector<HTMLElement>(".dial-controls");
  if (!viewport || !controls) return () => {};
  const mobile = matchMedia("(max-width: 760px), (pointer: coarse)");
  // A reload may restore an old pixel position after the preceding disclosures
  // close. Correct a missed deep link once, without tracking the user's scroll.
  const hash = location.hash;
  let anchor = 0;
  function restoreLink(event: PageTransitionEvent) {
    if (event.persisted || !mobile.matches) return;
    anchor = requestAnimationFrame(() => {
      const target = document.getElementById(hash.slice(1));
      if (location.hash !== hash || !target?.closest("#projects .entry")) return;
      const rect = target.getBoundingClientRect();
      if (rect.top < document.querySelector(".mast")!.clientHeight || rect.top >= innerHeight) {
        target.scrollIntoView({ behavior: "instant" });
      }
    });
  }
  if (hash && (performance.getEntriesByType("navigation")[0] as PerformanceNavigationTiming)?.type === "reload") {
    window.addEventListener("pageshow", restoreLink, { once: true });
  }
  const stop = bindList(viewport, controls, mobile);
  return () => {
    window.removeEventListener("pageshow", restoreLink);
    cancelAnimationFrame(anchor);
    stop();
  };
}

function bindList(viewport: HTMLElement, controls: HTMLElement, mobile: MediaQueryList) {
  const section = viewport.closest("section")!;
  const panel = section.querySelector<HTMLElement>(".contribution-window")!;
  const mast = document.querySelector<HTMLElement>(".mast")!;
  const title = panel.querySelector<HTMLElement>(".section-title")!;
  const links = panel.querySelector<HTMLElement>(".patch-sources")!;
  const track = panel.querySelector<HTMLElement>(".reader-track")!;
  const list = viewport.querySelector<HTMLElement>(".patch-list")!;
  const rows = [...list.querySelectorAll("a")];
  const marks = [...controls.querySelectorAll("i")];
  const [back, next] = controls.querySelectorAll("button");
  const status = controls.querySelector<HTMLElement>('[role="status"]')!;
  const reduced = matchMedia("(prefers-reduced-motion: reduce)");
  let visible = 3;
  let last = rows.length - visible;
  if (last <= 0) return () => {};

  let dock = 0;
  let step = 0;
  let first = -1;
  let destination: number | undefined;
  let timer = 0;
  let pageTimer = 0;
  let position = 0;
  let startState: boolean | undefined;
  let endState: boolean | undefined;
  let previousOpacity = -1;
  let drag: { id: number; y: number; top: number } | undefined;
  // One preview slot. It starts below the list and moves above it after the first step.
  let peek = 0;
  let portion = 0;
  const offsetFor = (index: number) => Math.max(0, index * step - peek);
  const clamp = (n: number) => Math.max(0, Math.min(last, n));

  // Phone rows scroll natively. Only the controls follow the reading position.
  let previousOffset = -1;
  const render = () => {
    if (!step) return;
    let offset = viewport.scrollTop;
    if (dock) {
      const delta = dock - section.getBoundingClientRect().top;
      offset = delta < 1 ? 0 : delta >= offsetFor(last) - 1 ? offsetFor(last) : delta;
      if (offset === previousOffset) return;
      previousOffset = offset;
    }
    const start = offset <= 0;
    const end = offset >= offsetFor(last) - 1;
    const raw = offset < offsetFor(1) ? offset / offsetFor(1) : (offset + peek) / step;
    // Row controls land on device pixels, which may be fractional in CSS.
    position = start ? 0 : end ? last : clamp(Math.abs(raw - Math.round(raw)) * step < 1 ? Math.round(raw) : raw);
    const index = Math.round(position);
    if (!dock) {
      const travel = Math.min(offsetFor(last), Math.max(0, offset));
      viewport.style.setProperty("--progress", String(travel / offsetFor(last)));
    }
    if (startState !== start) {
      startState = start;
      viewport.toggleAttribute("data-start", start);
      track.toggleAttribute("data-leading", start);
      back.setAttribute("aria-disabled", String(start));
    }
    if (endState !== end) {
      endState = end;
      next.setAttribute("aria-disabled", String(end));
    }
    if (!dock) {
      const opacity = Math.max(0, 1 - position);
      if (opacity !== previousOpacity) {
        previousOpacity = opacity;
        viewport.style.setProperty("--edge-opacity", String(opacity));
      }

      // Only the previews crossing the edge need a filter or an attribute change.
      rows.forEach((row, i) => {
        const above = position - i;
        const bottom = start && i === visible;
        const inFade = above > .45 && above < 2;
        if (bottom || inFade) {
          const edge = bottom ? "bottom" : "top";
          if (row.dataset.edge !== edge) row.dataset.edge = edge;
          const intensity = bottom ? 1 : Math.min(1, (above - .45) / .55);
          row.style.setProperty("--edge-blur", String(intensity));
        } else if (row.dataset.edge) {
          delete row.dataset.edge;
          row.style.removeProperty("--edge-blur");
        }
      });
    }
    if (index === first) return;
    if (dock) track.style.setProperty("--marker", offsetFor(index) * portion + "px");
    rows.forEach((row, i) => {
      const shown = i >= index && i < index + visible;
      if (first >= 0 && shown === (i >= first && i < first + visible)) return;
      row.tabIndex = shown ? 0 : -1;
      marks[i].toggleAttribute("data-selected", shown);
    });
    first = index;
  };

  const settle = () => {
    if (!step || drag) return;
    // Leave a wheel or scrollbar gesture exactly where the reader stopped.
    destination = undefined;
    if (rows.some(row => row.tabIndex < 0 && row === document.activeElement)) {
      viewport.focus({ preventScroll: true });
    }
    status.textContent = rows.slice(first, first + visible).map(row =>
      row.querySelector(".repo-name")!.textContent + " " + row.querySelector(".number")!.textContent
    ).join(", ");
  };
  const stopIntro = () => {
    intro.disconnect();
    viewport.removeAttribute("data-intro");
  };
  const queueSettle = () => {
    clearTimeout(timer);
    timer = window.setTimeout(settle, 110);
  };
  const onScroll = () => {
    if (viewport.hasAttribute("data-intro")) stopIntro();
    render();
    queueSettle();
  };
  const move = (index: number, instant = false) => {
    if (!step) return;
    destination = clamp(index);
    const behavior = instant || reduced.matches ? "instant" : "smooth";
    const top = offsetFor(destination);
    if (dock) {
      window.scrollTo({ top: scrollY + section.getBoundingClientRect().top - dock + top, behavior });
    } else viewport.scrollTo({ top, behavior });
    onScroll();
  };
  // A page gesture already under way stays on the page as it crosses the rows.
  // No wheel handlers cancel events, including at the first and last rows.
  const releasePage = () => viewport.removeAttribute("data-passing");
  const pageScroll = () => {
    if (!step) return;
    if (dock) {
      const before = previousOffset;
      render();
      if (before !== previousOffset) queueSettle();
      return;
    }
    if (mobile.matches) return;
    if (!pageTimer) viewport.setAttribute("data-passing", "");
    clearTimeout(pageTimer);
    pageTimer = window.setTimeout(() => {
      pageTimer = 0;
      releasePage();
    }, 125);
  };
  const wheel = (event: WheelEvent) => {
    if (!step || event.ctrlKey || !event.deltaY || viewport.hasAttribute("data-passing")) return;
    stopIntro();
    destination = undefined;
  };

  // The entire gutter is a drag target, even though the marker is very thin.
  const startDrag = (event: PointerEvent) => {
    if (dock || !step || event.pointerType !== "mouse" || event.button || event.target !== viewport) return;
    const rect = viewport.getBoundingClientRect();
    if (event.clientX < rect.right - 13) return;
    const track = rect.height;
    const y = event.clientY - rect.top;
    if (y < 0 || y > track) return;
    event.preventDefault();
    viewport.setPointerCapture(event.pointerId);
    destination = undefined;
    const top = viewport.scrollTop * portion;
    if (y < top || y > top + track * portion) {
      viewport.scrollTop = y / portion - track / 2;
    }
    drag = { id: event.pointerId, y: event.clientY, top: viewport.scrollTop };
  };
  const dragTo = (event: PointerEvent) => {
    if (drag?.id === event.pointerId) viewport.scrollTop = drag.top + (event.clientY - drag.y) / portion;
  };
  const endDrag = () => {
    if (!drag) return;
    drag = undefined;
    queueSettle();
  };

  const prevRow = () => {
    if (!startState) move(Math.ceil(destination ?? position) - 1);
  };
  const nextRow = () => {
    if (!endState) move(Math.floor(destination ?? position) + 1);
  };
  const keydown = (event: KeyboardEvent) => {
    if (!step || event.metaKey || event.ctrlKey || event.altKey || event.shiftKey) return;
    const active = rows.indexOf(document.activeElement as HTMLAnchorElement);
    const start = active >= 0 ? active : destination ?? position;
    const end = active >= 0 ? rows.length - 1 : last;
    let target;
    switch (event.key) {
      case "Home": target = 0; break;
      case "End": target = end; break;
      case "ArrowUp": target = Math.ceil(start) - 1; break;
      case "ArrowDown": target = Math.floor(start) + 1; break;
      default: return;
    }
    if (target < 0 || target > end) return;
    event.preventDefault();
    if (active >= 0) {
      rows[target].focus({ preventScroll: true });
      move(target - 1);
    } else move(target);
  };

  const reveal = () => {
    const target = document.getElementById(location.hash.slice(1))?.closest("a.change");
    if (!target && location.hash !== "#merged") return;
    measure();
    if (!step) return;
    move(target ? rows.indexOf(target as HTMLAnchorElement) - 1 : 0, true);
    if (!dock) section.scrollIntoView({ behavior: "instant" });
  };
  const undock = () => {
    dock = 0;
    section.removeAttribute("data-reader");
    section.style.removeProperty("--dock");
    section.style.removeProperty("--window");
    section.style.removeProperty("--caption");
    section.style.removeProperty("--links");
  };
  const reset = () => {
    undock();
    stopIntro();
    clearTimeout(timer);
    destination = undefined;
    step = 0;
    previousOpacity = -1;
    startState = endState = undefined;
    drag = undefined;
    viewport.style.removeProperty("--progress");
    viewport.style.removeProperty("--portion");
    viewport.style.removeProperty("--peek");
    viewport.style.removeProperty("--edge-opacity");
    controls.hidden = true;
    viewport.scrollTop = 0;
    viewport.removeAttribute("tabindex");
    viewport.removeAttribute("aria-describedby");
    viewport.style.removeProperty("--step");
    viewport.removeAttribute("data-dial");
    viewport.removeAttribute("data-start");
    rows.forEach(row => {
      row.removeAttribute("tabindex");
      row.style.removeProperty("--edge-blur");
      delete row.dataset.edge;
    });
  };
  const measure = () => {
    const height = list.getBoundingClientRect().height / rows.length;
    // Leave a route past the list on short screens and with enlarged text.
    if (!mobile.matches && height * 3 + 180 > innerHeight) {
      if (step) reset();
      return;
    }
    if (!height) return;
    const changed = height !== step;
    if (changed) {
      destination = undefined;
      step = height;
      peek = Math.min(54, step * .7);
      controls.hidden = false;
      viewport.tabIndex = 0;
      viewport.setAttribute("aria-describedby", "dial-help");
      viewport.style.setProperty("--step", step + "px");
      viewport.style.setProperty("--peek", peek + "px");
      viewport.setAttribute("data-dial", "");
    }
    // Use the small viewport height so browser controls appearing during a
    // swipe never change the row count. Keep two rows on shorter phones.
    const caption = title.getBoundingClientRect().height + parseFloat(getComputedStyle(title).marginBottom);
    const footer = links.getBoundingClientRect().height;
    const available = parseFloat(getComputedStyle(track).maxHeight) || innerHeight;
    const space = available - mast.offsetHeight - caption - footer - peek;
    const count = mobile.matches && space < step * 3 + 32 && space >= step * 2 + 32 ? 2 : 3;
    const opening = step * count + peek;
    const windowHeight = caption + opening + footer;
    const room = space - step * count;
    const top = mobile.matches && room >= 32 ? mast.offsetHeight + Math.min(48, Math.floor(room / 2)) : 0;
    const countChanged = count !== visible;
    visible = count;
    last = rows.length - visible;
    portion = opening / (rows.length * step);
    viewport.style.setProperty("--portion", String(portion));
    if (top) {
      section.style.setProperty("--caption", caption + "px");
      section.style.setProperty("--links", footer + "px");
      section.style.setProperty("--window", windowHeight + "px");
      track.style.setProperty("--preview", peek + "px");
      track.style.setProperty("--thumb", opening * portion + "px");
    }
    if (!changed && !countChanged && top === dock) {
      if (dock) render();
      return;
    }
    const saved = clamp(first);
    previousOffset = -1;
    if (top) {
      if (!dock) {
        rows.forEach(row => {
          delete row.dataset.edge;
          row.style.removeProperty("--edge-blur");
        });
      }
      dock = top;
      viewport.scrollTop = 0;
      section.style.setProperty("--dock", dock + "px");
      section.setAttribute("data-reader", "");
    } else {
      undock();
      viewport.scrollTop = offsetFor(saved);
    }
    first = -1;
    render();
  };
  // A font swap can resize the rows and the surrounding document together.
  // Measure on the next frame so the navigation observer sees settled geometry.
  let resizeFrame = 0;
  const observer = new ResizeObserver(() => {
    cancelAnimationFrame(resizeFrame);
    resizeFrame = requestAnimationFrame(measure);
  });
  observer.observe(list);
  observer.observe(title);
  observer.observe(links);
  observer.observe(mast);
  measure();
  // A fragment below the list may have scrolled against the full HTML list
  // before enhancement shortened it. Correct that first layout only.
  const initialHash = location.hash;
  const anchor = requestAnimationFrame(() => {
    if (!initialHash || initialHash !== location.hash) return;
    reveal();
    if (!step) return;
    const target = document.getElementById(initialHash.slice(1));
    if (target?.closest("#projects, #contact")) {
      target.scrollIntoView({ behavior: "instant" });
    }
  });
  // Lift the list as one piece without changing scrollTop or the edge effects.
  const intro = new IntersectionObserver(([entry]) => {
    if (entry.intersectionRatio < .6) return;
    if (!mobile.matches && step && first === 0 && !reduced.matches) viewport.setAttribute("data-intro", "");
    intro.disconnect();
  }, { threshold: .6 });
  intro.observe(viewport);
  const events = new AbortController();
  const { signal } = events;
  mobile.addEventListener("change", measure, { signal });
  section.addEventListener("pointerdown", stopIntro, { signal, passive: true });
  section.addEventListener("focusin", stopIntro, { signal });
  window.addEventListener("scroll", pageScroll, { signal, passive: true });
  viewport.addEventListener("wheel", wheel, { signal, passive: true });
  viewport.addEventListener("pointerdown", startDrag, { signal });
  viewport.addEventListener("pointermove", dragTo, { signal, passive: true });
  viewport.addEventListener("lostpointercapture", endDrag, { signal });
  list.addEventListener("animationend", stopIntro, { signal });
  reduced.addEventListener("change", stopIntro, { signal });
  window.addEventListener("resize", measure, { signal });
  window.addEventListener("hashchange", reveal, { signal });
  viewport.addEventListener("scroll", onScroll, { signal, passive: true });
  viewport.addEventListener("keydown", keydown, { signal });
  controls.addEventListener("keydown", keydown, { signal });
  back.addEventListener("click", prevRow, { signal });
  next.addEventListener("click", nextRow, { signal });
  return () => {
    events.abort();
    cancelAnimationFrame(anchor);
    cancelAnimationFrame(resizeFrame);
    observer.disconnect();
    clearTimeout(pageTimer);
    releasePage();
    reset();
  };
}
