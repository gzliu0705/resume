"use strict";

// Run with Node: node studio-risk-test.js [screenshot-directory]
const assert = require("node:assert/strict");
const { mkdir } = require("node:fs/promises");
const path = require("node:path");
const { pathToFileURL } = require("node:url");
const { chromium } = require("../../career-ops/node_modules/playwright");

const studio = pathToFileURL(path.join(__dirname, "studio.html")).href;
const riskUrl = `${studio}#project/risk-ranking?lang=en`;
const riskId = "3";
const stepCount = 4;
const stepPanel = "[data-risk-step]";
const panelTitle = "#risk-panel-title";
const scorecard = ".risk-scorecard";
const notesSelector = ".risk-technical-notes#risk-technical-notes";
const sheetOpen = "[data-risk-sheet-open]";
const sheetClose = "[data-risk-sheet-close]";
const sheetScroll = "[data-risk-sheet-scroll]";
const calculationTitle = "#risk-calculation-title";
const desktopThreshold = 851;
const near = (a, b) => Math.abs(a - b) <= 1;
const liveSlots = 3;
const railRisk = ".work-rail [data-project-card='risk-ranking']";
const gridRisk = ".project-grid.work-cards [data-project-card='risk-ranking']";
const detailArt = ".risk-overview-art[data-project-hero='risk-ranking']";
const evidenceSection = ".risk-section[aria-labelledby='risk-evidence']";
const deliverySection = ".risk-section[aria-labelledby='risk-delivery']";
const screenshotDir = process.argv[2] && path.resolve(process.argv[2]);
const row = "[data-risk-row]";
const outcomes = "[data-risk-eval-mark][data-hit]";
const packName = id => `V-${String(Number(id) + 1).padStart(2, "0")}`;
const projectTitles = {
  en: "Vehicle behaviour risk ranking",
  "zh-Hans": "车辆行为风险排序",
  ja: "車両の使用状況に基づくリスク順位付け",
};
const backLabels = { en: "Back to projects", "zh-Hans": "返回作品", ja: "作品一覧に戻る" };

async function shot(page, filename, anchor) {
  if (screenshotDir) {
    if (anchor) await anchor.evaluate(el => el.scrollIntoView({ block: "start", behavior: "instant" }));
    await page.screenshot({ path: path.join(screenshotDir, `${filename}.png`), animations: "disabled" });
  }
}

function queue(page) {
  return page.locator(row).evaluateAll(rows => rows.map(el => ({
    id: el.dataset.riskRow,
    score: el.querySelector("[data-risk-row-score]").textContent.trim(),
    inList: el.dataset.inList,
    selected: el.dataset.selected,
  })));
}

const ranking = rows => rows.map(({ id, score }) => ({ id, score }));

function assertBoundary(rows, slots) {
  assert.deepEqual(rows.map(r => r.inList), rows.map((_, index) => String(index < slots)),
    `the first ${slots} ranked packs, and only those packs, are shortlisted`);
}

async function assertNoOverflow(page, description) {
  const overflow = await page.evaluate(() => {
    const width = document.documentElement.clientWidth;
    return [...document.querySelectorAll("html, body, .risk-case, .risk-scorecard, .risk-queue, [data-risk-row], #risk-stage, [data-risk-step], .risk-technical-notes, .risk-table-wide, .risk-assay, .risk-coverage, .risk-calculation")]
      .filter(el => el.getClientRects().length > 0 && getComputedStyle(el).visibility === "visible")
      .flatMap(el => {
        const { left, right } = el.getBoundingClientRect();
        const outside = left + scrollX < -1 || right + scrollX > width + 1;
        // The narrow-screen table may scroll within its own disclosure.
        const wider = !el.matches(".risk-table-wide") && el.scrollWidth > el.clientWidth + 1;
        return outside || wider ? [`${el.id || el.className || el.tagName}: ${el.scrollWidth}/${el.clientWidth}px`] : [];
      });
  });
  assert.deepEqual(overflow, [], `${description}: no page overflow or clipped controls`);
}

function opener(page) {
  return page.locator(`${scorecard} [data-risk-open]`);
}

function stepContent(stage, step) {
  return stage.locator(`${stepPanel}[data-risk-step="${step}"]`);
}

function buttonInRow(page, id) {
  return page.locator(`${row}[data-risk-row="${id}"]`).getByRole("button");
}

async function assertFocused(locator, message) {
  await locator.page().waitForFunction(el => el === document.activeElement, await locator.elementHandle(), {timeout: 1500})
    .catch(error => assert.fail(`${message}: ${error.message}`));
}

async function assertClosed(stage) {
  await stage.waitFor({ state: "hidden" });
  assert.deepEqual(await stage.evaluate(el => ({ visibility: getComputedStyle(el).visibility, inert: el.inert })),
    { visibility: "hidden", inert: true }, "the closed stage stays mounted, inert and hidden by CSS visibility");
}

async function assertStep(page, stage, step, locale = "en") {
  const title = stage.locator(panelTitle);
  const progress = stage.locator("[data-risk-progress]");
  await stepContent(stage, step).waitFor();
  assert.equal(await stage.locator("h1, h2, h3, h4, h5, h6, [role='heading']").count(), 1,
    "the panel has one heading across all four steps");
  assert.equal(await stage.locator(`h2${panelTitle}`).count(), 1);
  await assertFocused(title, `entering step ${step} focuses its heading`);
  assert.deepEqual(await stage.locator(stepPanel).evaluateAll(steps => steps.map(el => el.dataset.riskStep)),
    ["1", "2", "3", "4"], "all four step panes stay mounted in order");
  assert.equal(await stage.locator(`${stepPanel}:visible`).count(), 1, "only the active pane is visible");
  if (step !== 3) {
    await stage.locator("[data-risk-value]").evaluate(el => el.focus());
    assert.equal(await title.evaluate(el => el === document.activeElement), true, "the inactive scoring slider cannot take focus");
  }
  assert.equal(await opener(page).getAttribute("aria-expanded"), "true");
  assert.equal(await stage.evaluate(el => el.inert), false);
  await progress.waitFor();
  const label = (await progress.innerText()).trim();
  if (locale === "en") assert.equal(label, `Step ${step} of ${stepCount}`);
  else {
    assert.notEqual(label, `Step ${step} of ${stepCount}`, `${locale} progress is translated`);
    assert.ok(label.includes(String(step)) && label.includes(String(stepCount)), `${locale} progress gives the step and total`);
  }
  for (const [control, visible] of [["prev", step > 1], ["next", step < stepCount], ["details", step === stepCount]]) {
    const button = stage.locator(`[data-risk-${control}]`);
    assert.equal(await button.count(), 1, `${control} stays mounted`);
    assert.equal(await button.isVisible(), visible, `${control} visibility on step ${step}`);
  }
  const heading = (await title.innerText()).trim();
  assert.ok(heading, `step ${step} has a heading`);
  return heading;
}

async function goStep(page, stage, direction, step, action = "click", locale = "en") {
  const button = stage.locator(`[data-risk-${direction}]`);
  if (action === "keyboard") await button.press("Enter");
  else await button.click();
  return assertStep(page, stage, step, locale);
}

async function assertOrder(page, first, second) {
  assert.equal(await page.locator(first).evaluate((el, selector) =>
    Boolean(el.compareDocumentPosition(document.querySelector(selector)) & Node.DOCUMENT_POSITION_FOLLOWING), second),
  true, `${first} precedes ${second}`);
}

async function assertArt(page, variant) {
  const art = page.locator(detailArt);
  assert.equal(await art.getAttribute("data-risk-art"), variant);
  assert.equal(await art.getAttribute("aria-hidden"), "true");
  assert.equal(await art.locator(".studio-street").count(), variant === "street" ? 1 : 0);
  assert.equal(await art.locator(".work-priority-target, .work-priority-marks").count(), variant === "card" ? 2 : 0);
  assert.equal(await art.evaluate(el => getComputedStyle(el).pointerEvents), "none");
  assert.equal(await art.evaluate(el => el.getAnimations({ subtree: true }).length), 0,
    "detail art stays static rather than replaying its Home or card animation");
}

async function assertOverview(page) {
  const outcome = page.locator(".risk-overview .risk-impact");
  await outcome.waitFor();
  assert.ok((await outcome.locator("h2").innerText()).trim(), "the overview includes an outcome");
  assert.equal(await page.locator(".risk-impact-numbers").count(), 0,
    "the ordinary route never renders internal outcome figures");
  assert.equal(await page.locator(".risk-overview .risk-lede").count(), 1);
  assert.equal(await page.locator(".risk-method-lead").count(), 0);
  await assertArt(page, "card");
  assert.equal(await page.locator(".risk-case :is([data-risk-jump], .risk-toc, nav)").count(), 0,
    "the case has no jump navigation");
  assert.equal(await page.locator(".risk-steps").count(), 0, "the steps are taught once, in the stage");
  await page.locator(".risk-hero > .risk-queue").waitFor();
  assert.deepEqual(await page.locator(".risk-hero").evaluate(el => [...el.children].map(child =>
    ["risk-scorecard", "risk-stage-shell", "risk-queue"].find(name => child.classList.contains(name)))),
  ["risk-scorecard", "risk-stage-shell", "risk-queue"], "scorecard, stage shell, then queue in DOM order");
  assert.equal(await page.locator(".risk-hero > .risk-stage-shell #risk-stage").count(), 1);
  assert.equal(await page.locator(`.risk-hero > .risk-queue ${row}`).count(), 8);
  await assertOrder(page, ".risk-overview", ".risk-hero");
  await assertOrder(page, ".risk-hero", evidenceSection);
  await assertOrder(page, evidenceSection, deliverySection);
  await assertOrder(page, deliverySection, sheetOpen);
  await assertOrder(page, deliverySection, notesSelector);
  assert.equal(await page.locator(sheetOpen).count(), 1, "the narrative has its own technical-sheet opener");
  await assertSheetClosed(page.locator(notesSelector));
  assert.equal(await page.locator("[data-risk-open]").count(), 1, "there is one primary explanation opener, in the scorecard");
  assert.equal(await opener(page).getAttribute("aria-controls"), "risk-stage");
  assert.equal(await opener(page).getAttribute("aria-expanded"), "false");
  assert.equal(await page.locator("[data-risk-apply], [data-risk-redundant], [data-risk-slots], [data-risk-mode], [data-risk-time], [data-risk-record]").count(), 0,
    "the case has no apply, live capacity, score/rules, before/after, or record-selection controls");
  assert.equal(await page.locator('.risk-case input[type="range"]').count(), 2, "only the feature and replay use sliders");
  assert.equal(await page.locator(`${notesSelector} input[type="range"]`).count(), 0, "no extra slider in the technical notes");
}

