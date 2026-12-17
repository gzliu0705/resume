"use strict";

// Run with Node: node studio-case-test.js [project-id]
const assert = require("node:assert/strict");
const path = require("node:path");
const { pathToFileURL } = require("node:url");
const { chromium } = require("../../career-ops/node_modules/playwright");
const { checkCalculations } = require("./studio-case-calculations.js");

const studio = pathToFileURL(path.join(__dirname, "studio.html")).href;
const locales = ["en", "zh-Hans", "ja"];
const titles = {
  "battery-longevity": ["Battery longevity and intervention evaluation", "电池寿命与干预评估", "バッテリー寿命と介入の評価"],
  "feature-store": ["Offline feature store", "离线特征库", "オフライン特徴量ストア"],
  "risk-workbench": ["Risk investigation workbench", "风险调查工作台", "リスク調査ワークベンチ"],
  "work-order-nlp": ["Work-order classification with human review", "售后工单的人工复核与分类", "人の確認を組み込んだサービス記録の分類"],
  "fanqie-ip": ["Fanqie fiction popularity and promotion", "番茄小说 IP 热度与推广决策", "番茄小説の人気指標とプロモーション判断"],
  "qishui-acquisition": ["Qishui Music acquisition and audience saturation", "汽水音乐获客与人群饱和", "汽水音楽の新規獲得と視聴者層の飽和"],
  "equity-research": ["Company research in the machinery sector", "机械行业公司研究", "機械業界の企業調査"],
  "fermi-surface": ["Putting an orbit back on the surface", "把一条轨道放回三维图里", "軌道を三次元の図に戻す"],
};
const steps = ["1", "2", "3", "4"];
const desktop = { width: 1440, height: 1000 };
const caseHash = (id, locale = "en") => `#project/${id}?lang=${locale}`;
const caseSelector = id => `[data-studio-case="${id}"]`;
const coverSelector = id => `.case-cover[data-project-hero="${id}"]`;
const cardSelector = (source, id) => `${source === "rail" ? ".work-rail" : ".project-grid"} a[data-project-card="${id}"]`;
const hook = name => `[data-case-${name}]`;
const control = (root, name) => root.locator(hook(name));
const dialogSelector = "dialog[data-case-sheet]";
const lockClass = "studio-case-sheet-lock";
const guideSelector = ".case-guide";
const guideScroll = ".case-guide-scroll";
const text = async locator => (await locator.innerText()).trim().replace(/\s+/g, " ");
const near = (a, b) => Math.abs(a - b) <= 1;

async function waitForCase(page, id, locale = "en") {
  const root = page.locator(`html[lang="${locale}"] ${caseSelector(id)}`);
  await root.waitFor();
  assert.equal(await text(root.locator("h1")), titles[id][locales.indexOf(locale)]);
  return root;
}

async function visitCase(page, id, locale = "en", direct = false) {
  if (direct) await page.goto("about:blank");
  await page.goto(studio + caseHash(id, locale));
  assert.equal(new URL(page.url()).protocol, "file:");
  assert.equal(new URL(page.url()).hash, caseHash(id, locale));
  return waitForCase(page, id, locale);
}

async function awaitFocus(locator, label) {
  const element = await locator.elementHandle();
  try {
    await locator.page().waitForFunction(el => document.activeElement === el, element, { timeout: 2000 });
  } catch (error) {
    throw new Error(`${label}: focus did not land on ${locator}`, { cause: error });
  } finally {
    await element.dispose();
  }
}

async function assertGuideClosed(root) {
  const guide = root.locator(guideSelector);
  await guide.waitFor({ state: "hidden" });
  assert.equal(await guide.evaluate(el => el.inert), true, "closed, mounted guide is inert");
  assert.equal(await control(root, "open").getAttribute("aria-expanded"), "false");
  assert.equal(await guide.locator(`${hook("step")}:visible`).count(), 0);
}

