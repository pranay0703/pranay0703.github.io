// Pass the function to Playwright CLI on a disposable tab at the portfolio root.
// eslint-disable-next-line @typescript-eslint/no-unused-expressions -- The CLI evaluates this file as a function.
async page => {
  const base = page.url().split("#")[0];
  const check = (ok, reason) => { if (!ok) throw new Error(reason); };
  const failures = [];
  page.on("pageerror", error => failures.push(error.message));
  await page.emulateMedia({ reducedMotion: "reduce" });
  try {
    for (const [width, height] of [[320, 800], [393, 852], [430, 932], [768, 800], [1280, 800]]) {
      await page.setViewportSize({ width, height });
      await page.goto(base);
      await page.reload();
      await page.waitForSelector(".mast [aria-current]");
      await page.evaluate(() => document.fonts.ready);

      check(await page.evaluate(() => {
        const end = document.querySelector(".foot").getBoundingClientRect().bottom + scrollY;
        return Math.abs(end - document.documentElement.scrollHeight) <= 1;
      }), "Extra space below the footer at " + width);
      const status = page.getByRole("img", { name: "Open to work" });
      const wordmark = await status.boundingBox();
      const name = await page.locator(".identity h1").boundingBox();
      check(wordmark.y >= name.y + name.height && Math.abs(wordmark.x - name.x) < 3,
        "Availability must sit underneath the name");
      check(await status.evaluate(el => el.getAnimations({ subtree: true }).length === 0),
        "The wordmark should be still with reduced motion");
      const playback = page.locator(".playback");
      check(!await playback.isVisible(), "Motion control visible with reduced motion");
      await page.emulateMedia({ reducedMotion: "no-preference" });
      const figures = page.locator(".project .figure");
      check(await figures.count() === 3, "Expected three full diagrams");
      if (width <= 430) {
        const graphic = await figures.first().boundingBox();
        const caption = await page.locator(".pick p").first().boundingBox();
        check(Math.abs(graphic.x - caption.x) < 1 && graphic.y + graphic.height <= caption.y && graphic.width >= width - 50,
          "Keep the full figure above its caption at " + width);
      }
      await figures.first().evaluate(el => el.scrollIntoView({ block: "center", behavior: "instant" }));
      await page.waitForSelector(".selection[data-running]");
      const moving = () => page.locator(".project .figure:visible").evaluateAll(drawings =>
        drawings.filter(el => el.getAnimations({ subtree: true }).some(animation =>
          animation.effect.getTiming().iterations === Infinity && animation.playState === "running"
        )).length
      );
      const active = () => page.locator(".project .figure[data-visible]").count();
      check(await moving() === (width > 940 ? 3 : await active()), "Unexpected animation count at " + width);
      await playback.press("Space");
      check(await moving() === 0, "Pause must stop all three drawings");
      await playback.press("Enter");
      check(await moving() > 0, "Play must restart the visible drawings");
      for (const figure of await figures.all()) {
        await figure.evaluate(el => el.scrollIntoView({ block: "center", behavior: "instant" }));
        await page.waitForFunction(el => el.hasAttribute("data-visible") &&
          el.getAnimations({ subtree: true }).some(a =>
            a.playState === "running" && a.effect.getTiming().iterations === Infinity
          ), await figure.elementHandle(), { timeout: 2500 });
        check(await moving() === (width > 940 ? 3 : await active()), "Offscreen drawing at " + width);
      }
      await page.emulateMedia({ reducedMotion: "reduce" });
      check(await moving() === 0, "Motion preference change was ignored");

      if (await page.evaluate(() => matchMedia("(max-width: 760px), (pointer: coarse)").matches)) {
        const list = page.locator("#merged");
        const rows = list.locator(".change");
        const count = await rows.count();
        check(count > 3 && await list.evaluate(el =>
          !el.hasAttribute("data-dial") && el.clientHeight === el.scrollHeight &&
          [...el.querySelectorAll("a")].every(row => row.tabIndex === 0 && !row.hasAttribute("data-edge"))
        ), "Every phone entry should be in the page at " + width);
        check(!await page.locator(".dial-controls button").first().isVisible(), "Unexpected phone controls");
        const marks = page.locator(".dial-controls i");
        check(await marks.count() === count, "One position mark per change");
        let previous = 0;
        for (const index of [0, Math.floor(count / 2), count - 1, Math.floor(count / 2), 0]) {
          const before = await page.evaluate(() => scrollY);
          await rows.nth(index).evaluate(row => row.scrollIntoView({ block: "center", behavior: "instant" }));
          await page.waitForFunction(mark => mark.hasAttribute("data-selected"),
            await marks.nth(index).elementHandle(), { timeout: 2000 });
          if (index !== previous) {
            const after = await page.evaluate(() => scrollY);
            check((after - before) * (index - previous) > 0, "Wrong page direction at " + index);
          }
          check(await list.evaluate(el => !el.scrollTop && !el.scrollLeft), "Independent phone scroll");
          previous = index;
        }
        check(await list.evaluate(el => Math.abs(el.lastElementChild.lastElementChild.getBoundingClientRect().bottom -
          el.nextElementSibling.getBoundingClientRect().top) <= 1), "Gap below final contribution");
      } else {
        const dial = page.locator("#merged[data-dial]");
        const patches = dial.locator(".change");
        const prev = page.getByRole("button", { name: "Previous pull request" });
        const next = page.getByRole("button", { name: "Next pull request" });
        const count = await patches.count();
        check(count > 3, "Missing dial at " + width);
        await dial.scrollIntoViewIfNeeded();
        const hint = page.locator(".dial-hint");
        check(await hint.evaluate(el => getComputedStyle(el).opacity === "1"), "Missing scroll hint");
        check(await patches.first().evaluate(row => {
          const style = getComputedStyle(row.firstElementChild);
          return row.id === "pr-dagster-33577" && style.transform === "none" && style.filter === "none";
        }), "The opening pull request should be sharp and flat");
        await next.focus();
        for (let i = 0; i <= count - 3; i++) {
          if (i) await page.keyboard.press("Enter");
          const readable = await dial.evaluate(el => {
            const rect = el.getBoundingClientRect();
            const inset = parseFloat(getComputedStyle(el).paddingTop);
            return [...el.querySelectorAll(".change")].flatMap((row, n) => {
              const box = row.getBoundingClientRect();
              return row.tabIndex === 0 && !row.hasAttribute("data-edge") &&
                box.top >= rect.top + inset - 1 && box.bottom <= rect.bottom - inset + 1 ? [n] : [];
            });
          });
          check(readable.join() === [i, i + 1, i + 2].join(), "Incorrect window at " + width + " step " + i);
          const edges = await dial.locator("[data-edge]").evaluateAll(items => items.map(item => item.dataset.edge));
          check(edges.join() === (i === 0 ? "bottom" : "top"), "Wrong blur edge at step " + i);
          const previews = dial.locator("[data-edge] .patch-content");
          check(await previews.evaluateAll(items => items.length > 0 && items.every(item => {
            const style = getComputedStyle(item);
            return style.transform === "none" && style.filter.startsWith("blur(");
          })), "Previews should stay flat and blurred");
          check(await page.locator(".dial-controls i[data-selected]").count() === 3, "Incorrect progress marks");
        }
        check(await hint.evaluate(el => getComputedStyle(el).opacity === "0"), "Scroll hint remained visible");
        check(await next.getAttribute("aria-disabled") === "true", "Missing end of list");
        check(await dial.evaluate(el => {
          const end = el.querySelector(".change:last-child").getBoundingClientRect().bottom;
          return Math.abs(end - el.nextElementSibling.getBoundingClientRect().top) <= 1;
        }), "Extra space after the last pull request");
        await prev.click();
        check(await next.getAttribute("aria-disabled") === "false", "Could not go back");
        await dial.press("Home");
        check(await prev.getAttribute("aria-disabled") === "true", "Home did not reset the list");
        await dial.press("ArrowDown");
        check(await patches.nth(3).getAttribute("tabindex") === "0", "Keyboard did not advance");
        await dial.press("End");
        check(await patches.last().getAttribute("tabindex") === "0", "End did not show the final change");
        await dial.press("Home");

        if (width === 1280) {
          // A page scroll crossing the dial must not become a list gesture.
          await dial.evaluate(el => {
            el.closest("section").scrollIntoView({ behavior: "instant" });
            window.scrollBy({ top: -400, behavior: "instant" });
          });
          await page.mouse.move(590, 320);
          const before = await page.evaluate(() => scrollY);
          for (let i = 0; i < 8; i++) await page.mouse.wheel(0, 50);
          await page.waitForFunction(y => scrollY >= y + 395 &&
            !document.querySelector("#merged").hasAttribute("data-passing"), before, { timeout: 2500 });
          check(await dial.evaluate(el => el.scrollTop === 0), "Dial caught a passing page scroll");

          // The same pointer, now stationary over the rows, can make a short stroke.
          const atRest = await page.evaluate(() => scrollY);
          await page.mouse.wheel(0, 16);
          await page.waitForFunction(() => {
            const d = document.querySelector("#merged");
            return d.scrollTop === 16 && !d.hasAttribute("data-start") && !d.querySelector('[data-edge="bottom"]');
          }, null, { timeout: 2000 });
          await page.waitForTimeout(350);
          check(await dial.evaluate(el => el.scrollTop === 16), "Short stroke snapped to a different position");
          await page.mouse.wheel(0, -16);
          await page.waitForSelector('#merged[data-start] [data-edge="bottom"]', { timeout: 2000 });
          check(await page.evaluate(() => scrollY) === atRest, "Short stroke moved the page");
          await dial.press("End");
          await page.mouse.wheel(0, 80);
          await page.waitForFunction(y => scrollY > y, atRest, { timeout: 2000 });
          await dial.press("Home");
        }
      }

      const topics = page.locator(".topic");
      const scale = page.locator("[data-expand] i");
      check(await scale.count() === await topics.count(), "Each topic needs a mark");
      await topics.nth(2).locator("summary").click();
      await page.waitForSelector("[data-expand] i:nth-child(3)[data-selected]", { state: "attached" });
      check(await page.locator("[data-expand] i[data-selected]").count() === 1, "Only one topic is open");
      await page.locator("[data-expand]").click();
      check(await page.locator(".topic:not([open])").count() === 0, "Missing topic");
      for (const size of [16, 20, 24, 32]) {
        const problems = await page.evaluate(async px => {
          document.documentElement.style.fontSize = px + "px";
          await new Promise(resolve => requestAnimationFrame(resolve));
          const issues = [];
          let previous;
          for (const el of document.querySelectorAll(".mast nav a, .quick a, .proof, .project, .dial-controls button, summary, .change, [data-expand], .reach a, .sources a, .foot a")) {
            const rect = el.getBoundingClientRect();
            if (!rect.width) continue;
            if (rect.left < 0 || rect.right > innerWidth + 1 || rect.height < 44 || rect.width < 44) {
              issues.push(el.innerText.slice(0, 30) || el.value);
            }
            if (!el.closest(".mast")) continue;
            if (previous && rect.top === previous.top && rect.left < previous.right + 4) {
              issues.push("Navigation collision");
            }
            previous = rect;
          }
          return issues;
        }, size);
        check(!problems.length, width + "px viewport, " + size + "px text, " + problems.join(", "));
      }
      await page.evaluate(() => document.documentElement.style.removeProperty("font-size"));
      for (const id of ["pr-v-36276", "mopidy-mpd", "projects", "rollword", "paradox"]) {
        await page.goto(base + "#" + id);
        // Check the navigation before reloading, or the browser can restore the preceding position.
        const atAnchor = () => page.waitForFunction(key => {
          const target = document.getElementById(key);
          const rect = target.getBoundingClientRect();
          const row = target.closest(".change");
          if (row && (row.tabIndex < 0 || row.dataset.edge)) return false;
          const caption = document.querySelector(".merge-line");
          const edge = row && getComputedStyle(caption).position === "sticky"
            ? caption : document.querySelector(".mast");
          return rect.height && rect.top >= edge.getBoundingClientRect().bottom - 1 && rect.top < innerHeight;
        }, id, { timeout: 3000 });
        await atAnchor();
        await page.reload();
        await page.evaluate(() => document.fonts.ready);
        await atAnchor();
      }
    }
    check(!failures.length, failures.join("\n"));
    return "Reading paths passed";
  } finally {
    await page.emulateMedia({ reducedMotion: "no-preference" });
  }
}