async function assertHeroLayout(page, mobile) {
  const { card, stage, queue, intro, impact, queueTop, evidence, panel } = await page.evaluate(evidenceSection => {
    const box = selector => document.querySelector(selector).getBoundingClientRect().toJSON();
    const panel = document.querySelector("#risk-stage .risk-panel");
    return {
      card: box(".risk-scorecard"), stage: box("#risk-stage"), queue: box(".risk-queue"),
      intro: box(".risk-overview-head .risk-intro"), impact: box(".risk-overview-head .risk-impact"),
      queueTop: box(".risk-queue").top + scrollY, evidence: box(evidenceSection).top + scrollY,
      panel: { height: panel.clientHeight, contentHeight: panel.scrollHeight, overflowY: getComputedStyle(panel).overflowY },
    };
  }, evidenceSection);
  assert.ok(near(card.left, queue.left) && near(card.width, queue.width), "scorecard and queue align to the same column");
  if (mobile) {
    assert.ok(near(card.left, stage.left) && card.bottom <= stage.top + 1 && stage.bottom <= queue.top + 1,
      `the narrow-screen stage is between the scorecard and the ranked rows (card bottom ${card.bottom}, stage ${stage.top}…${stage.bottom}, queue top ${queue.top})`);
    assert.ok(panel.contentHeight <= panel.height + 1 && !/auto|scroll/.test(panel.overflowY),
      "the narrow-screen stage grows with its content rather than nesting a scroller");
  } else {
    assert.ok(impact.left >= intro.right - 1 && near(intro.top, impact.top) && near(intro.bottom, impact.bottom),
      `desktop overview frames share both edges (intro ${intro.top}…${intro.bottom}, impact ${impact.top}…${impact.bottom})`);
    assert.ok(near(card.top, stage.top) && near(card.bottom, stage.bottom) && stage.left >= card.right - 1 && queue.top >= card.bottom - 1,
      `desktop stage shares the scorecard row, not the queue (card ${card.top}…${card.bottom}, stage ${stage.top}…${stage.bottom})`);
  }
  return { height: stage.height, queue: queueTop, evidence, panel };
}

async function exerciseDesktopLayouts(page) {
  const viewport = page.viewportSize();
  for (const width of [1440, desktopThreshold, desktopThreshold - 1]) {
    await page.setViewportSize({ width, height: viewport.height });
    for (const locale of Object.keys(projectTitles)) {
      await page.goto(`${studio}#project/risk-ranking?lang=${locale}`);
      await page.locator(`html[lang="${locale}"] .risk-scorecard`).waitFor();
      const stage = page.locator("#risk-stage");
      const panel = stage.locator(".risk-panel");
      const mobile = width < desktopThreshold;
      const label = `${width}px, ${locale}`;
      let first, scrolled = false;
      await opener(page).click();
      // Geometry must be sampled after the column reveal, not partway through it.
      await page.locator(".risk-hero").evaluate(el => Promise.allSettled([...el.getAnimations(), ...el.querySelector(".risk-stage-shell").getAnimations()]
        .filter(animation => /^(grid-template|row-gap|column-gap)/.test(animation.transitionProperty))
        .map(animation => animation.finished)));
      for (const step of [1, 2, 3, 4]) {
        if (step === 1) await assertStep(page, stage, step, locale);
        else await goStep(page, stage, "next", step, "click", locale);
        const layout = await assertHeroLayout(page, mobile);
        await assertNoOverflow(page, `${label}, step ${step}`);
        if (mobile) continue;
        first ??= layout;
        for (const measure of ["height", "queue", "evidence"]) {
          assert.ok(near(first[measure], layout[measure]), `${label}, step ${step}: ${measure} stays within 1px`);
        }
        assert.equal(await panel.evaluate(el => el.scrollTop), 0, `${label}, step ${step}: body scroll resets`);
        if (layout.panel.contentHeight <= layout.panel.height + 1) continue;
        assert.match(layout.panel.overflowY, /^(auto|scroll)$/, `${label}: long body content is scrollable`);
        const clip = await panel.evaluate(el => {
          const stage = el.closest("#risk-stage");
          const header = stage.querySelector(".risk-panel-head");
          const footer = stage.querySelector(".risk-step-actions");
          const edges = node => [node.getBoundingClientRect().top, node.getBoundingClientRect().bottom];
          const chrome = () => [...edges(header), ...edges(footer)];
          const before = chrome();
          el.scrollTop = el.scrollHeight;
          return {
            remaining: el.scrollHeight - el.clientHeight - el.scrollTop,
            top: el.scrollTop, before, after: chrome(),
            body: edges(el), card: edges(stage),
          };
        });
        assert.ok(clip.top > 1 && clip.remaining <= 1, `${label}, step ${step}: the end of the body is reachable`);
        assert.deepEqual(clip.after, clip.before, `${label}: scrolling keeps the header and actions in place`);
        const [headTop, headBottom, footerTop, footerBottom] = clip.after;
        assert.ok(headTop >= clip.card[0] - 1 && headBottom <= clip.body[0] + 1 && footerTop >= clip.body[1] - 1 && footerBottom <= clip.card[1] + 1,
          `${label}: the header and action buttons remain outside the clipping body and within the card`);
        scrolled = true;
      }
      if (width === desktopThreshold) assert.ok(scrolled, `${label}: at least one long step exercises body scrolling near the breakpoint`);
      await stage.locator("[data-risk-close]").click();
      await assertClosed(stage);
    }
  }
  await page.setViewportSize(viewport);
}

async function assertLayoutMotion(page) {
  const viewport = page.viewportSize();
  await page.setViewportSize({ ...viewport, height: 340 });
  const stage = page.locator("#risk-stage");
  const panel = page.locator(scorecard);
  await panel.evaluate(el => el.scrollIntoView({ block: "start", behavior: "instant" }));
  const sampleToggle = () => opener(page).evaluate(async button => {
    const card = button.closest(".risk-scorecard");
    const widths = [card.offsetWidth];
    const scroll = [window.scrollY];
    // Sample in the page so test-runner round trips cannot miss the transition.
    button.click();
    const deadline = performance.now() + 2000;
    let lastMovingFrame = performance.now();
    do {
      await new Promise(requestAnimationFrame);
      widths.push(card.offsetWidth);
      scroll.push(window.scrollY);
      if (widths.at(-1) !== widths.at(-2) || scroll.at(-1) !== scroll.at(-2)) lastMovingFrame = performance.now();
    } while (performance.now() < deadline && performance.now() - lastMovingFrame < 120);
    return { widths, scroll };
  });
  for (const action of ["open", "close"]) {
    const { widths, scroll } = await sampleToggle();
    const from = widths[0];
    const to = widths.at(-1);
    assert.ok(action === "open" ? to < from : to > from, `${action} changes the scorecard's layout width`);
    assert.ok(widths.some(width => width > Math.min(from, to) + 4 && width < Math.max(from, to) - 4),
      `${action} passes through an intermediate layout width, not just a fade or instant reflow`);
    if (action === "open") {
      await assertStep(page, stage, 1);
      await assertHeroLayout(page, false);
      const shown = await stage.evaluate(el => {
        const inView = selector => {
          const { top, bottom } = el.querySelector(selector).getBoundingClientRect();
          return top >= 0 && bottom <= innerHeight;
        };
        return [inView(".risk-panel-head"), inView("#risk-panel-title")];
      });
      assert.deepEqual(shown, [true, true], "the panel header and heading fit in the short viewport");
      assert.ok(scroll.every(y => Math.abs(y - scroll[0]) <= 1),
        "opening does not scroll to show every control when the panel header and heading are already visible");
    }
  }
  await assertClosed(stage);
  await page.setViewportSize(viewport);
}

async function openRisk(page) {
  if (page.url() === riskUrl) await page.reload();
  else await page.goto(riskUrl);
  await opener(page).waitFor();
  await page.evaluate(() => window.scrollTo({ top: 0, behavior: "instant" }));
  assert.equal(new URL(page.url()).protocol, "file:");
}

async function revealTable(page) {
  const table = page.locator("table:has([data-risk-table])");
  assert.equal(await table.isVisible(), false, "the optional replay table starts closed");
  await page.locator("details:has([data-risk-table]) > summary").click();
  await table.waitFor();
  assert.equal(await table.locator("tbody tr").count(), 8, "the open table exposes all pack rows");
  return table;
}