async function assertStep(root, i) {
  const guide = root.locator(guideSelector);
  const heading = control(guide, "heading");
  await awaitFocus(heading, `step ${i}`);
  const state = await guide.evaluate((el, i) => {
    const shown = node => !!node?.getClientRects().length && getComputedStyle(node).visibility === "visible";
    return {
      inert: el.inert,
      mounted: [...el.querySelectorAll("[data-case-step]")].map(node => node.dataset.caseStep),
      active: [...el.querySelectorAll("[data-case-step]")].filter(shown).map(node => node.dataset.caseStep),
      controls: ["close", "prev", "next", "details"].map(name => shown(el.querySelector(`[data-case-${name}]`))),
      figureCount: [...el.querySelectorAll(`[data-case-step="${i}"] figure.case-figure`)].filter(shown).length,
      heading: el.querySelector("[data-case-heading]").innerText.trim(),
    };
  }, i);
  assert.deepEqual(state.mounted, steps, "all four panes stay mounted in order");
  assert.deepEqual(state.active, [String(i)], "only the current step is shown");
  assert.deepEqual(state.controls, [true, i > 1, i < 4, i === 4], "step controls match the current position");
  assert.equal(state.figureCount, 1, "each step has one explanatory figure");
  assert.equal(state.inert, false);
  assert.equal(await control(root, "open").getAttribute("aria-expanded"), "true");
  assert.ok(state.heading, "the step heading is nonempty");
  return state.heading;
}

async function assertCover(root, id) {
  const cover = root.locator(coverSelector(id));
  await cover.waitFor();
  assert.equal(await cover.getAttribute("aria-hidden"), "true", "cover art is decorative");
  assert.equal(await cover.locator(`.art[data-art="${id}"] > svg`).count(), 1, "the case uses the existing project's illustration");
  assert.equal(await cover.evaluate(el => el.getAnimations({ subtree: true }).length), 0, "the case does not replay the card's entrance animation");
}

async function assertFrames(root, mobile) {
  const sample = await root.evaluate(el => {
    const frame = selector => el.querySelector(selector).getBoundingClientRect().toJSON();
    const scroll = el.querySelector(".case-guide-scroll");
    return {
      intro: frame(".case-intro"), impact: frame(".case-impact"),
      example: frame(".case-example"), guide: frame(".case-guide"),
      scroll: { client: scroll.clientHeight, full: scroll.scrollHeight, overflowY: getComputedStyle(scroll).overflowY },
    };
  });
  for (const [first, second] of [["intro", "impact"], ["example", "guide"]]) {
    const a = sample[first], b = sample[second];
    assert.ok(a.height > 0 && b.height > 0 && a.width > 0 && b.width > 0, `both ${first}/${second} frames render`);
    if (mobile) {
      assert.ok(a.bottom <= b.top + 1 && near(a.left, b.left) && near(a.right, b.right),
        `${first}/${second} stack on mobile: ${JSON.stringify({ a, b })}`);
    } else {
      assert.ok(a.right <= b.left + 1 && near(a.top, b.top) && near(a.bottom, b.bottom),
        `${first}/${second} share their top and bottom edges: ${JSON.stringify({ a, b })}`);
    }
  }
  if (mobile) {
    assert.ok(sample.scroll.full <= sample.scroll.client + 1, "mobile guide expands so it does not clip its contents");
  } else if (sample.scroll.full > sample.scroll.client + 1) {
    assert.match(sample.scroll.overflowY, /^(auto|scroll)$/, "a long desktop step scrolls inside the guide");
  }
  return sample;
}

async function assertGuideScroll(root) {
  const { before, after, top, remaining } = await root.locator(guideScroll).evaluate(el => {
    const stage = el.closest(".case-guide");
    const controls = [...stage.querySelectorAll("[data-case-close], [data-case-prev], [data-case-next], [data-case-details]")];
    const edges = () => controls.map(button => button.getBoundingClientRect().top);
    const before = edges();
    el.scrollTop = el.scrollHeight;
    const result = { before, after: edges(), top: el.scrollTop, remaining: el.scrollHeight - el.clientHeight - el.scrollTop };
    el.scrollTop = 0;
    return result;
  });
  assert.ok(top > 0 && remaining <= 1, "the end of a long desktop step is reachable");
  assert.deepEqual(after, before, "scrolling the walkthrough body leaves the controls in place");
}

