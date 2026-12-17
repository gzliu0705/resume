"use strict";

// Browser assertions over the fictional fixtures. Called by studio-case-test.js.
const assert = require("node:assert/strict");

async function checkCalculations(page, ids, visitCase) {
  for (const id of ids) {
    const root = await visitCase(page, id);
    const q = selector => root.locator(selector);
    const result = key => q(`[data-case-result="${key}"]`);
    const value = async (locator, expected) => assert.equal((await locator.textContent()).trim(), expected, id);
    const matches = async (locator, expected) => assert.match(await locator.textContent(), expected, id);
    const attr = async (locator, key, expected) => assert.equal(await locator.getAttribute(key), expected, id);
    const forward = async (count = 1) => {
      for (let i = 0; i < count; i++) await q("[data-case-next]").click();
    };
    const select = (selector, option) => q(selector).selectOption(option);
    const sheet = async () => q("[data-case-details]").click();
    const reset = async () => {
      await q("[data-case-close]").click();
      await q("[data-case-open]").click();
      assert.ok(await q('[data-case-step="1"]').isVisible(), `${id}: reopen at Step 1`);
    };
    await q("[data-case-open]").click();
    switch (id) {
      case "battery-longevity":
        await forward(2);
        await q('[data-soh-view="1"]').click();
        assert.ok(await q('[data-soh-chart="1"]').isVisible());
        await forward();
        await value(result("soh-crossings"), "1 / 4");
        await q("[data-soh-reduction]").fill("50");
        await value(result("soh-crossings"), "1 / 4");
        await q("[data-soh-apply]").click();
        await value(result("soh-crossings"), "0 / 4");
        await reset();
        await forward(3);
        await value(result("soh-crossings"), "0 / 4");
        await sheet();
        await value(result("soh-notes-crossings"), "0 / 4");
        break;
      case "feature-store": {
        const raw = q('[data-fs-view="raw"] [data-case-result]');
        const preview = q('[data-fs-view="preview"]');
        await matches(preview, /2034-08-08.*14\.5 index units/s);
        await value(raw, "14.5 index units");
        await forward();
        await select('[data-fs-control="anchor"]', "event");
        await value(raw, "10.5 index units");
        await q("[data-case-prev]").click();
        await select('[data-fs-control="definition"]', "cumulative");
        await value(raw, "32 index units summed");
        await matches(preview, /2034-08-06.*32 index units summed/s);
        await forward(3);
        await sheet();
        await matches(q('[data-fs-view="arithmetic"]'), /6 \+ 10 \+ 16 = 32/);
        break;
      }
      case "risk-workbench": {
        const score = q('[data-wb-view="release"] [data-case-result]');
        const rank = q('[data-wb-view="rank"] [data-case-result]');
        await value(score, "60 pts");
        await forward();
        await value(rank, "4 / 7");
        await select('[data-wb-control="cohort"]', "A");
        await value(rank, "2 / 4");
        await value(score, "60 pts");
        await forward(2);
        await select('[data-wb-control="mode"]', "all");
        await value(q('[data-wb-view="similarity"] [data-case-result]'), "0.982");
        await sheet();
        await matches(q('[data-wb-view="rankMath"]'), /1 \+ 1 = 2/);
        await matches(q('[data-wb-view="cosineMath"]'), /0\.982/);
        break;
      }
      case "work-order-nlp":
        await forward(2);
        await q('[data-ticket-example="1"]').click();
        assert.ok(await q('[data-case-step="1"]').isVisible());
        await forward(2);
        await value(result("ticket-score"), "0.693");
        await value(result("ticket-route"), "Send to human review");
        await q('[data-ticket-cutoff="65"]').click();
        await value(result("ticket-route"), "Auto-label");
        await value(result("ticket-route-wrong"), "1 / 6");
        await forward();
        await q('[data-ticket-feedback="2"]').click();
        await matches(result("ticket-feedback"), /flicker/i);
        await reset();
        await forward(3);
        await matches(result("ticket-feedback"), /flicker/i);
        await sheet();
        await matches(q('[data-ticket-audit]'), /Flicker/i);
        break;
      case "fanqie-ip":
        await select('[data-fanqie-book]', "1");
        assert.ok(await q('[data-case-step="1"]').isVisible());
        await forward(2);
        await matches(q('[data-fanqie-part="qc"]'), /370/);
        await select('[data-fanqie-weight]', "1");
        await forward();
        await matches(q('[data-fanqie-inspect]'), /78\.05.*65\.9/s);
        await sheet();
        await value(q('[data-fanqie-part="math"] [data-case-result]'), "65.9");
        break;
      case "qishui-acquisition":
        await select('[data-qishui-campaign]', "1");
        await forward(2);
        await select('[data-qishui-period]', "0");
        await forward();
        assert.deepEqual(await q('[data-qishui-part="bridge"] [data-case-result]').allTextContents(), ["5.0%", "4.2%", "2.8%"]);
        await sheet();
        await value(q('[data-qishui-part="audit"] [data-case-result]'), "4.2%");
        break;
      case "equity-research":
        await forward(3);
        await attr(result("equity-profit"), "data-value", "22.8000");
        await select('[data-equity-scenario]', "strong");
        await attr(result("equity-profit"), "data-value", "26.3292");
        await reset();
        await select('[data-equity-company]', "b");
        await forward(3);
        await attr(result("equity-profit"), "data-value", "28.4955");
        await sheet();
        await matches(q('[data-equity-view="audit"]'), /28\.5/);
        break;
      case "fermi-surface":
        await forward();
        await q('[data-dhva-plane]').fill("1.3");
        await attr(result("dhva-contours"), "data-value", "0");
        await forward();
        await select('[data-dhva-orbit]', "gap");
        await forward();
        await attr(result("dhva-assignment"), "data-value", "unassigned");
        await sheet();
        await matches(q('[data-dhva-view="audit"]'), /Unassigned/);
        break;
    }
    await page.keyboard.press("Escape");
  }
}

module.exports = { checkCalculations };