async function retrospective(page, table) {
  const rows = await table.locator("tbody tr").evaluateAll(rows => rows.map(tr => [...tr.cells].map(cell => cell.textContent.trim())));
  return {
    marks: await page.locator(outcomes).evaluateAll(elements => elements.map(el => ({
      id: el.dataset.riskEvalMark,
      hit: el.dataset.hit,
    }))),
    slots: await page.locator("[data-risk-eval-slots]").inputValue(),
    summary: (await page.locator("[data-risk-eval-summary]").innerText()).trim(),
    ranking: rows.map(cells => cells.slice(0, 3)),
    results: rows.map(cells => cells.slice(3)),
  };
}

async function assertRank(page, stage, id, rank, total, member) {
  const selected = page.locator(`${row}[data-selected="true"]`);
  assert.equal(await selected.getAttribute("data-risk-row"), id);
  assert.equal(await selected.getAttribute("data-in-list"), String(member));
  assert.equal((await selected.locator("[data-risk-row-score]").innerText()).trim(), total);
  assert.equal((await stage.locator("[data-risk-panel-pack]").innerText()).trim(), packName(id));
  const finalStep = stepContent(stage, 4);
  assert.equal((await finalStep.locator("[data-risk-rank-total]:visible").innerText()).trim(), total);
  const place = (await finalStep.locator("[data-risk-rank-place]:visible").innerText()).trim();
  assert.equal(Number(place.match(/\d+/)?.[0]), rank, "rank explanation reports the selected pack's position");
  const membership = (await finalStep.locator("[data-risk-rank-membership]:visible").innerText()).trim();
  assert.equal(membership, (await selected.locator(".risk-membership").innerText()).trim());
  const card = page.locator(scorecard);
  assert.equal((await card.locator("[data-risk-selected]").innerText()).trim(), packName(id));
  assert.equal((await card.locator("[data-risk-worked-total]").innerText()).trim(), total);
  assert.equal((await card.locator("[data-risk-worked-rank]").innerText()).trim(), place);
  assert.equal((await card.locator("[data-risk-worked-membership]").innerText()).trim(), membership);
  const slots = finalStep.locator(".risk-rank-strip [data-risk-rank-slot]");
  assert.equal(await slots.count(), await page.locator(row).count());
  assert.equal(await finalStep.locator(".risk-rank-strip [data-risk-rank-slot][data-current='true']").count(), 1);
  assert.equal(await slots.nth(rank - 1).getAttribute("data-current"), "true");
}

async function dragTo(page, slider, target) {
  await slider.scrollIntoViewIfNeeded();
  const box = await slider.boundingBox();
  assert.ok(box, "the feature slider is visible and draggable");
  const min = Number(await slider.getAttribute("min"));
  const max = Number(await slider.getAttribute("max"));
  const thumb = 8; // Approximate the native range track inset and refine by the observed value.
  const x = value => box.x + thumb + (value - min) * (box.width - 2 * thumb) / (max - min);
  const y = box.y + box.height / 2;
  await page.mouse.move(x(Number(await slider.inputValue())), y);
  await page.mouse.down();
  let candidate = x(target);
  for (let i = 0; i < 8; i++) {
    await page.mouse.move(candidate, y);
    const observed = Number(await slider.inputValue());
    if (observed === target) return;
    candidate += Math.sign(target - observed);
  }
  assert.equal(Number(await slider.inputValue()), target, "dragging previews the target value before release");
}

async function assertSheetClosed(notes) {
  const page = notes.page();
  await page.waitForFunction(selector => {
    const sheet = document.querySelector(selector);
    return sheet instanceof HTMLDialogElement && !sheet.open && !document.documentElement.classList.contains("risk-sheet-lock");
  }, notesSelector, { timeout: 2000 });
  assert.equal(await notes.isVisible(), false, "the closed native dialog is hidden");
  assert.equal(await notes.locator(".risk-term:visible, [data-risk-plot]:visible").count(), 0,
    "the closed sheet cannot expose terms or a duplicate chart");
}

async function revealTechnicalNotes(page, action = "click", trigger = page.locator(sheetOpen)) {
  const notes = page.locator(notesSelector);
  await assertSheetClosed(notes);
  if (action === "keyboard") await trigger.press("Enter");
  else await trigger[action]();
  await page.waitForFunction(selector => {
    const sheet = document.querySelector(selector);
    return sheet.open && sheet.matches(":modal") && !sheet.hasAttribute("data-sheet-phase");
  }, notesSelector, { timeout: 2000 });
  assert.equal(await notes.isVisible(), true);
  assert.equal(await page.locator("html").evaluate(el => el.classList.contains("risk-sheet-lock")), true);
  await assertFocused(notes.locator(calculationTitle), "the sheet focuses the selected pack’s calculation heading");
  assert.equal(await notes.locator(sheetScroll).evaluate(el => el.scrollTop), 0, "opening resets the sheet's own scroll");
  return notes;
}

async function dismissTechnicalNotes(notes, trigger, action = "click") {
  if (action === "Escape") await notes.page().keyboard.press("Escape");
  else await notes.locator(sheetClose)[action]();
  await assertSheetClosed(notes);
  await assertFocused(trigger, "closing the sheet returns focus to the exact opener");
}

async function assertSheetGeometry(notes, mobile) {
  const sample = await notes.evaluate(el => {
    const { left, right, bottom } = el.getBoundingClientRect();
    const backdrop = getComputedStyle(el, "::backdrop");
    const color = document.createElement("canvas").getContext("2d");
    color.fillStyle = backdrop.backgroundColor;
    color.fillRect(0, 0, 1, 1);
    return {
      left, right, bottom, width: innerWidth, height: innerHeight,
      tint: [...color.getImageData(0, 0, 1, 1).data], blur: backdrop.backdropFilter,
    };
  });
  assert.ok(near(sample.bottom, sample.height), `the sheet ends at the viewport bottom (${sample.bottom} vs ${sample.height})`);
  if (mobile) assert.ok(near(sample.left, 0) && near(sample.right, sample.width), "the mobile sheet runs edge to edge");
  else assert.ok(sample.right - sample.left < sample.width - 2, "the desktop sheet width is capped");
  return sample;
}

async function exerciseSheet(page, notes, trigger) {
  const geometry = await assertSheetGeometry(notes, false);
  const [r, g, b, alpha] = geometry.tint;
  assert.ok(Math.max(r, g, b) < 128 && alpha >= 64, "the modal backdrop visibly dims the page");
  assert.match(geometry.blur, /blur\([1-9][\d.]*px\)/, "a supporting browser blurs the background");

  const documentPosition = () => page.evaluate(() => ({
    y: scrollY, contentTop: document.querySelector(".risk-case").getBoundingClientRect().top,
    contentWidth: document.querySelector(".risk-case").getBoundingClientRect().width,
  }));
  const before = await documentPosition();
  const scroller = notes.locator(sheetScroll);
  const close = notes.locator(sheetClose);
  const closeBox = await close.boundingBox();
  // Send actual pointer input to the backdrop and the sheet, not scrollTo() on the page.
  await page.mouse.click(Math.max(1, geometry.left / 2), geometry.height / 2);
  assert.equal(await notes.evaluate(el => el.open), true, "the backdrop is not a dismissal control");
  await page.mouse.wheel(0, 650);
  await scroller.hover();
  await page.mouse.wheel(0, 10000);
  await page.waitForFunction(selector => {
    const el = document.querySelector(selector);
    return el.scrollTop > 0 && el.scrollHeight - el.clientHeight - el.scrollTop <= 1;
  }, sheetScroll, { timeout: 2000 });
  await page.mouse.wheel(0, 800);
  await page.evaluate(() => new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve))));
  assert.deepEqual(await documentPosition(), before, "scrolling the backdrop or chaining past the sheet end leaves the page in place");
  assert.deepEqual(await close.boundingBox(), closeBox, "the close button stays put while the sheet scrolls");
  await close.scrollIntoViewIfNeeded();
  assert.equal(await scroller.evaluate(el => el.scrollHeight - el.clientHeight - el.scrollTop <= 1), true,
    "the close button is reachable without scrolling the content back");

  const lastTabStop = notes.locator(".risk-term summary").last();
  for (const [from, to, key] of [[lastTabStop, close, "Tab"], [close, lastTabStop, "Shift+Tab"]]) {
    await from.focus();
    await page.keyboard.press(key);
    // Chromium can briefly give focus to browser chrome at the native tab boundary.
    // Allow that, but never let a background document control acquire focus.
    if (await page.evaluate(() => document.activeElement === document.body)) await page.keyboard.press(key);
    await assertFocused(to, `${key} wraps to the other end of the sheet, not to a background control`);
  }
  await trigger.evaluate(el => el.focus());
  assert.equal(await notes.evaluate(el => el.contains(document.activeElement)), true, "the native modal makes background controls inert");

  const closing = await notes.evaluate(async el => {
    el.querySelector("[data-risk-sheet-close]").click();
    await new Promise(requestAnimationFrame);
    return { open: el.open, modal: el.matches(":modal"), phase: el.dataset.sheetPhase, locked: document.documentElement.classList.contains("risk-sheet-lock") };
  });
  assert.deepEqual(closing, { open: true, modal: true, phase: "closing", locked: true },
    "animated closing keeps the sheet modal and the page locked until it slides out");
  await assertSheetClosed(notes);
  await assertFocused(trigger, "animated close restores the exact trigger");
  assert.deepEqual(await documentPosition(), before, "closing preserves page position and reserved scrollbar width");

  const dialog = await notes.elementHandle();
  const calculator = await notes.locator(calculationTitle).elementHandle();
  for (const [openWith, closeWith] of [["click", "Escape"], ["click", "click"]]) {
    await revealTechnicalNotes(page, openWith, trigger);
    assert.equal(await notes.evaluate((el, existing) => el === existing, dialog), true);
    assert.equal(await notes.locator(calculationTitle).evaluate((el, existing) => el === existing, calculator), true,
      "reopening reuses the same calculation DOM");
    assert.equal(await page.locator("[data-risk-plot]").count(), 1);
    await dismissTechnicalNotes(notes, trigger, closeWith);
  }
  await dialog.dispose();
  await calculator.dispose();
}