async function assertNoOverflow(root, label) {
  const offenders = await root.evaluate(el => {
    const width = document.documentElement.clientWidth;
    const outer = [document.documentElement, document.body];
    const frames = el.querySelectorAll(".case-intro, .case-impact, .case-example, .case-guide, .case-guide-scroll, [data-case-step], dialog, [data-case-sheet-scroll]");
    const controls = el.querySelectorAll("button, input, select, summary");
    const visible = node => node.getClientRects().length && getComputedStyle(node).visibility === "visible";
    const check = (node, frame) => {
      const { left, right } = node.getBoundingClientRect();
      if (left < -1 || right > width + 1 || (frame && node.scrollWidth > node.clientWidth + 1)) {
        return `${node.tagName}.${node.className} (${left.toFixed(1)}…${right.toFixed(1)}; ${node.scrollWidth}/${node.clientWidth}px)`;
      }
      return null;
    };
    // Measure the containing frames and controls, not each cell of an intentionally
    // horizontally scrollable technical table or the marks inside an SVG.
    return [...outer, ...frames].filter(visible).map(node => check(node, true))
      .concat([...controls].filter(visible).map(node => check(node, false))).filter(Boolean);
  });
  assert.deepEqual(offenders, [], `${label}: no horizontal overflow or clipped controls`);
}

async function assertSheetClosed(root) {
  const page = root.page(), notes = root.locator(dialogSelector);
  await page.waitForFunction(({ dialogSelector, lockClass }) => {
    const el = document.querySelector(dialogSelector);
    return el instanceof HTMLDialogElement && !el.open && !el.matches(":modal") && !document.documentElement.classList.contains(lockClass);
  }, { dialogSelector, lockClass });
  assert.equal(await notes.isVisible(), false, "a closed dialog is hidden");
}

const nextPaint = page => page.evaluate(() => new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve))));

async function settleMotion(locator) {
  await nextPaint(locator.page());
  await locator.evaluate(el => Promise.allSettled(el.getAnimations({ subtree: true })
    .filter(animation => Number.isFinite(animation.effect?.getComputedTiming().endTime))
    .map(animation => animation.finished)));
}

async function showSheet(root, trigger, activate = "click", animated = false) {
  await assertSheetClosed(root);
  if (activate === "keyboard") await trigger.press("Enter");
  else await trigger[activate]();
  const notes = root.locator(dialogSelector);
  await notes.waitFor();
  assert.ok(await notes.evaluate(el => el instanceof HTMLDialogElement && el.open && el.matches(":modal")), "the sheet enters the native top layer");
  assert.ok(await notes.page().locator(`html.${lockClass}`).count(), "the page is locked while the sheet is open");
  await awaitFocus(control(notes, "sheet-heading"), "opening the technical sheet");
  if (animated) await settleMotion(notes);
  assert.equal(await control(notes, "sheet-scroll").evaluate(el => el.scrollTop), 0, "each open starts the sheet at the top");
  return notes;
}

async function closeSheet(root, trigger, action = "Escape") {
  if (action === "Escape") await root.page().keyboard.press("Escape");
  else await control(root.locator(dialogSelector), "sheet-close")[action]();
  await assertSheetClosed(root);
  await awaitFocus(trigger, "dismissing the sheet restores its exact opener");
}

async function assertSheetDock(notes, narrow) {
  const box = await notes.evaluate(el => {
    const { left, right, top, bottom } = el.getBoundingClientRect();
    return { left, right, top, bottom, width: document.documentElement.clientWidth, height: innerHeight };
  });
  assert.ok(near(box.bottom, box.height) && box.top >= -1, `the sheet is bottom-docked inside the viewport: ${JSON.stringify(box)}`);
  if (narrow) assert.ok(near(box.left, 0) && near(box.right, box.width), "the narrow sheet spans the viewport");
  else if (box.width === desktop.width) assert.ok(box.right - box.left < box.width - 2, "the sheet width is capped on a wide screen");
  return box;
}

async function checkLocaleDetails(root, id, locale, technical) {
  const en = locale === "en", ja = locale === "ja";
  const demo = en ? "Demo" : ja ? "デモ" : "演示";
  if (id === "feature-store") {
    const date = root.locator('[data-fs-view="preview"] time');
    assert.equal(await date.getAttribute("datetime"), "2034-08-08");
    assert.equal(await text(date), en ? "2034-08-08" : "2034年8月8日");
    assert.ok((await text(root.locator('[data-fs-view="raw"]'))).includes(`${demo} 02`));
  } else if (id === "risk-workbench") {
    assert.ok(technical.includes(`${demo} 01`));
    assert.ok(technical.includes(en ? "2034-05-14" : "2034年5月14日"));
  } else if (id === "equity-research") {
    assert.ok(technical.includes(en ? "2026-03-31" : "2026年3月31日"));
  } else if (id === "work-order-nlp") {
    assert.ok(technical.includes(en ? "screen dim unplugged" : ja ? "screen dim unplugged（電源未接続時に画面が暗くなる）" : "screen dim unplugged（未接电源时屏幕变暗）"));
    const token = root.locator('[data-ticket-terms="notes"] tr:first-child th');
    assert.equal(await text(token), en ? "screen" : ja ? "screen（画面）" : "screen（屏幕）");
    assert.equal(await token.locator("code").getAttribute("lang"), "en");
  }
}

