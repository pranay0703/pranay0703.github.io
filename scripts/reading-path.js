// Pass the function to Playwright CLI on a disposable tab at the portfolio root.
// eslint-disable-next-line @typescript-eslint/no-unused-expressions -- The CLI evaluates this file as a function.
async page => {
  const base = page.url().split("#")[0];
  const check = (ok, reason) => { if (!ok) throw new Error(reason); };
  const failures = [];
  page.on("pageerror", error => failures.push(error.message));
  await page.emulateMedia({ reducedMotion: "reduce" });
  try {
    for (const width of [320, 390, 768, 1280]) {
      await page.setViewportSize({ width, height: 800 });
      await page.goto(base);
      await page.reload();
      await page.waitForSelector(".mast [aria-current]");
      await page.evaluate(() => document.fonts.ready);

      const playback = page.locator(".playback");
      check(!await playback.isVisible(), "Motion control visible with reduced motion");
      await page.emulateMedia({ reducedMotion: "no-preference" });
      await page.locator(".selection").scrollIntoViewIfNeeded();
      await page.waitForSelector(".selection[data-running]");
      const moving = () => page.locator(".project .figure:visible").evaluateAll(drawings =>
        drawings.filter(el => el.getAnimations({ subtree: true }).some(animation =>
          animation.effect.getTiming().iterations === Infinity && animation.playState === "running"
        )).length
      );
      check(await moving() === 3, "All three drawings must move");
      await playback.press("Space");
      check(await moving() === 0, "Pause must stop all three drawings");
      await playback.press("Enter");
      check(await moving() === 3, "Play must restart all three drawings");
      await page.emulateMedia({ reducedMotion: "reduce" });
      check(await moving() === 0, "Motion preference change was ignored");

      const patches = page.locator(".change:visible");
      const toggle = page.locator(".scope");
      check(await patches.count() === 3, "Expected three featured fixes");
      await toggle.focus();
      await page.keyboard.press("Space");
      check(await patches.count() === await page.locator(".change").count(), "Incomplete merge list");
      await page.keyboard.press("Enter");
      check(await patches.count() === 3, "Could not return to selected fixes");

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
          for (const el of document.querySelectorAll(".mast nav a, .quick a, .proof, .project, .scope, summary, .change, [data-expand], .reach a, .sources a, .foot a")) {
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
      for (const id of ["pr-v-36276", "mopidy-mpd", "rollword", "paradox"]) {
        await page.goto(base + "#" + id);
        await page.reload();
        // Restoring a fragment can take another layout after the native disclosure opens.
        await page.waitForFunction(key => {
          const target = document.getElementById(key);
          const rect = target.getBoundingClientRect();
          const title = document.querySelector("#open-source .section-title");
          const top = target.closest(".repository") && getComputedStyle(title).position === "sticky"
            ? title : document.querySelector(".mast");
          return rect.height && rect.top >= top.getBoundingClientRect().bottom - 1 && rect.top < innerHeight;
        }, id, { timeout: 3000 });
      }
    }
    check(!failures.length, failures.join("\n"));
    return "Reading paths passed";
  } finally {
    await page.emulateMedia({ reducedMotion: "no-preference" });
  }
}