async function exerciseAssay(page, notes, initial) {
  const assay = notes.locator('[data-risk-assay]');
  const stat = async key => Number(await assay.locator(`[data-risk-assay-stat="${key}"]`).getAttribute('data-value'));
  const equals = (actual, expected) => assert.ok(Math.abs(actual - expected) < 1e-9, `${actual} != ${expected}`);
  assert.equal(await stat('wins'), 24);
  assert.equal(await stat('ties'), 3);
  assert.equal(await stat('u'), 25.5);
  equals(await stat('normalised'), 25.5 / 30);
  equals(await stat('magnitude'), .7);
  equals(await stat('strength'), .7);
  assert.equal(await stat('median'), 1);
  const masses = assay.locator('[data-risk-assay-point]');
  assert.equal(await masses.filter({visible:true}).count(), 11);
  const tied = assay.locator('[data-risk-assay-point="A3"]');
  assert.equal(await tied.getAttribute('data-rank'), '8');
  await tied.evaluate(el => { el.dataset.testIdentity = 'retained'; });
  const plotX = button => button.evaluate(el => el.style.getPropertyValue('--risk-assay-x'));
  assert.equal(await plotX(tied), '60%');
  await assay.locator('[data-risk-assay-mode="ranks"]').press('Enter');
  assert.equal(await tied.getAttribute('data-test-identity'), 'retained');
  assert.equal(await plotX(tied), '70%');
  await tied.focus();
  await page.keyboard.press('ArrowRight');
  await assertFocused(assay.locator('[data-risk-assay-point="A4"]'), 'arrows reach separately identifiable ties');
  await assay.locator('[data-risk-assay-feature="1"]').click();
  equals(await stat('effect'), -23/36);
  equals(await stat('strength'), 23/36);
  assert.equal(await stat('median'), -1);
  await assay.locator('[data-risk-assay-feature="3"]').click();
  assert.equal(await masses.filter({visible:true}).count(), 6);
  assert.equal(await stat('u'), 9);
  assert.equal(await stat('magnitude'), 1);
  assert.equal(await stat('strength'), .5, 'only failure-side observation coverage adjusts the effect');
  const pair = assay.locator('details:has([data-risk-assay-correlation])');
  await pair.locator('summary').click();
  const r = pair.locator('[data-risk-assay-correlation]');
  await r.waitFor();
  equals(Number(await r.getAttribute('data-value')), -.9989309632);
  assert.match(await pair.locator('[data-risk-assay-pair-note]').innerText(), /Charge exposure/);
  await pair.locator('[data-risk-assay-pair="contrast"]').press('Enter');
  equals(Number(await r.getAttribute('data-value')), -.0462216684);
  await pair.locator('summary').click();
  const sample = assay.locator('[data-risk-assay-table]');
  await assay.locator('details:has([data-risk-assay-table]) > summary').press('Enter');
  await sample.waitFor();
  assert.equal(await sample.locator('tbody tr').count(), 12);
  assert.equal(await sample.locator('[data-risk-assay-row-rank="A3"]').textContent(), '—');
  assert.deepEqual(await queue(page), initial, 'training sample controls never change the score or ranking');
  await assay.locator('[data-risk-assay-feature="0"]').click();
  await assay.locator('details:has([data-risk-assay-table]) > summary').click();
  await shot(page, 'risk-1440-assay', assay);
}

async function assertTimeline(stage) {
  const chapter = stepContent(stage, 1);
  const timeline = chapter.locator(".risk-window");
  await timeline.waitFor();
  assert.match(await timeline.innerText(), /Old pack record[\s\S]*Pack swap[\s\S]*Scoring date[\s\S]*Later charge/i,
    "the timeline marks the previous pack, both window endpoints and the later record in order");
  const example = chapter.locator("[data-risk-history-example]");
  await example.waitFor();
  assert.match(await example.innerText(), /Illustrated with V-04/i, "the timeline is illustrative even when showing V-04");
}

async function assertAggregate(stage, inputs) {
  const chapter = stepContent(stage, 2);
  const example = chapter.locator("[data-risk-aggregate-example]");
  await example.waitFor();
  assert.match(await example.innerText(), /not scoring inputs/i, "the duration example is explicitly separate from scoring");
  assert.match(await chapter.locator(".risk-aggregate-sum").innerText(), /18\s+min\s*\+\s*24\s+min\s*=\s*42\s+min/);
  const selectedInputs = chapter.locator("[data-risk-example-measure]:visible");
  assert.deepEqual((await selectedInputs.allTextContents()).map(text => text.trim()), inputs,
    "Step 2 shows committed inputs for the selected pack, not the example duration or the V-04 default");
}

async function advanceToScoring(page, stage) {
  await goStep(page, stage, "next", 2);
  await goStep(page, stage, "next", 3);
}