async function checkMatrix(page, ids) {
  for (const id of ids) {
    let baseline;
    for (const width of [1440, 851, 850, 390, 320]) {
      await page.setViewportSize({ width, height: width < 851 ? 844 : 1000 });
      for (const locale of locales) {
        const label = `${id}, ${locale}, ${width}px`;
        try {
          const root = await visitCase(page, id, locale, width === 1440);
          await assertCover(root, id);
          await assertGuideClosed(root);
          await assertNoOverflow(root, `${label}, collapsed`);
          const open = control(root, "open"), guide = root.locator(guideSelector);
          await open.click();
          const headings = [];
          let firstHeight;
          for (const step of [1, 2, 3, 4]) {
            if (step > 1) await control(guide, "next").click();
            headings.push(await assertStep(root, step));
            const frames = await assertFrames(root, width < 851);
            if (width >= 851) {
              firstHeight ??= frames.guide.height;
              assert.ok(near(firstHeight, frames.guide.height), "switching steps does not change the desktop guide frame height");
              if (width === 851 && frames.scroll.full > frames.scroll.client + 1) {
                await assertGuideScroll(root);
              }
            }
            await assertNoOverflow(root, `${label}, step ${step}`);
          }
          assert.equal(new Set(headings).size, steps.length, "the heading changes for every step");
          const details = control(guide, "details");
          const notes = await showSheet(root, details);
          await assertSheetDock(notes, width <= 390);
          await assertNoOverflow(root, `${label}, technical sheet`);
          const technical = await text(control(notes, "sheet-scroll"));
          assert.ok(technical, "there is technical content inside the sheet");
          if (width === 1440) await checkLocaleDetails(root, id, locale, technical);
          await closeSheet(root, details);
          assert.equal(await guide.locator(`${hook("step")}:visible`).getAttribute("data-case-step"), "4", "closing the sheet preserves the current step");

          await control(guide, "close").click();
          await assertGuideClosed(root);
          if (width === 1440) {
            const translated = [await text(root.locator(".case-intro")), await text(root.locator(".case-impact")), ...headings, await text(open), technical];
            assert.ok(translated.every(Boolean), "intro, impact, controls and sheet all have copy");
            if (locale === "en") baseline = translated;
            else translated.forEach((value, index) => assert.notEqual(value, baseline[index], `copy section ${index + 1} is translated into ${locale}`));
            // The body opener works even with the walkthrough closed and uses the same dialog.
            const body = control(root, "sheet-open");
            assert.equal(await text(control(await showSheet(root, body), "sheet-scroll")), technical);
            await closeSheet(root, body, "click");
          }
          await open.press("Enter");
          assert.equal(await assertStep(root, 1), headings[0], "reopening starts at step 1");
        } catch (error) {
          throw new Error(`Case matrix failed for ${label}`, { cause: error });
        }
      }
    }
  }
}

async function position(root) {
  return root.evaluate(el => {
    const { left, width } = el.getBoundingClientRect();
    return {
      x: scrollX, y: scrollY, left, width,
      guideTop: el.querySelector(".case-guide-scroll").scrollTop,
      step: [...el.querySelectorAll("[data-case-step]")].find(node => node.getClientRects().length && getComputedStyle(node).visibility === "visible")?.dataset.caseStep,
      controls: [...el.querySelectorAll(".case-guide :is(input, select, [aria-pressed])")].map(node => [node.value, node.checked, node.getAttribute("aria-pressed")]),
    };
  });
}

async function checkSheetInteractions(page, id) {
  await page.setViewportSize({ width: 1440, height: 340 });
  const root = await visitCase(page, id, "en", true);
  const guide = root.locator(guideSelector), open = control(root, "open");
  await control(guide, "heading").evaluate(el => el.focus());
  assert.equal(await guide.evaluate(el => el.contains(document.activeElement)), false, "the collapsed walkthrough cannot take focus");
  await open.press("Enter");
  await assertStep(root, 1);
  await page.waitForFunction(() => {
    const { top, bottom } = document.querySelector("[data-case-heading]").getBoundingClientRect();
    return top >= Math.max(0, document.querySelector(".studio-header").getBoundingClientRect().bottom) - 1 && bottom <= innerHeight + 1;
  });
  assert.ok(await guide.evaluate(el => {
    const original = [...el.querySelectorAll("[data-case-step]")];
    for (const direction of ["next", "next", "prev", "next", "next"]) el.querySelector(`[data-case-${direction}]`).click();
    return [...el.querySelectorAll("[data-case-step]")].every((node, i) => node === original[i]);
  }), "rapid step changes preserve the same mounted panes");
  await assertStep(root, 4);

  const details = control(guide, "details"), body = control(root, "sheet-open");
  const beforeOpen = async trigger => {
    await trigger.evaluate(el => el.scrollIntoView({ block: "center", behavior: "instant" }));
    await trigger.evaluate(el => el.focus({ preventScroll: true }));
    return position(root);
  };
  await root.locator(guideScroll).evaluate(el => { el.scrollTop = 37; });
  const beforeDetails = await beforeOpen(details);
  const notes = await showSheet(root, details, "keyboard", true);
  await assertSheetDock(notes, false);
  await closeSheet(root, details);
  assert.deepEqual(await position(root), beforeDetails, "Escape restores the page and guide scroll, the active step and controls exactly");

  await control(guide, "close").click();
  await assertGuideClosed(root);
  await awaitFocus(open, "the guide's close button");
  const beforeBody = await beforeOpen(body);
  await showSheet(root, body, "keyboard", true);
  const dock = await assertSheetDock(notes, false);
  const backdrop = await notes.evaluate(el => {
    const style = getComputedStyle(el, "::backdrop");
    const ctx = document.createElement("canvas").getContext("2d");
    ctx.fillStyle = style.backgroundColor;
    ctx.fillRect(0, 0, 1, 1);
    return { tint: [...ctx.getImageData(0, 0, 1, 1).data], blur: style.backdropFilter };
  });
  const [r, g, b, alpha] = backdrop.tint;
  assert.ok(Math.max(r, g, b) < 128 && alpha >= 64, "the backdrop visibly dims the page");
  assert.match(backdrop.blur, /blur\([1-9][\d.]*px\)/, "the backdrop blurs the page");
  const lockedPosition = await position(root);
  const close = control(notes, "sheet-close"), closeBox = await close.boundingBox();
  const scroller = control(notes, "sheet-scroll");
  assert.ok(await scroller.evaluate(el => el.clientHeight > 0 && el.scrollHeight > el.clientHeight), "the short viewport makes the sheet scroll independently");
  await page.mouse.move(Math.max(1, dock.left / 2), dock.height / 2);
  await page.mouse.wheel(0, 650);
  await scroller.hover();
  await page.mouse.wheel(0, 10000);
  await page.waitForFunction(() => {
    const el = document.querySelector("[data-case-sheet-scroll]");
    return el.scrollTop > 0 && el.scrollHeight - el.clientHeight - el.scrollTop <= 1;
  });
  await page.mouse.wheel(0, 650);
  await nextPaint(page);
  assert.deepEqual(await position(root), lockedPosition, "backdrop scrolling and overscroll at the end of the sheet do not move the page");
  assert.deepEqual(await close.boundingBox(), closeBox, "the close button stays put while the sheet scrolls");
  await open.evaluate(el => el.focus());
  assert.ok(await notes.evaluate(el => el.contains(document.activeElement)), "the native modal prevents focus on background controls");
  for (const key of ["Tab", "Shift+Tab", "Shift+Tab", "Tab"]) {
    await page.keyboard.press(key);
    assert.ok(await notes.evaluate(el => document.activeElement === document.body || el.contains(document.activeElement)), "tabbing inside the modal never focuses background controls");
  }
  await closeSheet(root, body, "click");
  assert.deepEqual(await position(root), beforeBody, "using the sheet's close control also restores the exact position");
  await page.setViewportSize(desktop);
}