async function exerciseWorkbench(page) {
  await openRisk(page);
  assert.equal(await page.locator("main h1").innerText(), projectTitles.en);
  await assertOverview(page);
  const stage = page.locator("#risk-stage");
  await assertClosed(stage);
  const initial = await queue(page);
  const cardPoints = page.locator(`${scorecard} [data-risk-worked-point]:visible`);
  const contributions = async () => (await cardPoints.allTextContents()).map(text => text.trim());
  assert.equal(initial.length, 8);
  assert.equal(new Set(initial.map(r => r.id)).size, 8, "each pack has a distinct identity");
  assert.ok(initial.every(r => r.score !== "" && Number.isFinite(Number(r.score))), "all packs show numeric scores");
  assert.deepEqual(ranking(initial).map(({id, score}) => [Number(id), Number(score)]),
    [[0,78.3],[1,60.2],[3,52.2],[2,48.7],[4,33.7],[5,32.9],[6,28.8],[7,15.7]],
    "Gaussian scores and ranks match an independent erf calculation");
  assertBoundary(initial, liveSlots);
  assert.deepEqual(await contributions(), ["25.5", "26.8"]);
  await assertNoOverflow(page, "1440px, queue");
  await shot(page, "risk-1440-queue");

  const coverage = page.locator('[data-risk-coverage]');
  assert.equal(await coverage.getAttribute('data-slots'), '3');
  assert.equal(await coverage.getAttribute('data-hits'), '2');
  const coveragePath = coverage.locator('[data-risk-coverage-path]');
  const fixedPath = 'M0 120H40V80H80H120V40H160H200H240V0H280H320';
  assert.equal(await coveragePath.getAttribute('d'), fixedPath);
  assert.deepEqual(await coverage.locator('[data-risk-coverage-stage]').evaluateAll(nodes => nodes.map(n => n.dataset.riskCoverageStage)), ['frozen','confirmed','training']);
  await coverage.locator('[data-risk-coverage-plot]').hover({position:{x:5,y:20}});
  await coverage.locator('[data-risk-coverage-preview]').waitFor();
  assert.equal(await coverage.getAttribute('data-slots'), '3', 'hover does not move the review boundary');
  const table = await revealTable(page);
  const frozen = await retrospective(page, table);
  assert.equal(Number(frozen.slots), liveSlots);
  assert.equal(frozen.marks.length, 3);
  assert.equal(frozen.marks.filter(mark => mark.hit === "true").length, 2);
  assert.match(frozen.summary, /covers 2 of 3 known cases/);
  assert.deepEqual(frozen.ranking, initial.map(({ id, score }, index) =>
    [String(index + 1), packName(id), score]), "the replay starts with the original ranks and scores");
  await assertNoOverflow(page, "1440px, results and open table");

  await assertLayoutMotion(page);
  await opener(page).press("Enter");
  const headings = [await assertStep(page, stage, 1)];
  await assertTimeline(stage);
  headings.push(await goStep(page, stage, "next", 2, "keyboard"));
  await assertAggregate(stage, ["61 points", "27 °C"]);
  for (const step of [3, 4]) headings.push(await goStep(page, stage, "next", step, "keyboard"));
  assert.equal(new Set(headings).size, stepCount, "the one panel heading reflects each step");
  await assertRank(page, stage, riskId, 3, "52.2", true);
  assert.deepEqual(await queue(page), initial, "all steps can be read without editing a value");

  const stayedMounted = await stage.evaluate(el => {
    const selectors = "[data-risk-step], [data-risk-next], [data-risk-prev], [data-risk-details]";
    const nodes = [...el.querySelectorAll(selectors)];
    for (const direction of ["prev", "prev", "next"]) el.querySelector(`[data-risk-${direction}]`).click();
    return [...el.querySelectorAll(selectors)].every((node, i) => node === nodes[i]);
  });
  assert.equal(stayedMounted, true, "rapid navigation preserves the step panes and controls");
  assert.equal(await assertStep(page, stage, 3), headings[2], "rapid step changes settle on the last requested step");
  await goStep(page, stage, "next", 4);

  const details = stage.locator("[data-risk-details]");
  const notes = await revealTechnicalNotes(page, "click", details);
  const calcTitle = notes.locator(calculationTitle);
  const figure = notes.locator("[data-risk-plot]");
  const plot = figure.locator("svg");
  const marker = plot.locator("[data-risk-marker]");
  const chartRead = notes.locator("[data-risk-plot-read]");
  const committedPoint = notes.locator("[data-risk-points]");
  assert.equal(await stage.locator("[data-risk-plot], [data-risk-points], [data-risk-plot-read]").count(), 0);
  assert.equal(await page.locator("[data-risk-plot]").count(), 1, "only the sheet owns the full calculation plot");
  assert.match(await notes.locator("[data-risk-calc-context]").innerText(), /V-04/);
  await plot.hover();
  assert.match(await chartRead.innerText(), /Curve reading [0-9.]+%/);
  await page.mouse.move(0, 0);
  assert.equal(await chartRead.isVisible(), false);
  assert.equal((await committedPoint.innerText()).trim(), "25.5");
  const originalMarker = await marker.getAttribute("cx");
  assert.equal(await notes.locator(".risk-calc-equation").innerText(), "z = (61 − 60) ÷ 15 = 0.07");
  assert.equal(await notes.locator("[data-risk-reference]").innerText(), "42.45%");
  assert.equal(await notes.locator("[data-risk-score-share]").innerText(), "42.45%");
  assert.equal(await notes.locator("[data-risk-max-points]").innerText(), "60");
  assert.equal(await notes.locator("[data-risk-contribution-row='2'] dd").innerText(), "52.2");
  const interval = notes.locator("[data-risk-interval]");
  const curve = plot.locator(".risk-curve");
  const chargeCurve = await curve.getAttribute("d");
  assert.match(chargeCurve, /^M[\d.]+,[\d.]+ L/);
  assert.match(await interval.getAttribute("d"), /^M300 104V/);
  await notes.locator("[data-risk-calc-feature='1']").press("Enter");
  assert.equal(await notes.locator(".risk-calc-equation").innerText(), "z = (27 − 32) ÷ 5 = -1.00");
  assert.equal(await notes.locator("[data-risk-reference]").innerText(), "33.09%");
  assert.equal(await notes.locator("[data-risk-score-share]").innerText(), "66.91%");
  assert.equal(await notes.locator("[data-risk-max-points]").innerText(), "40");
  assert.equal(await committedPoint.innerText(), "26.8");
  await page.waitForFunction(() => document.querySelector("[data-risk-interval]").getAttribute("d").startsWith("M300 22V"));
  const heatCurve = await stage.locator("[data-risk-step-curve]").getAttribute("d");
  assert.notEqual(heatCurve, chargeCurve, "the mini curve independently reflects the selected calculation feature");
  await page.waitForFunction(heatCurve => document.querySelector("[data-risk-plot] .risk-curve").getAttribute("d") === heatCurve,
    heatCurve, { timeout: 2000 });
  await shot(page, "risk-1440-calculation", calcTitle);
  await notes.locator("[data-risk-calc-feature='0']").click();
  await page.waitForFunction(cx => document.querySelector("[data-risk-marker]").getAttribute("cx") === cx, originalMarker);

  await exerciseAssay(page, notes, initial);
  await dismissTechnicalNotes(notes, details, "Escape");
  await assertRank(page, stage, riskId, 3, "52.2", true);

  const scoring = stepContent(stage, 3);
  const value = scoring.locator("[data-risk-value]");
  const points = scoring.locator("[data-risk-preview-point]");
  const charge = points.nth(0), heat = points.nth(1);
  const reset = scoring.locator("[data-risk-reset]");
  const features = scoring.locator("[data-risk-feature]");
  await buttonInRow(page, riskId).click();
  await assertStep(page, stage, 1);
  await advanceToScoring(page, stage);
  assert.equal(await features.count(), 2);
  const mini = scoring.locator("[data-risk-step-plot]");
  await mini.waitFor();
  assert.equal(await page.locator("[data-risk-plot]:visible").count(), 0, "Step 3 has its own mini, not a second deep plot");
  const miniMarker = mini.locator("[data-risk-step-marker]");
  const miniInterval = mini.locator("[data-risk-step-interval]");
  assert.match(await miniInterval.getAttribute("d"), /^M300 104V/);
  assert.equal(await mini.locator("[data-risk-step-curve]").getAttribute("d"), chargeCurve);
  const initialMini = await miniMarker.getAttribute("cx");
  assert.deepEqual((await points.allTextContents()).map(text => text.trim()), ["25.5", "26.8"]);
  const active = scoring.locator("[data-active='true'] [data-risk-preview-point]");
  assert.equal(await active.getAttribute("data-risk-preview-point"), "0");
  assert.equal(await value.inputValue(), "61");
  assert.equal((await charge.innerText()).trim(), "25.5");
  await assertNoOverflow(page, "1440px, scoring step with the sheet closed");
  await shot(page, "risk-1440-score", stage);

  await value.evaluate(input => {
    input.value = "50";
    input.dispatchEvent(new Event("input", { bubbles: true }));
  });
  assert.equal((await charge.innerText()).trim(), "16.3", "input alone previews the changed contribution");
  assert.deepEqual(await queue(page), initial, "uncommitted input leaves the queue unchanged");
  assert.equal(await marker.getAttribute("cx"), originalMarker, "the deep plot ignores draft edits");
  assert.equal((await committedPoint.textContent()).trim(), "25.5");
  assert.notEqual(await miniMarker.getAttribute("cx"), initialMini, "the mini plot previews draft edits");
  assert.equal((await scoring.locator("[data-risk-step-points]").innerText()).trim(), "16.3");
  await goStep(page, stage, "next", 4);
  await assertRank(page, stage, riskId, 3, "52.2", true);
  await goStep(page, stage, "prev", 3);
  assert.equal(await value.inputValue(), "61", "leaving and returning cancels an uncommitted change");
  assert.equal((await charge.innerText()).trim(), "25.5");

  await dragTo(page, value, 50);
  assert.equal((await charge.innerText()).trim(), "16.3", "the contribution previews the new value during drag");
  assert.deepEqual(await queue(page), initial, "holding the pointer postpones ranking changes");
  assert.equal(await marker.getAttribute("cx"), originalMarker, "holding the pointer leaves the committed marker unchanged");
  await page.mouse.up();
  const reRanked = await queue(page);
  assert.equal(reRanked[3].id, riskId, "releasing commits V-04's move to fourth");
  assert.equal(reRanked[3].score, "43.0");
  assert.deepEqual(ranking(reRanked.filter(r => r.id !== riskId)), ranking(initial.filter(r => r.id !== riskId)),
    "only the selected pack's score was edited");
  assertBoundary(reRanked, liveSlots);
  assert.deepEqual(await contributions(), ["16.3", "26.8"]);
  assert.equal((await committedPoint.textContent()).trim(), "16.3", "the deep calculation updates on commit");
  await page.waitForFunction(cx => document.querySelector("[data-risk-marker]").getAttribute("cx") !== cx, originalMarker);
  await goStep(page, stage, "next", 4);
  await assertRank(page, stage, riskId, 4, "43.0", false);
  await buttonInRow(page, riskId).click();
  await assertStep(page, stage, 1);
  await assertTimeline(stage);
  assert.deepEqual(await queue(page), reRanked, "opening the edited row keeps its committed score and position");
  await goStep(page, stage, "next", 2);
  await assertAggregate(stage, ["50 points", "27 °C"]);
  await goStep(page, stage, "next", 3);
  assert.equal(await value.inputValue(), "50", "the edited row carries its committed input through to Step 3");
  await goStep(page, stage, "next", 4);
  await assertRank(page, stage, riskId, 4, "43.0", false);
  assert.deepEqual(await retrospective(page, table), frozen, "editing the live score cannot change the replay");

  const evalSlots = page.locator("[data-risk-eval-slots]");
  await evalSlots.press("End");
  const full = await retrospective(page, table);
  assert.equal(await coverage.getAttribute('data-hits'), '3');
  assert.equal(await coveragePath.getAttribute('d'), fixedPath);
  const coverageTable = coverage.locator('[data-risk-coverage-table]');
  await coverageTable.locator('summary').press('Enter');
  assert.deepEqual(await coverageTable.locator('tbody td:first-of-type').allTextContents(),
    ['0 / 3','1 / 3','1 / 3','2 / 3','2 / 3','2 / 3','3 / 3','3 / 3','3 / 3']);
  assert.equal(await coverageTable.locator('[aria-current="true"]').getAttribute('data-risk-coverage-row'), '8');
  await coverageTable.locator('summary').click();
  assert.ok(Number(full.slots) > Number(frozen.slots));
  assert.deepEqual(full.marks, frozen.marks.map(mark => ({ ...mark, hit: "true" })),
    "more review slots cover the same known cases, without inventing new cases");
  assert.match(full.summary, /covers 3 of 3 known cases/);
  assert.deepEqual(full.ranking, frozen.ranking, "changing review slots never changes the original ranks or scores");
  assert.notDeepEqual(full.results, frozen.results);
  assert.deepEqual(await queue(page), reRanked, "changing replay slots never changes the live queue");
  await goStep(page, stage, "prev", 3);
  await reset.click();
  assert.deepEqual(await queue(page), initial, "reset restores original scores, order and selection");
  await goStep(page, stage, "next", 4);
  await assertRank(page, stage, riskId, 3, "52.2", true);
  assert.deepEqual(await retrospective(page, table), full, "resetting the live demo does not reset the replay");
  assert.equal(await coverage.getAttribute('data-slots'), '8');
  assert.equal(await coveragePath.getAttribute('d'), fixedPath);
  await evalSlots.press("Home");
  await evalSlots.press("ArrowRight");
  await evalSlots.press("ArrowRight");
  assert.deepEqual(await retrospective(page, table), frozen);
  await shot(page, "risk-1440-replay", page.locator(".risk-eval"));

  await goStep(page, stage, "prev", 3);
  await value.press("End");
  assert.ok(Number(await charge.innerText()) > 25.5, "more charge lifts its contribution");
  assert.equal((await queue(page))[0].id, riskId, "keyboard edits immediately commit a new rank");
  await value.press("Home");
  assert.ok(Number(await charge.innerText()) < 25.5, "less charge lowers its contribution");
  assert.ok((await queue(page)).findIndex(r => r.id === riskId) > 2);
  await features.nth(1).click();
  assert.equal(await features.nth(1).getAttribute("aria-pressed"), "true");
  assert.equal(await active.getAttribute("data-risk-preview-point"), "1");
  assert.equal(await value.inputValue(), "27", "switching feature loads its own value");
  assert.match(await miniInterval.getAttribute("d"), /^M300 22V/, "the mini plot uses the opposite interval for heat");
  assert.equal(await mini.locator("[data-risk-step-curve]").getAttribute("d"), heatCurve);
  assert.equal((await heat.innerText()).trim(), "26.8");
  await value.press("End");
  assert.ok(Number(await heat.innerText()) < 26.8, "more heat lowers its contribution");
  await value.press("Home");
  assert.ok(Number(await heat.innerText()) > 26.8, "less heat lifts its contribution");
  assert.deepEqual(await retrospective(page, table), frozen, "keyboard edits also leave the replay unchanged");
  await reset.click();
  await stage.locator("[data-risk-close]").click();
  await assertClosed(stage);

  await assertFocused(buttonInRow(page, riskId), "closing returns focus to the row that opened the explanation");
  for (const { id } of initial) {
    const trigger = buttonInRow(page, id);
    await trigger.focus();
    await assertFocused(trigger, `${packName(id)} can take focus while the stage is closed`);
    await page.keyboard.press("Enter");
    await assertStep(page, stage, 1);
    assert.equal(await page.locator(`${row}[data-selected="true"]`).getAttribute("data-risk-row"), id);
    assert.equal(await trigger.getAttribute("aria-pressed"), "true");
    assert.equal((await stage.locator("[data-risk-panel-pack]").innerText()).trim(), packName(id));
    await page.keyboard.press("Escape");
    await assertClosed(stage);
    await assertFocused(trigger, "Escape returns focus to the exact row that opened the explanation");
  }
  const firstRow = buttonInRow(page, initial[0].id);
  const secondRow = buttonInRow(page, initial[1].id);
  await firstRow.click();
  await assertStep(page, stage, 1);
  await assertTimeline(stage);
  await goStep(page, stage, "next", 2);
  await assertAggregate(stage, ["86 points", "24 °C"]);
  await goStep(page, stage, "next", 3);
  const preview = raw => value.evaluate((input, raw) => {
    input.value = raw;
    input.dispatchEvent(new Event("input", { bubbles: true }));
  }, raw);
  await preview("50");
  await secondRow.click();
  await assertStep(page, stage, 1);
  assert.equal((await stage.locator("[data-risk-panel-pack]").innerText()).trim(), packName(initial[1].id));
  assert.deepEqual(ranking(await queue(page)), ranking(initial), "switching packs discards the previous preview");
  await goStep(page, stage, "next", 2);
  await assertAggregate(stage, ["74 points", "29 °C"]);
  await goStep(page, stage, "next", 3);
  assert.equal((await active.innerText()).trim(), "37.2", "the active contribution switches with the selected pack");
  await preview("50");
  await page.keyboard.press("Escape");
  await assertClosed(stage);
  await assertFocused(secondRow, "switching rows while open updates the focus return target");
  await opener(page).click();
  await assertStep(page, stage, 1);
  assert.equal((await stage.locator("[data-risk-panel-pack]").innerText()).trim(), packName(initial[1].id));
  await advanceToScoring(page, stage);
  assert.equal(await value.inputValue(), "74", "closing discards the preview but reopening keeps the selected pack");
  await opener(page).click();
  await assertClosed(stage);
  assert.equal(await opener(page).getAttribute("aria-expanded"), "false", "the primary button also closes its explanation");

  const independent = page.locator(sheetOpen);
  await revealTechnicalNotes(page);
  assert.match(await notes.locator("[data-risk-calc-context]").innerText(), /V-02/,
    "the independent entry uses the selected pack even with the walkthrough closed");
  await exerciseSheet(page, notes, independent);
  await revealTechnicalNotes(page, "keyboard", independent);
  const glossary = notes.locator(".risk-term").first();
  const term = glossary.locator("summary");
  await term.hover();
  assert.equal(await glossary.evaluate(el => el.open), true, "hover explains a key term");
  await page.mouse.move(0, 0);
  assert.equal(await glossary.evaluate(el => el.open), false);
  await term.focus();
  await term.press("Enter");
  await page.keyboard.press("Tab");
  assert.equal(await glossary.evaluate(el => el.open), true, "keyboard activation keeps the definition open after blur");
  await term.press("Escape");
  assert.equal(await glossary.evaluate(el => el.open), false);
  assert.equal(await notes.evaluate(el => el.open), true, "Escape on an open glossary first dismisses the definition");
  await dismissTechnicalNotes(notes, independent, "Escape");
  const viewport = page.viewportSize();
  await page.setViewportSize({ ...viewport, height: 340 });
  await revealTechnicalNotes(page, "click", independent);
  await assertSheetGeometry(notes, false);
  assert.ok(await notes.locator(sheetScroll).evaluate(el => el.scrollHeight > el.clientHeight && el.clientHeight > 0),
    "the sheet's content remains scrollable in a short viewport");
  await dismissTechnicalNotes(notes, independent, "Escape");
  await page.setViewportSize(viewport);
}