// Observe Chrome's native transitions, not a simulated call to the update callback.
// Keep actual nodes too: stale inline names on detached origins are a race bug.
async function probeTransitions(page, unavailable = false) {
  await page.addInitScript(({ unavailable, dialogSelector, lockClass }) => {
    const native = document.startViewTransition;
    const probe = window.caseTransitions = { supported: !unavailable && typeof native === "function", calls: [] };
    if (unavailable) Object.defineProperty(document, "startViewTransition", { configurable: true, value: undefined });
    if (!probe.supported) return;
    const named = () => [...document.querySelectorAll("[style]")].filter(el => el.style.viewTransitionName === "project-cover");
    const identify = node => {
      if (node.matches(".case-cover[data-project-hero]")) return `detail:${node.dataset.projectHero}`;
      const card = node.closest("a[data-project-card]");
      if (card && node === card.querySelector(":scope > .art")) {
        const source = card.closest(".work-rail") ? "rail" : card.closest(".project-grid") ? "grid" : "other";
        return `${source}:${card.dataset.projectCard}`;
      }
      return "unmatched";
    };
    document.startViewTransition = function (update) {
      const old = named();
      const sample = {
        old: old.map(identify), next: [], elements: old,
        sheetOpen: Boolean(document.querySelector(`${dialogSelector}[open]`)),
        locked: document.documentElement.classList.contains(lockClass),
      };
      probe.calls.push(sample);
      const transition = native.call(this, async () => {
        await update();
        const next = named();
        sample.next = next.map(identify);
        sample.elements.push(...next);
      });
      transition.ready.then(() => {
        sample.pseudos = document.getAnimations().map(animation => animation.effect?.pseudoElement).filter(Boolean);
      }, error => { sample.skipped = error.name; });
      transition.finished.then(() => { sample.done = true; }, () => { sample.done = true; });
      return transition;
    };
  }, { unavailable, dialogSelector, lockClass });
}

const transitionCount = page => page.evaluate(() => window.caseTransitions.calls.length);

async function cleanTransitions(page) {
  await page.waitForFunction(() => window.caseTransitions.calls.every(call => call.done));
  assert.ok(await page.evaluate(() =>
    window.caseTransitions.calls.every(call => call.elements.every(node => !node.style.viewTransitionName)) &&
    [...document.querySelectorAll("[style]")].every(node => node.style.viewTransitionName !== "project-cover")),
  "there are no lingering project-cover names on connected or detached nodes");
}

async function assertTransition(page, start, old = [], next = []) {
  await cleanTransitions(page);
  const samples = await page.evaluate(start => window.caseTransitions.calls.slice(start).map(({ elements, ...info }) => info), start);
  assert.equal(samples.length, 1, "this navigation gets one native transition");
  const [sample] = samples;
  assert.equal(sample.skipped, undefined, "Chrome successfully captured the transition");
  assert.deepEqual(sample.old, old, "the old snapshot uses the exact clicked origin or no shared cover");
  assert.deepEqual(sample.next, next, "the new snapshot uses the corresponding title cover or no shared cover");
  assert.deepEqual([sample.sheetOpen, sample.locked], [false, false], "the old page is unlocked and out of the top layer before capture");
  for (const [phase, names] of [["old", old], ["new", next]]) {
    assert.equal(sample.pseudos.includes(`::view-transition-${phase}(project-cover)`), names.length > 0, `the actual ${phase} shared-cover pseudo-element matches the navigation`);
  }
}

async function checkRouting(page, id, allCases) {
  await probeTransitions(page);
  let root = await visitCase(page, id, "en", true);
  const supported = await page.evaluate(() => window.caseTransitions.supported);
  if (!supported) console.log("Native snapshot checks skipped: this Chrome does not support same-document View Transitions.");
  assert.equal(await transitionCount(page), 0, "direct file entry has no origin transition");
  await assertCover(root, id);
  const grid = page.locator(cardSelector("grid", id));
  for (const caseId of allCases ? Object.keys(titles) : [id]) {
    for (const [source, hash] of [["grid", "#projects?lang=en"], ["rail", "#home?lang=en"]]) {
      await page.goto(studio + hash);
      const link = page.locator(cardSelector(source, caseId));
      // Click the art; a visible title can coexist with a clipped cover.
      const art = link.locator(":scope > .art");
      await art.scrollIntoViewIfNeeded();
      await cleanTransitions(page);
      const start = await transitionCount(page);
      await art.click();
      root = await waitForCase(page, caseId);
      if (supported) await assertTransition(page, start, [`${source}:${caseId}`], [`detail:${caseId}`]);
      await assertCover(root, caseId);

      if (caseId === id && source === "grid") {
        const guide = root.locator(guideSelector);
        await control(root, "open").click();
        await assertStep(root, 1);
        await control(guide, "next").click();
        await assertStep(root, 2);
        const beforeLanguage = await transitionCount(page);
        await page.locator("#language summary").click();
        await page.locator('#language a[hreflang="ja"]').click();
        root = await waitForCase(page, id, "ja");
        await assertGuideClosed(root);
        await assertCover(root, id);
        assert.equal(await transitionCount(page), beforeLanguage, "language switches do not capture shared art");
      }
    }
  }

  // Missing origin: a hash change must not borrow the card of the same ID.
  await page.goto(`${studio}#projects?lang=en`);
  await grid.waitFor();
  await cleanTransitions(page);
  const beforeHash = await transitionCount(page);
  root = await visitCase(page, id);
  if (supported) await assertTransition(page, beforeHash);

  const body = control(root, "sheet-open");
  let notes = await showSheet(root, body, "click", true);
  let oldDialog = await notes.elementHandle();
  const beforeBack = await transitionCount(page);
  await page.goBack();
  await grid.waitFor();
  if (supported) await assertTransition(page, beforeBack);
  await assertReleased(page, oldDialog);
  const beforeForward = await transitionCount(page);
  await page.goForward();
  root = await waitForCase(page, id);
  if (supported) await assertTransition(page, beforeForward);
  await assertGuideClosed(root);

  notes = await showSheet(root, control(root, "sheet-open"), "click", true);
  oldDialog = await notes.elementHandle();
  const beforeRace = await transitionCount(page);
  const closing = await notes.evaluate(el => {
    el.querySelector("[data-case-sheet-close]").click();
    const state = [el.matches(":modal"), el.dataset.sheetPhase, document.documentElement.classList.contains("studio-case-sheet-lock")];
    location.hash = "#projects?lang=en";
    return state;
  });
  assert.deepEqual(closing, [true, "closing", true], "the hash changes while the close animation still owns the modal and lock");
  await grid.waitFor();
  if (supported) await assertTransition(page, beforeRace);
  await assertReleased(page, oldDialog);

  root = await visitCase(page, id);
  await cleanTransitions(page);
  notes = await showSheet(root, control(root, "sheet-open"), "click", true);
  oldDialog = await notes.elementHandle();
  const beforeRapidLocales = await transitionCount(page);
  await page.evaluate(id => {
    location.hash = `#project/${id}?lang=ja`;
    location.hash = `#project/${id}?lang=zh-Hans`;
  }, id);
  root = await waitForCase(page, id, "zh-Hans");
  await assertReleased(page, oldDialog);
  await assertSheetClosed(root);
  await assertCover(root, id);
  assert.equal(await transitionCount(page), beforeRapidLocales, "rapid language switching has no stale cover capture");
  const translatedTrigger = control(root, "sheet-open");
  await showSheet(root, translatedTrigger, "click", true);
  await closeSheet(root, translatedTrigger);

  if (allCases) {
    await page.goto(`${studio}#projects?lang=en`);
    const first = page.locator(cardSelector("grid", "battery-longevity"));
    await first.waitFor();
    await cleanTransitions(page);
    await first.evaluate(link => {
      link.click();
      document.querySelector('.project-grid a[data-project-card="feature-store"]').click();
    });
    root = await waitForCase(page, "feature-store");
    await cleanTransitions(page);
    await assertCover(root, "feature-store");
    assert.equal(await page.locator(caseSelector("battery-longevity")).count(), 0, "superseded navigation does not leave the first case behind");
    const beforeHistory = await transitionCount(page);
    await page.goBack();
    root = await waitForCase(page, "battery-longevity");
    if (supported) await assertTransition(page, beforeHistory);
    await assertCover(root, "battery-longevity");

    // A genuine related-project link that enters a new case is not an art origin.
    await page.goto(`${studio}#project/risk-ranking?lang=en`);
    const related = page.locator('.risk-case a[href^="#project/risk-workbench"]');
    await related.waitFor();
    await cleanTransitions(page);
    const beforeRelated = await transitionCount(page);
    await related.click();
    root = await waitForCase(page, "risk-workbench");
    if (supported) await assertTransition(page, beforeRelated);
    await assertCover(root, "risk-workbench");
    await assertGuideClosed(root);
    for (const [route, marker] of [["career", ".career-lead"], ["notes", ".notes-reader"]]) {
      await page.locator(`.studio-nav a[href^="#${route}"]`).click();
      await page.locator(marker).waitFor();
      await cleanTransitions(page);
    }
  }
}