async function exerciseNeededScroll(page) {
  await page.setViewportSize({ width: 390, height: 844 });
  await openRisk(page);
  const stage = page.locator("#risk-stage");
  const lastRow = page.locator(row).last().getByRole("button");
  await lastRow.evaluate(el => el.scrollIntoView({ block: "start", behavior: "instant" }));
  const scroll = await lastRow.evaluate(async el => {
    const heading = document.querySelector("#risk-panel-title");
    const header = document.querySelector(".studio-header");
    const from = scrollY;
    const viewportTop = () => Math.max(0, header.getBoundingClientRect().bottom);
    const offScreenAbove = heading.getBoundingClientRect().bottom < viewportTop();
    el.click();
    const samples = [scrollY];
    let lastMove = performance.now();
    const deadline = lastMove + 2500;
    do {
      await new Promise(requestAnimationFrame);
      if (scrollY !== samples.at(-1)) {
        samples.push(scrollY);
        lastMove = performance.now();
      }
    } while (performance.now() < deadline && (samples.length === 1 || performance.now() - lastMove < 150));
    const rect = heading.getBoundingClientRect();
    return { offScreenAbove, from, samples, to: scrollY, visible: rect.top >= viewportTop() - 1 && rect.bottom <= innerHeight };
  });
  await assertStep(page, stage, 1);
  await assertHeroLayout(page, true);
  assert.equal(scroll.offScreenAbove, true, "the narrow-screen stage starts above the row viewport");
  assert.ok(scroll.to < scroll.from, "opening from the queue scrolls up towards the stage");
  assert.equal(scroll.visible, true, "selecting the row brings the active step heading into the unobscured viewport");
  const min = Math.min(scroll.from, scroll.to), max = Math.max(scroll.from, scroll.to);
  assert.ok(scroll.samples.some(y => y > min + 4 && y < max - 4),
    "a needed scroll moves smoothly instead of jumping to the explanation");
}

async function exerciseSmallScreens(page) {
  for (const width of [320, 390]) {
    await page.setViewportSize({ width, height: 844 });
    await openRisk(page);
    await assertNoOverflow(page, `${width}px, queue`);
    if (width === 390) await shot(page, "risk-390-queue");
    const open = opener(page);
    const stage = page.locator("#risk-stage");
    await assertClosed(stage);
    await open.focus();
    await page.keyboard.press("Enter");
    assert.equal(await stage.isVisible(), true, "reduced-motion open shows the stage immediately");
    await assertStep(page, stage, 1);
    await assertHeroLayout(page, true);
    assert.equal(await page.evaluate(() => matchMedia("(prefers-reduced-motion: reduce)").matches), true);
    assert.equal(await stage.evaluate(el => el.closest(".risk-case").getAnimations({ subtree: true })
      .some(animation => animation.pending || animation.playState === "running")), false,
      "opening the explorer respects reduced motion");
    await assertNoOverflow(page, `${width}px, open explorer`);
    if (width === 390) {
      await goStep(page, stage, "next", 2);
      await goStep(page, stage, "next", 3);
      await shot(page, "risk-390-score", stage);
    }
    await page.keyboard.press("Escape");
    assert.equal(await stage.isVisible(), false, "reduced-motion close hides the stage immediately");
    await assertClosed(stage);
    await assertFocused(open, "Escape returns focus to the opener");
    assert.equal(await page.locator(outcomes).count(), 3, "outcomes are already visible by default");
    await revealTable(page);
    await assertNoOverflow(page, `${width}px, results and open table`);
  }
}

function riskBack(page, locale = "en") {
  return page.locator(".risk-breadcrumb").getByRole("link", { name: backLabels[locale], exact: true });
}

async function changeLocale(page, locale) {
  await page.locator("#language summary").click();
  await page.locator(`#language a[hreflang="${locale}"]`).click();
  await page.locator(`html[lang="${locale}"]`).waitFor({ state: "attached" });
}

async function exerciseNavigation(page) {
  for (const locale of ["zh-Hans", "ja", "en"]) {
    await changeLocale(page, locale);
    assert.equal(new URL(page.url()).hash.split("?")[0], "#project/risk-ranking");
    assert.equal(await page.locator("main h1").innerText(), projectTitles[locale]);
    await riskBack(page, locale).waitFor();
    assert.equal(await page.locator(row).count(), 8);
    await assertArt(page, "card");
    await assertNoOverflow(page, `390px, ${locale} translation`);
  }
  await riskBack(page).click();
  await page.locator(".project-grid [data-project-card='feature-store']").click();
  await page.locator('[data-project-hero="feature-store"]').waitFor();
  assert.equal(await page.locator("main h1").innerText(), "Offline feature store");
  assert.equal(await page.locator(row).count(), 0, "another project still opens without mounting the risk case");
}

// Wrap the native API without mocking its lifecycle. ready samples the actual
// Chrome pseudo-elements before they finish between Playwright round trips.
async function probeTransitions(page, missing = false) {
  await page.addInitScript(missing => {
    const native = document.startViewTransition;
    window.transitionProbe = { supported: !missing && typeof native === "function", calls: [] };
    if (missing) {
      Object.defineProperty(document, "startViewTransition", { configurable: true, value: undefined });
      return;
    }
    if (!window.transitionProbe.supported) return;
    const named = () => [...document.querySelectorAll("[style]")]
      .filter(el => el.style.viewTransitionName === "project-cover");
    const describe = el => {
      if (el.matches(".risk-overview-art[data-project-hero='risk-ranking']")) return `detail:${el.dataset.riskArt}`;
      if (el.matches(".hero-scene > .art")) return "feature";
      const card = el.closest("[data-project-card]");
      if (card?.dataset.projectCard === "risk-ranking") return card.closest(".work-rail") ? "rail" : "grid";
      return "other";
    };
    document.startViewTransition = function (update) {
      const old = named();
      const sample = {
        old: old.map(describe), next: [], elements: [...old],
        riskSheetOpen: Boolean(document.querySelector("#risk-technical-notes[open]")),
        riskSheetLocked: document.documentElement.classList.contains("risk-sheet-lock"),
      };
      window.transitionProbe.calls.push(sample);
      const transition = native.call(this, async () => {
        await update();
        const next = named();
        sample.next = next.map(describe);
        sample.elements.push(...next);
      });
      transition.ready.then(() => {
        sample.pseudos = [...new Set(document.getAnimations().map(animation => animation.effect?.pseudoElement))]
          .filter(pseudo => pseudo?.startsWith("::view-transition-"));
      }, error => { sample.skipped = error.name; });
      transition.finished.then(() => { sample.done = true; }, () => { sample.done = true; });
      return transition;
    };
  }, missing);
}

async function assertCleanTransitions(page) {
  await page.waitForFunction(() => window.transitionProbe.calls.every(call => call.done)
    && !document.querySelector('[style*="view-transition-name"]'));
  assert.equal(await page.evaluate(() => window.transitionProbe.calls.some(call =>
    call.elements.some(el => el.style.viewTransitionName))), false, "detached origin art also loses its snapshot name");
}

async function assertTransition(page, start, source, variant) {
  await assertCleanTransitions(page);
  const samples = await page.evaluate(start => window.transitionProbe.calls.slice(start).map(({ elements, ...sample }) => sample), start);
  assert.equal(samples.length, 1, "one native transition per navigation");
  const [sample] = samples;
  assert.equal(sample.skipped, undefined, "Chrome captured the named elements successfully");
  assert.deepEqual(sample.old, source ? [source] : []);
  assert.deepEqual(sample.next, source ? [`detail:${variant}`] : []);
  for (const phase of ["old", "new"]) {
    assert.equal(sample.pseudos.includes(`::view-transition-${phase}(project-cover)`), Boolean(source),
      `${phase} project-cover snapshot ${source ? "animates" : "is not captured"}`);
  }
}

const transitionCount = page => page.evaluate(() => window.transitionProbe.calls.length);

async function exerciseTransitions(page) {
  await probeTransitions(page);
  const visit = hash => page.goto(`${studio}${hash}`);
  await visit("#home?lang=en");
  if (!(await page.evaluate(() => window.transitionProbe.supported))) {
    console.log("Native cover capture checks skipped: this Chrome does not support same-document View Transitions.");
    return;
  }
  for (const [hash, selector, source, variant] of [
    ["#home?lang=en", ".hero-project", "feature", "street"],
    ["#home?lang=en", railRisk, "rail", "card"],
    ["#projects?lang=en", gridRisk, "grid", "card"],
  ]) {
    await visit(hash);
    await page.locator(selector).waitFor();
    await assertCleanTransitions(page);
    const before = await transitionCount(page);
    await page.locator(selector).click();
    await opener(page).waitFor();
    await assertArt(page, variant);
    await assertTransition(page, before, source, variant);
    if (source === "feature") {
      for (const locale of ["ja", "en"]) {
        await changeLocale(page, locale);
        await riskBack(page, locale).waitFor();
        await assertArt(page, "street");
      }
      assert.equal(await transitionCount(page), before + 1, "same-case language changes do not transition covers");
    }
    await riskBack(page).click();
    await page.locator(gridRisk).waitFor();
    await assertTransition(page, before + 1);
  }

  await page.locator("[data-filter='active']").click();
  await page.waitForURL(`${studio}#projects?lang=en&filter=active`);
  const filterHref = new URL(page.url()).hash;
  const beforeHistory = await transitionCount(page);
  await page.locator(gridRisk).click();
  await opener(page).waitFor();
  assert.equal(await riskBack(page).getAttribute("href"), filterHref, "the detail icon returns to the active filter");
  await assertTransition(page, beforeHistory, "grid", "card");
  await page.goBack();
  await page.locator("[data-filter='active'][aria-pressed='true']").waitFor();
  assert.equal(new URL(page.url()).hash, filterHref);
  await assertTransition(page, beforeHistory + 1);
  await page.goForward();
  await opener(page).waitFor();
  await assertArt(page, "card");
  await assertTransition(page, beforeHistory + 2);
  await riskBack(page).click();
  await page.locator("[data-filter='active'][aria-pressed='true']").waitFor();
  await changeLocale(page, "ja");
  assert.equal(new URLSearchParams(new URL(page.url()).hash.split("?")[1]).get("filter"), "active");
  await page.locator(gridRisk).click();
  await riskBack(page, "ja").waitFor();
  await assertArt(page, "card");
  await riskBack(page, "ja").click();
  await page.locator("[data-filter='active'][aria-pressed='true']").waitFor();
  await changeLocale(page, "en");
  await assertCleanTransitions(page);

  // A hash-driven entry from a filter that hides risk cannot borrow hidden art.
  await page.locator("[data-filter='finished']").click();
  await page.locator(gridRisk).waitFor({ state: "hidden" });
  const beforeHidden = await transitionCount(page);
  await page.goto(riskUrl);
  await opener(page).waitFor();
  await assertArt(page, "card");
  await assertTransition(page, beforeHidden);
  await riskBack(page).click();
  await page.locator("[data-filter='finished'][aria-pressed='true']").waitFor();
  await assertTransition(page, beforeHidden + 1);
  await page.locator("[data-filter='active']").click();
  await page.locator(gridRisk).waitFor();

  // Two activations before Chrome can run a transition callback: the latest
  // clicked route wins and there is no stale name on either origin.
  const beforeRapid = await transitionCount(page);
  await page.locator(gridRisk).evaluate(link => {
    link.click();
    document.querySelector(".project-grid [data-project-card='feature-store']").click();
  });
  await page.locator('[data-project-hero="feature-store"]').waitFor();
  assert.equal(await page.locator(".risk-case").count(), 0);
  await assertCleanTransitions(page);
  assert.equal(await transitionCount(page), beforeRapid + 2);
  await page.goBack();
  await opener(page).waitFor();
  await assertArt(page, "card");
  await assertTransition(page, beforeRapid + 2);
}