async function assertReleased(page, oldDialog) {
  assert.deepEqual(await oldDialog.evaluate(el => [el.open, el.matches(":modal"), el.isConnected]), [false, false, false], "the detached old dialog no longer owns the top layer");
  await oldDialog.dispose();
  assert.equal(await page.locator(`html.${lockClass}`).count(), 0, "the old scroll lock is gone");
  assert.equal(await page.locator("html").evaluate(el => el.style.getPropertyValue("--studio-case-scroll-gap")), "", "the reserved scrollbar gap is cleared with the lock");
}

async function checkTouch(page, id) {
  const root = await visitCase(page, id, "en", true);
  assert.ok(await page.evaluate(() => matchMedia("(pointer: coarse)").matches), "this run uses a touch device");
  const guide = root.locator(guideSelector), open = control(root, "open");
  await open.tap();
  await assertStep(root, 1);
  for (const step of [2, 3, 4]) {
    await control(guide, "next").tap();
    await assertStep(root, step);
  }
  const details = control(guide, "details");
  const notes = await showSheet(root, details, "tap", true);
  await assertSheetDock(notes, true);
  await assertNoOverflow(root, "touch, technical sheet");
  await closeSheet(root, details, "tap");
  await control(guide, "close").tap();
  await assertGuideClosed(root);
  await awaitFocus(open, "closing the guide on touch");
}

async function checkFallback(page, id, mode) {
  const noAPI = mode === "missing API";
  await probeTransitions(page, noAPI);
  await page.goto(`${studio}#projects?lang=en`);
  assert.equal(await page.evaluate(mode => mode === "missing API" ? typeof document.startViewTransition === "undefined" : matchMedia(mode).matches, mode), true);
  await page.locator(cardSelector("grid", id)).click();
  const root = await waitForCase(page, id);
  await cleanTransitions(page);
  assert.equal(await transitionCount(page), 0, `${mode} still navigates without native transitions`);
  const open = control(root, "open");
  await open.press("Enter");
  await assertStep(root, 1);
  if (!noAPI) {
    const animating = root => root.evaluate(el => el.getAnimations({ subtree: true }).some(animation => animation.pending || animation.playState === "running"));
    assert.equal(await animating(root), false, `${mode} skips the walkthrough animations`);
    const body = control(root, "sheet-open");
    const notes = await showSheet(root, body, "keyboard");
    assert.equal(await animating(notes), false, `${mode} skips the sheet animation`);
    await assertSheetDock(notes, false);
    await assertNoOverflow(root, mode);
    await closeSheet(root, body);
  }
}

async function main() {
  const target = process.argv[2];
  assert.ok(!target || Object.hasOwn(titles, target), `Unknown project ID: ${target}`);
  const ids = target ? [target] : Object.keys(titles);
  const id = target || "battery-longevity";
  const browser = await chromium.launch({ channel: "chrome" });
  const errors = [], externalRequests = [];
  const run = async (options, exercise) => {
    const context = await browser.newContext({ viewport: desktop, offline: true, ...options });
    context.on("request", request => {
      if (/^https?:/i.test(request.url())) externalRequests.push(request.url());
    });
    const page = await context.newPage();
    page.setDefaultTimeout(6000);
    page.on("pageerror", error => errors.push(`${page.url()}: ${error.stack ?? error.message}`));
    try { await exercise(page); }
    finally { await context.close(); }
  };
  try {
    await run({ reducedMotion: "reduce" }, page => checkCalculations(page, ids, visitCase));
    await run({ reducedMotion: "reduce" }, page => checkMatrix(page, ids));
    await run({}, page => checkSheetInteractions(page, id));
    await run({}, page => checkRouting(page, id, !target));
    await run({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true }, page => checkTouch(page, id));
    for (const [mode, options] of [["missing API", {}], ["(forced-colors: active)", { forcedColors: "active" }], ["(prefers-reduced-motion: reduce)", { reducedMotion: "reduce" }]]) {
      await run(options, page => checkFallback(page, id, mode));
    }
    assert.deepEqual(errors, [], "no uncaught browser errors");
    assert.deepEqual(externalRequests, [], "no external network requests from the offline site");
    console.log(`Studio case browser checks passed: ${ids.length} project(s), en/zh-Hans/ja, 1440/851/850/390/320px, plus example calculations, shared shell and routing.`);
  } catch (error) {
    if (errors.length) console.error("Browser errors:\n" + errors.join("\n"));
    if (externalRequests.length) console.error("External requests:\n" + externalRequests.join("\n"));
    throw error;
  } finally {
    await browser.close();
  }
}

main().catch(error => {
  console.error(error);
  process.exitCode = 1;
});