async function exerciseSheetNavigation(page) {
  const unlocked = () => page.locator("html").evaluate(el => !el.classList.contains("risk-sheet-lock"));
  const projectHash = "#projects?lang=en";
  // Browser Back still works with the rest of the document inert. It must
  // remove the sheet before the native transition can take its old snapshot.
  await page.goto(`${studio}${projectHash}`);
  await page.locator(gridRisk).click();
  await opener(page).waitFor();
  await assertCleanTransitions(page);
  let notes = await revealTechnicalNotes(page);
  let detached = await notes.elementHandle();
  const beforeBack = await transitionCount(page);
  await page.goBack();
  await page.locator(gridRisk).waitFor();
  assert.equal(new URL(page.url()).hash, projectHash);
  assert.equal(await notes.count(), 0);
  assert.equal(await detached.evaluate(el => el.open), false, "Back closes the old dialog before unmounting the route");
  assert.equal(await unlocked(), true, "Back clears the scroll lock");
  if (await page.evaluate(() => window.transitionProbe.supported)) {
    await assertTransition(page, beforeBack);
    assert.deepEqual(await page.evaluate(i => {
      const { riskSheetOpen, riskSheetLocked } = window.transitionProbe.calls[i];
      return [riskSheetOpen, riskSheetLocked];
    }, beforeBack), [false, false], "the top layer and lock are gone when the old route is captured");
  }
  await detached.dispose();

  await page.goForward();
  await opener(page).waitFor();
  await assertCleanTransitions(page);
  notes = await revealTechnicalNotes(page);
  detached = await notes.elementHandle();
  assert.equal(await notes.evaluate(el => {
    el.querySelector("[data-risk-sheet-close]").click();
    // Initiate a hash change while the close animation still owns the top layer.
    const closing = el.open && el.dataset.sheetPhase === "closing";
    location.hash = "#projects?lang=en";
    return closing;
  }), true, "the route change starts during animated close");
  await page.locator(gridRisk).waitFor();
  assert.equal(await unlocked(), true, "a route change racing the close animation cannot leak the scroll lock");
  assert.equal(await detached.evaluate(el => el.open), false);
  await detached.dispose();
  await assertCleanTransitions(page);

  await page.locator(gridRisk).click();
  await opener(page).waitFor();
  await assertCleanTransitions(page);
  notes = await revealTechnicalNotes(page);
  detached = await notes.elementHandle();
  // A hash-driven locale switch, rather than clicking the inert language popover.
  await page.evaluate(() => { location.hash = "#project/risk-ranking?lang=ja"; });
  await riskBack(page, "ja").waitFor();
  assert.equal(await unlocked(), true, "a locale change clears the scroll lock");
  assert.equal(await detached.evaluate(el => el.open), false, "the previous locale's dialog no longer owns the top layer");
  await detached.dispose();
  await assertSheetClosed(notes);
  assert.equal(await page.locator("#risk-calculation-title").count(), 1);
  await revealTechnicalNotes(page);
  await dismissTechnicalNotes(notes, page.locator(sheetOpen));
}

async function exerciseTransitionFallback(page, mode) {
  await probeTransitions(page, mode === "missing API");
  await page.goto(`${studio}#home?lang=en`);
  const fallbackActive = await page.evaluate(mode => ({
    "missing API": typeof document.startViewTransition === "undefined",
    "forced colors": matchMedia("(forced-colors: active)").matches,
    "reduced motion": matchMedia("(prefers-reduced-motion: reduce)").matches,
  })[mode], mode);
  assert.equal(fallbackActive, true, `${mode} is enabled in the browser`);
  await page.locator(".hero-project").click();
  await opener(page).waitFor();
  await assertArt(page, "street");
  await assertCleanTransitions(page);
  assert.equal(await transitionCount(page), 0, `${mode} bypasses native transitions while preserving navigation`);
  await riskBack(page).click();
  await page.locator(gridRisk).click();
  await opener(page).waitFor();
  await assertArt(page, "card");
  await assertCleanTransitions(page);
  assert.equal(await transitionCount(page), 0, `${mode} applies to card links too`);
}

async function exerciseTouch(page) {
  await openRisk(page);
  const notes = await revealTechnicalNotes(page, "tap");
  const term = notes.locator(".risk-term").first();
  const trigger = term.locator("summary");
  await trigger.tap();
  assert.equal(await term.evaluate(el => el.open), true, "tap opens a definition without hover");
  await trigger.tap();
  assert.equal(await term.evaluate(el => el.open), false);
  const assay = notes.locator('[data-risk-assay]');
  await assay.locator('[data-risk-assay-mode="ranks"]').tap();
  await assay.locator('[data-risk-assay-point="A3"]').tap();
  assert.match(await assay.locator('[data-risk-assay-inspect]').innerText(), /A3.*rank 8/);
  await assertNoOverflow(page, 'touch charts');
  await assertSheetGeometry(notes, true);
  await dismissTechnicalNotes(notes, page.locator(sheetOpen), "tap");
  const stage = page.locator("#risk-stage");
  const entry = buttonInRow(page, "1");
  await entry.tap();
  await assertStep(page, stage, 1);
  assert.equal((await stage.locator("[data-risk-panel-pack]").innerText()).trim(), "V-02");
  for (const step of [2, 3, 4]) {
    await stage.locator("[data-risk-next]").tap();
    await assertStep(page, stage, step);
  }
  const details = stage.locator("[data-risk-details]");
  await revealTechnicalNotes(page, "tap", details);
  await dismissTechnicalNotes(notes, details, "tap");
  await stage.locator("[data-risk-close]").tap();
  await assertClosed(stage);
  await assertFocused(entry, "closing the touch walkthrough restores its row trigger");
}

async function main() {
  if (screenshotDir) await mkdir(screenshotDir, { recursive: true });
  const browser = await chromium.launch({ channel: "chrome" });
  const errors = [];
  const listen = page => {
    page.setDefaultTimeout(6000);
    page.on("pageerror", error => errors.push(error.stack ?? error.message));
  };
  try {
    const desktop = await browser.newPage({ viewport: { width: 1440, height: 1000 } });
    listen(desktop);
    await exerciseWorkbench(desktop);
    await exerciseDesktopLayouts(desktop);
    await exerciseNeededScroll(desktop);
    await desktop.close();
    const mobile = await browser.newPage({ viewport: { width: 320, height: 844 }, reducedMotion: "reduce" });
    listen(mobile);
    await exerciseSmallScreens(mobile);
    for (const width of [320, 390]) {
      await mobile.setViewportSize({ width, height: 844 });
      for (const locale of Object.keys(projectTitles)) {
        await mobile.goto(`${studio}#project/risk-ranking?lang=${locale}`);
        await mobile.locator(`html[lang="${locale}"] .risk-scorecard`).waitFor();
        await assertOverview(mobile);
        const stage = mobile.locator("#risk-stage");
        await assertClosed(stage);
        await assertNoOverflow(mobile, `${width}px, ${locale} collapsed`);
        await opener(mobile).click();
        const headings = [];
        for (const step of [1, 2, 3, 4]) {
          headings.push(step === 1 ? await assertStep(mobile, stage, step, locale)
            : await goStep(mobile, stage, "next", step, "click", locale));
          await assertNoOverflow(mobile, `${width}px, ${locale} step ${step}`);
        }
        assert.equal(new Set(headings).size, stepCount, `${locale} has a distinct heading for each step`);
        const details = stage.locator("[data-risk-details]");
        const notes = await revealTechnicalNotes(mobile, "click", details);
        await assertSheetGeometry(notes, true);
        const assay = notes.locator('[data-risk-assay]');
        assert.ok((await assay.locator('h3').innerText()).trim());
        const [coverageTitle, rankAnnouncement] = {
          "zh-Hans": ["复核名额与覆盖率", "充电暴露量，秩次"],
          en: ["Coverage by review slots", "Charge exposure, Ranks"],
          ja: ["調査枠と捕捉率", "充電負荷、順位"],
        }[locale];
        assert.equal(await mobile.locator('#risk-coverage-title').innerText(), coverageTitle);
        await assay.locator('[data-risk-assay-mode="ranks"]').click();
        assert.ok((await assay.locator('[data-risk-assay-live]').textContent()).includes(rankAnnouncement));
        await assertNoOverflow(mobile, `${width}px, ${locale} technical figures`);
        if (width === 320 && locale === 'ja') {
          await shot(mobile, 'risk-320-ja-calculation', notes.locator('#risk-calculation-title'));
          await shot(mobile, 'risk-320-ja-assay', assay.locator('h3'));
        }
        await dismissTechnicalNotes(notes, details, "Escape");
        await stage.locator('[data-risk-close]').click();
        await assertClosed(stage);
      }
    }
    await exerciseNavigation(mobile);
    await mobile.close();
    const touch = await browser.newPage({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });
    listen(touch);
    await exerciseTouch(touch);
    const routes = await browser.newPage({ viewport: { width: 1440, height: 1000 } });
    listen(routes);
    await exerciseTransitions(routes);
    await exerciseSheetNavigation(routes);
    await routes.close();
    for (const [mode, options] of [
      ["missing API", {}],
      ["forced colors", { forcedColors: "active" }],
      ["reduced motion", { reducedMotion: "reduce" }],
    ]) {
      const fallback = await browser.newPage({ viewport: { width: 1440, height: 1000 }, ...options });
      listen(fallback);
      await exerciseTransitionFallback(fallback, mode);
      if (mode === 'forced colors' || mode === 'reduced motion') {
        const notes = await revealTechnicalNotes(fallback);
        const assay = notes.locator('[data-risk-assay]');
        const ranks = assay.locator('[data-risk-assay-mode="ranks"]');
        await ranks.waitFor();
        await ranks.press('Enter');
        assert.equal(await assay.locator('[data-risk-assay-mode="ranks"]').getAttribute('aria-pressed'), 'true');
        if (mode === 'reduced motion') assert.equal(await assay.getAttribute('data-risk-assay-animate'), 'false');
        await assertNoOverflow(fallback, mode);
        await dismissTechnicalNotes(notes, fallback.locator(sheetOpen), "Escape");
      }
      await fallback.close();
    }
    assert.deepEqual(errors, [], "no uncaught browser errors");
    console.log("Risk ranking browser checks passed in Chrome (1440, 851, 850, 390 and 320px; en, zh-Hans and ja).");
  } catch (error) {
    if (errors.length) console.error("Browser errors:\n" + errors.join("\n"));
    throw error;
  } finally {
    await browser.close();
  }
}

main().catch(error => {
  console.error(error);
  process.exitCode = 1;
});
