"use strict";

// Run with Node: node studio-i18n-test.js [--http]
// --http repeats the offline file matrix on a temporary loopback server.
const assert = require("node:assert/strict");
const fs = require("node:fs/promises");
const http = require("node:http");
const path = require("node:path");
const { pathToFileURL } = require("node:url");
const { chromium } = require("../../career-ops/node_modules/playwright");

const LANG = ["zh-Hans", "en", "ja"];
const MENU = [
  ["简体中文", "英语", "日语"], ["Simplified Chinese", "English", "Japanese"], ["簡体字中国語", "英語", "日本語"],
];
const NAME = ["刘冠章", "Wentworth Liu", "劉冠章"];
const OLD = ["spending-less", "look-at-the-queue", "teaching-together"];
const STUDY = [
  "study-data-basics", "study-bayes", "study-ab-testing", "study-forecasting",
  "study-intervals", "study-partial-pooling", "study-lab", "study-python",
  "study-pickup", "study-solar", "study-theatre",
];
const PROJECT = {
  "risk-ranking": "active", "battery-longevity": "active", "feature-store": "active",
  "risk-workbench": "active", "work-order-nlp": "active", "fanqie-ip": "active",
  "qishui-acquisition": "active", "equity-research": "active", "fermi-surface": "finished",
};
const KIND = { lesson: "studyLesson", guide: "studyGuide", scenario: "studyScenario" };
const DOI = ["10.1103/PhysRevB.109.075411", "10.1103/PhysRevMaterials.7.084203", "10.1103/PhysRevB.109.024302", "10.1103/PhysRevB.110.205109"];
const EXTERNAL = new Set([
  "https://www.linkedin.com/in/wentworth-liu-4a4a02413/", "mailto:gzliu0705@gmail.com",
  "https://www.lixiang.com/", "https://www.bytedance.com/?locale=en", "https://www.dwzq.com.cn/",
  "https://github.com/wentmil0705/dHvA_3d_analysis", ...DOI.map(doi => `https://doi.org/${doi}`),
]);
// Independent of what the page happens to load: no CVs, research drafts,
// internal data or alternate prototypes in the active site.
const ASSET = new Set(`studio.html studio-mark.svg
studio.css studio-polish.css studio-review.css studio-notebook.css studio-notes.css
studio-street.css studio-work-motion.css studio-career.css studio-risk.css
studio-risk-assay.css studio-risk-coverage.css studio-case.css studio-study.css studio-phone.css studio-wide.css
studio.js studio-content.js studio-projects.js studio-project-art.js studio-signature.js
studio-career-content.js studio-risk-copy.js studio-risk.js studio-risk-assay.js studio-risk-coverage.js
studio-case.js studio-case-soh.js studio-case-warehouse.js studio-case-workbench.js studio-case-ticket.js
studio-case-fanqie.js studio-case-qishui.js studio-case-equity.js studio-case-dhva.js
studio-study-foundations.js studio-study-inference.js studio-study-practice.js studio-study-notes.js
career-marks/li-auto.ico career-marks/bytedance.png career-marks/soochow.ico`.split(/\s+/));
const SITE = pathToFileURL(path.join(__dirname, "studio.html")).href;
const tidy = s => s.replace(/\s+/g, " ").trim();
const sorted = values => [...values].sort();
const exactSet = (actual, expected, label) => assert.deepEqual(sorted(actual), sorted(expected), label);
const local = (values, lang) => values[LANG.indexOf(lang)];
const text = async loc => tidy(await loc.innerText());
const literal = async loc => tidy(await loc.textContent());
const current = page => new URL(page.url()).hash;
const idsOf = list => list.map(n => n.id);
const go = (page, site, route, lang, params) => page.goto(`${site}#${route}?${new URLSearchParams({ lang, ...params })}`);
function fragment(raw) {
  assert.ok(raw?.startsWith("#"), `Expected a fragment link, got ${raw}`);
  const [route, query = "", ...extra] = raw.slice(1).split("?");
  assert.equal(extra.length, 0, `Malformed fragment: ${raw}`);
  const q = new URLSearchParams(query);
  assert.equal(new Set(q.keys()).size, q.size, `Duplicate parameter in ${raw}`);
  return { route, q, lang: q.get("lang") ?? LANG[0] };
}
function routeIs(raw, route, lang, params = {}) {
  const result = fragment(raw);
  assert.equal(result.route, route, raw);
  assert.equal(result.lang, lang, raw);
  for (const [key, value] of Object.entries(params)) assert.equal(result.q.get(key), value, `${raw}: ${key}`);
  return result.q;
}
const linkIs = async (a, route, lang, params) => routeIs(await a.getAttribute("href"), route, lang, params);

async function readContent(page) {
  // Classic scripts share a lexical scope, even for const declarations that
  // are not window properties. Read active data before UI fallback/escaping.
  return page.evaluate(() => ({
    locales, copy, topics, topicIntros, notes, noteDrafts, projects, featuredProject,
    careerCopy, careerSections, careerPapers, careerProjects, careerExperience,
    careerEducation, careerUniversity, careerSkills, riskCaseCopy,
    caseCopy: studioCaseCopy.map(({ progress, ...record }) => ({ ...record, progress: progress(1, 4) })),
    caseIds: Object.keys(studioCases),
    studies: typeof studyNotes === "undefined" ? [] : studyNotes,
  }));
}

function string(value, label) {
  assert.ok(typeof value === "string" && value.trim().length > 0, `${label}: expected nonblank string`);
  assert.doesNotMatch(value, /�/, `${label}: broken character encoding`);
}
function triplet(values, label) {
  assert.ok(Array.isArray(values) && values.length === LANG.length, `${label}: expected [zh-Hans, en, ja]`);
  LANG.forEach((lang, i) => string(values[i], `${label}.${lang}`));
  // Identical tokens are legitimate (e.g. Python, proper names, 0 and units).
}
function list(value, label) {
  assert.ok(Array.isArray(value) && value.length > 0, `${label}: expected nonempty array`);
  return value;
}
function fields(record, names, label) {
  for (const name of names) triplet(record[name], `${label}.${name}`);
}
function dictionary(record, label) {
  assert.ok(record && typeof record === "object" && !Array.isArray(record), `${label}: expected locale dictionary`);
  for (const [key, value] of Object.entries(record)) triplet(value, `${label}.${key}`);
}
function tags(items, label) {
  list(items, label).forEach((item, i) => (Array.isArray(item) ? triplet : string)(item, `${label}[${i}]`));
}
function ref(value, ids, label) {
  assert.ok(ids.includes(value), `${label}: unapproved reference ${value}`);
}
function parallelCopy(values, label) {
  // Risk and shared case copy are transposed: three trees rather than triplets at the leaves.
  if (typeof values[0] === "string") return triplet(values, label);
  const base = values[0];
  assert.ok(base && typeof base === "object", `${label}: expected structured copy`);
  for (const value of values) {
    assert.ok(value && typeof value === "object", `${label}: missing copy object`);
    assert.equal(Array.isArray(value), Array.isArray(base), label);
    exactSet(Object.keys(value), Object.keys(base), `${label}: consistent shape`);
  }
  for (const key of Object.keys(base)) parallelCopy(values.map(value => value[key]), `${label}.${key}`);
}
function schema(data) {
  assert.deepEqual(data.locales, LANG);
  assert.deepEqual(data.copy.name, NAME);
  for (const key of ["copy", "topics", "topicIntros", "careerSections"]) dictionary(data[key], key);
  exactSet(Object.keys(data.topics), Object.keys(data.topicIntros), "every topic has an introduction");
  exactSet(idsOf(data.notes), OLD, "stable published note IDs");
  const projectIds = Object.keys(PROJECT);
  exactSet(idsOf(data.projects), projectIds, "stable project IDs");
  exactSet(data.caseIds, projectIds.filter(id => id !== "risk-ranking"), "registered project demos");
  ref(data.featuredProject, projectIds, "featured project");
  for (const note of [...data.notes, ...data.noteDrafts]) {
    fields(note, OLD.includes(note.id) ? ["title", "teaser", "text"] : ["title", "text"], note.id);
    ref(note.topic, Object.keys(data.topics), `${note.id}.topic`);
    if (OLD.includes(note.id)) {
      assert.match(note.date, /^\d{4}-\d{2}-\d{2}$/, `${note.id}.date`);
      assert.equal(new Date(`${note.date}T00:00:00Z`).toISOString().slice(0, 10), note.date, `${note.id}.date`);
    }
    if (note.related) ref(note.related, projectIds, `${note.id}.related`);
  }
  for (const project of data.projects) {
    assert.equal(project.stage, PROJECT[project.id], `${project.id}.stage`);
    fields(project, ["title", "desc", "story", "role", "limits"], project.id);
    for (const key of ["method", "featuredDesc"]) if (Object.hasOwn(project, key)) triplet(project[key], `${project.id}.${key}`);
    for (const id of project.related || []) ref(id, projectIds, `${project.id}.related`);
    for (const link of project.links || []) {
      assert.ok(EXTERNAL.has(link.href), `${project.id}: unapproved link ${link.href}`);
      triplet(link.label, `${project.id}.link.label`);
    }
  }
  const { overview, ...careerCopy } = data.careerCopy;
  dictionary(careerCopy, "careerCopy");
  list(overview, "careerCopy.overview").forEach((part, i) => triplet(part, `careerCopy.overview[${i}]`));
  triplet(data.careerUniversity, "careerUniversity");
  for (const [id, entry] of Object.entries(data.careerProjects)) {
    ref(id, projectIds, "careerProjects");
    fields(entry, ["title", "role", "impact"], id);
    list(entry.summary, `${id}.summary`).forEach((part, i) => triplet(part, `${id}.summary[${i}]`));
    tags(entry.methods, `${id}.methods`);
  }
  const careerIds = Object.keys(data.careerProjects);
  for (const entry of data.careerExperience) {
    fields(entry, ["org", "title", "period"], entry.key);
    assert.ok(ASSET.has(`career-marks/${entry.logo}`) && EXTERNAL.has(entry.site), `${entry.key}: unapproved logo or link`);
    for (const id of entry.projects) ref(id, careerIds, `${entry.key}.projects`);
  }
  for (const entry of data.careerEducation) {
    fields(entry, ["degree", "period"], "careerEducation");
    if (entry.project) ref(entry.project, careerIds, "careerEducation.project");
    if (entry.honours) tags(entry.honours, "careerEducation.honours");
  }
  for (const group of data.careerSkills) {
    triplet(group.title, "careerSkills.title");
    tags(group.items, "careerSkills.items");
    if (group.project) ref(group.project, careerIds, "careerSkills.project");
  }
  exactSet(data.careerPapers.map(p => p.doi), DOI, "stable publication DOIs");
  for (const paper of data.careerPapers) {
    triplet(paper.title, `${paper.doi}.title`);
    string(paper.journal, `${paper.doi}.journal`);
    ref(paper.role, ["first", "coFirst", "coAuthor"], `${paper.doi}.role`);
  }
  for (const key of ["riskCaseCopy", "caseCopy"]) {
    assert.equal(data[key].length, LANG.length, key);
    parallelCopy(data[key], key);
  }
}

function studySchema(data) {
  exactSet(idsOf(data.studies), STUDY, "stable study IDs");
  const ids = idsOf([...data.studies, ...data.notes, ...data.noteDrafts, ...data.projects]);
  assert.equal(new Set(ids).size, ids.length, "content IDs are globally unique");
  for (const id of ids) assert.match(id, /^[a-z0-9]+(?:-[a-z0-9]+)*$/, `Noncanonical ID: ${id}`);
  for (const study of data.studies) {
    assert.ok(Object.hasOwn(KIND, study.kind), `${study.id}: unexpected kind ${study.kind}`);
    fields(study, ["title", "summary"], study.id);
    ref(study.topic, Object.keys(data.topics), `${study.id}.topic`);
    assert.match(study.date, /^\d{4}-\d{2}-\d{2}$/);
    assert.equal(new Date(`${study.date}T00:00:00Z`).toISOString().slice(0, 10), study.date);
    assert.equal(study.date, "2026-12-11", `${study.id}: use the original source batch date`);
    assert.equal(new Set(study.title.map(tidy)).size, LANG.length, `${study.id}: title is translated`);
    const blocks = list(study.blocks, `${study.id}.blocks`);
    assert.ok(blocks.some(block => block[0] === "p"), `${study.id}: missing body prose`);
    blocks.forEach((block, i) => {
      const label = `${study.id}.blocks[${i}]`;
      assert.ok(Array.isArray(block), label);
      const [type, payload, third] = block;
      assert.equal(block.length, ["table", "link"].includes(type) ? 3 : 2, `${label}: ${type} arity`);
      switch (type) {
        case "h": case "p": triplet(payload, label); break;
        case "formula": case "code": string(payload, label); break;
        case "list": list(payload, label).forEach((cell, j) => triplet(cell, `${label}[${j}]`)); break;
        case "table":
          list(payload, `${label}.headers`).forEach((cell, j) => triplet(cell, `${label}.headers[${j}]`));
          list(third, `${label}.rows`).forEach((row, j) => {
            assert.ok(Array.isArray(row) && row.length === payload.length, `${label}.row[${j}]: uneven table`);
            row.forEach((cell, k) => triplet(cell, `${label}.row[${j}][${k}]`));
          });
          break;
        case "link": ref(payload, STUDY, label); triplet(third, `${label}.label`); break;
        default: assert.fail(`${label}: unsupported block ${type}`);
      }
    });
  }
}

async function ready(page, lang, selector, heading) {
  const root = page.locator(`html[lang="${lang}"] ${selector}`);
  await root.waitFor();
  if (heading !== undefined) {
    // Hash changes can precede the render, including on same-template navigation.
    const h1 = root.locator("h1");
    const expected = tidy(heading);
    await h1.filter({ hasText: expected }).waitFor();
    assert.equal(await literal(h1), expected, `${lang} ${selector} h1`);
  }
  return root;
}
async function label(loc, expected) {
  const actual = await loc.evaluate(el => {
    const clone = el.cloneNode(true);
    clone.querySelectorAll("[aria-hidden=true]").forEach(hide => hide.remove());
    return clone.textContent;
  });
  assert.equal(tidy(actual), tidy(expected), `${loc}: localized label`);
}
const ROUTES = new Set([
  "home", "projects", "notes", "career", ...Object.keys(PROJECT).map(id => `project/${id}`),
  ...[...OLD, ...STUDY].map(id => `note/${id}`),
]);
const PARAMETERS = {
  lang: v => LANG.includes(v), view: v => v === "topics", filter: v => ["active", "finished"].includes(v),
  month: v => /^\d{4}-\d\d$/.test(v), day: v => /^\d{4}-\d\d-\d\d$/.test(v),
  topic: v => ["method", "thinking", "everyday", "data-foundations", "statistical-inference", "applied-data-science"].includes(v),
  entry: v => [...OLD, ...STUDY].includes(v),
  study: v => STUDY.includes(v), section: v => ["experience", "education", "research", "skills"].includes(v),
};
async function auditPage(page, lang) {
  const { ids, links, unavailable, overflow } = await page.evaluate(() => ({
    ids: [...document.querySelectorAll("[id]")].map(el => el.id),
    links: [...document.querySelectorAll("a[href], area[href]")].map(el => el.getAttribute("href")),
    unavailable: [...document.querySelectorAll(".plain-notice, .motto-language")].map(el => el.innerText),
    overflow: [document.documentElement, document.body, ...document.querySelectorAll(".notes-reader, .study-article, dialog[open]")]
      .filter(el => el.scrollWidth > el.clientWidth + 1)
      .map(el => `${el.id || el.className || el.tagName}: ${el.scrollWidth}/${el.clientWidth}px`),
  }));
  assert.deepEqual(ids.filter((id, i) => ids.indexOf(id) !== i), [], `${current(page)}: no duplicate DOM IDs`);
  assert.deepEqual(unavailable, [], `${current(page)}: no missing-translation notices`);
  assert.deepEqual(overflow, [], `${current(page)}: no horizontal page overflow`);
  for (const href of links) {
    if (href === "#main" || EXTERNAL.has(href)) continue;
    const { route, q, lang: targetLang } = fragment(href);
    assert.ok(ROUTES.has(route), `Unapproved route: ${href}`);
    assert.ok(LANG.includes(targetLang), `Unknown locale in ${href}`);
    for (const [k, v] of q) assert.ok(Object.hasOwn(PARAMETERS, k) && PARAMETERS[k](v), `Unapproved parameter: ${href}`);
  }
  assert.equal(await page.locator("html").getAttribute("lang"), lang);
}
async function languageMenu(page, lang, route, params, next) {
  const menu = page.locator("#language"), summary = menu.locator("summary");
  await summary.click();
  const choices = menu.locator("a[hreflang]");
  assert.deepEqual(await choices.evaluateAll(nodes => nodes.map(n => n.hreflang)), LANG, "stable hreflang codes");
  assert.deepEqual((await choices.allInnerTexts()).map(tidy), MENU[LANG.indexOf(lang)], "option names use the selected language");
  assert.deepEqual(await menu.locator('a[aria-current="true"]').evaluateAll(nodes => nodes.map(n => n.hreflang)), [lang]);
  for (const choice of LANG) {
    const a = menu.locator(`a[hreflang="${choice}"]`);
    await linkIs(a, route, choice, params);
    assert.ok([null, lang].includes(await a.getAttribute("lang")), `${choice}: label should be read in ${lang}`);
  }
  if (next) {
    await menu.locator(`a[hreflang="${next}"]`).click();
    await page.locator(`html[lang="${next}"]`).waitFor();
    routeIs(current(page), route, next, params);
  } else await summary.press("Escape");
}
const nextLang = lang => LANG[(LANG.indexOf(lang) + 1) % LANG.length];

async function checkHome(page, site, lang, data) {
  const copy = key => local(data.copy[key], lang);
  await go(page, site, "home", lang);
  await ready(page, lang, ".hero");
  for (const [selector, key] of Object.entries({
    "#hero-name": "name", ".studio-brand": "name", ".hero-title": "title", ".hero-copy .intro": "intro",
    ".hero-hello": "hello", "#skip": "skip", ".foot-identity strong": "name", ".foot-identity span": "studioLabel",
  })) await label(page.locator(selector), copy(key));
  assert.equal(await page.title(), `${copy("title")} · ${copy("name")}`);
  for (const [selector, route, key] of [[".hero-career", "career", "career"], [".work-all", "projects", "allProjects"],
    [".home-notes-all", "notes", "allNotes"]]) {
    const a = page.locator(selector);
    await label(a, copy(key));
    await linkIs(a, route, lang);
  }
  const work = page.locator(".work-rail a[data-project-card]");
  exactSet(await work.evaluateAll(nodes => nodes.map(n => n.dataset.projectCard)), Object.keys(PROJECT), "home rail uses stable project IDs");
  await linkIs(page.locator(".hero-project"), `project/${data.featuredProject}`, lang);
  const homeNotes = page.locator(".home-note-page");
  exactSet(await homeNotes.locator("a.home-note-link").evaluateAll(nodes => nodes.map(n => n.hash.split("?")[0].slice(6))), OLD, "home notebook keeps the three old notes");
  for (const note of data.notes) {
    const card = homeNotes.filter({ has: page.locator(`a[href^="#note/${note.id}"]`) });
    await label(card.locator("h3"), local(note.title, lang));
    await linkIs(card.locator("a"), `note/${note.id}`, lang);
  }
  const next = page.locator('[data-note-turn="1"]');
  assert.equal(await next.getAttribute("aria-label"), copy("noteNextPage"));
  const active = page.locator(".home-note-page:not([inert]) h3");
  const initial = await literal(active);
  await (await next.getAttribute("aria-disabled") === "true" ? page.locator('[data-note-turn="-1"]') : next).click();
  assert.notEqual(await literal(active), initial, "home notebook turns a page");
  await languageMenu(page, lang, "home", {});
  await auditPage(page, lang);
}

async function checkCareer(page, site, lang, data) {
  await go(page, site, "career", lang, { section: "research" });
  const name = local(NAME, lang);
  const root = await ready(page, lang, ".career-page", name);
  await label(root.locator(".career-role"), local(data.copy.careerRole, lang));
  assert.equal(await page.title(), `${name} · ${local(data.copy.career, lang)}`);
  const index = root.locator(".career-index");
  await label(index.locator("[data-career-section=research]"), local(data.careerSections.research, lang));
  assert.equal(await index.getAttribute("aria-label"), local(data.careerCopy.sectionIndex, lang));
  for (const [key, values] of Object.entries(data.careerSections)) {
    await label(root.locator(`#career-${key}`), local(values, lang));
    const chapter = index.locator(`[data-career-section=${key}]`);
    await label(chapter, local(values, lang));
    await linkIs(chapter, "career", lang, { section: key });
  }
  await index.locator("[data-career-section=research][aria-current=location]").waitFor();
  const navTab = page.locator('.studio-nav [aria-current="page"]');
  await label(navTab, local(data.copy.career, lang));
  const companies = root.locator("[data-career-employer]");
  assert.equal(await companies.count(), data.careerExperience.length);
  for (const [i, employer] of data.careerExperience.entries()) {
    const item = companies.nth(i), summary = item.locator(":scope > summary");
    await label(summary.locator(".career-employer-name"), local(employer.org, lang));
    await label(summary.locator(".career-entry-role"), local(employer.title, lang));
    await label(summary.locator(".career-period"), local(employer.period, lang));
    assert.equal(await item.locator(":scope > .career-projects").isVisible(), false, "every company starts closed");
  }
  const allCards = root.locator("[data-career-case]");
  assert.equal(await allCards.count(), Object.keys(data.careerProjects).length);
  for (const [id, info] of Object.entries(data.careerProjects)) {
    const card = root.locator(`[data-career-case=${id}]`);
    await label(card.locator(".career-case-title"), local(info.title, lang));
    await label(card.locator(".career-case-role"), local(info.role, lang));
    await label(card.locator(".career-case-impact"), local(info.impact, lang));
    assert.equal(await card.locator(".career-case-copy").isVisible(), false, `${id}: project details are collapsed`);
    await linkIs(card.locator(".career-case-copy a"), `project/${id}`, lang);
  }
  await label(root.locator(".career-research-group").first().locator("h3"), local(data.careerCopy.publications, lang));
  const papers = root.locator(".career-paper");
  exactSet(await papers.evaluateAll(nodes => nodes.map(n => n.href)), DOI.map(doi => `https://doi.org/${doi}`), "stable DOI links");
  for (const paper of data.careerPapers) {
    const row = root.locator(`.career-paper[href="https://doi.org/${paper.doi}"]`);
    await label(row.locator("strong"), local(paper.title, lang));
    await label(row.locator(".career-label"), local(data.careerCopy[paper.role], lang));
    await label(row.locator(".career-citation"), paper.journal);
    assert.equal(await row.locator(".career-citation").getAttribute("lang"), "en", "unchanged English journal name is marked as such");
  }
  await languageMenu(page, lang, "career", { section: "research" });
  await auditPage(page, lang);

  const experience = index.locator("[data-career-section=experience]");
  await experience.press("Enter");
  routeIs(current(page), "career", lang, { section: "experience" });
  await index.locator("[data-career-section=experience][aria-current=location]").waitFor();
  assert.equal(await page.evaluate(() => document.activeElement.id), "career-experience");
  const latest = companies.first(), latestToggle = latest.locator(":scope > summary");
  await latestToggle.press("Enter");
  await latest.locator(":scope > .career-projects").waitFor();
  const first = allCards.nth(0), second = allCards.nth(1);
  await first.locator("summary").press("Space");
  await first.locator(".career-case-copy").waitFor();
  await label(first.locator(".career-case-summary"), data.careerProjects["risk-ranking"].summary.map(part => local(part, lang)).join(""));
  await label(first.locator(".career-case-copy a"), `${local(data.careerCopy.caseLink, lang)} · ${local(data.careerProjects["risk-ranking"].title, lang)}`);
  await second.locator("summary").click();
  assert.equal(await second.locator(".career-case-copy").isVisible(), true);
  assert.equal(await first.locator(".career-case-copy").isVisible(), true, "readers can compare expanded projects");
  await first.locator("summary").press("Enter");
  assert.equal(await first.locator(".career-case-copy").isVisible(), false);
  const earlier = companies.nth(1), earlierToggle = earlier.locator(":scope > summary");
  await latestToggle.press("Enter");
  await latest.locator(":scope > .career-projects").waitFor({ state: "hidden" });
  await earlierToggle.press("Space");
  await earlier.locator(":scope > .career-projects").waitFor();
  await earlier.locator("[data-career-case=fanqie-ip] summary").click();
  await earlier.locator(".career-case-copy").first().waitFor();
  await earlierToggle.press("Enter");
  await earlier.locator(":scope > .career-projects").waitFor({ state: "hidden" });
  await latestToggle.press("Enter");
  await second.locator(".career-case-copy").waitFor();
  await page.goBack();
  await index.locator("[data-career-section=research][aria-current=location]").waitFor();
  await label(navTab, local(data.copy.career, lang));
  await auditPage(page, lang);
  await index.locator("[data-career-section=skills]").click();
  routeIs(current(page), "career", lang, { section: "skills" });
  await index.locator("[data-career-section=skills][aria-current=location]").waitFor();
  await label(navTab, local(data.copy.career, lang));
  const translated = nextLang(lang);
  await languageMenu(page, lang, "career", { section: "skills" }, translated);
  const translatedSkills = page.locator(`html[lang="${translated}"] .career-index [data-career-section=skills][aria-current=location]`);
  await label(translatedSkills, local(data.careerSections.skills, translated));
}

async function checkCareerReveal(page, site) {
  await go(page, site, "career", "en");
  await ready(page, "en", ".career-page");
  const employers = page.locator(".career-employer");
  const degrees = page.locator(".career-education .career-entry");
  const fermi = page.locator('[data-career-case="fermi-surface"]');
  assert.equal(await employers.count(), 3);
  assert.equal(await degrees.count(), 2);
  assert.equal(await page.locator(".career-employer[open]").count(), 0);

  async function reveal(cards) {
    const results = await cards.evaluateAll(async nodes => {
      const frame = () => new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve)));
      // Layout offsets are independent of the animated position of the card and its ancestors.
      const tops = nodes.map(node => {
        let top = 0;
        for (let el = node; el; el = el.offsetParent) top += el.offsetTop;
        return top;
      });
      const safe = parseFloat(getComputedStyle(document.documentElement).scrollPaddingTop);
      const view = innerHeight - safe;
      const stops = tops.flatMap(top => [.99, .9, .78, .65, .49].map(fraction => Math.max(0, top - safe - view * fraction)));
      const samples = nodes.map(() => []);
      const sample = () => nodes.map((node, i) => {
        const opacity = Number(getComputedStyle(node).opacity);
        const parent = node.parentElement.closest(".career-entry");
        return {
          alpha: opacity * (parent ? Number(getComputedStyle(parent).opacity) : 1),
          lift: node.getBoundingClientRect().top + scrollY - tops[i],
        };
      });
      let pause;
      for (const top of [...new Set(stops)].sort((a, b) => a - b)) {
        scrollTo({ top, behavior: "instant" });
        await frame();
        const current = sample();
        current.forEach((value, i) => samples[i].push(value));
        if (!pause && current.some(value => value.alpha > .2 && value.alpha < .85)) {
          await new Promise(resolve => setTimeout(resolve, 160));
          pause = [current, sample()];
        }
      }
      scrollTo({ top: 0, behavior: "instant" });
      await frame();
      return { samples, pause, reversed: sample() };
    });
    assert.ok(results.pause, "a card pauses while partially revealed");
    assert.deepEqual(...results.pause, "the effect stops when scrolling stops");
    for (const [i, samples] of results.samples.entries()) {
      const description = `${cards} card ${i + 1}`;
      const [start, end] = [samples[0], samples.at(-1)];
      const intermediate = new Set(samples.map(value => value.alpha.toFixed(2)).filter(alpha => Number(alpha) > start.alpha + .01 && Number(alpha) < .99));
      assert.ok(intermediate.size >= 2, `${description}: scroll reveals intermediate states`);
      assert.ok(start.alpha < .8 && start.lift - end.lift > 16, `${description}: starts visibly faint and lowered`);
      assert.equal(end.alpha, 1, `${description}: finishes fully opaque`);
      assert.ok(Math.abs(end.lift) < 2, `${description}: returns to its layout position`);
      assert.equal(results.reversed[i].alpha, 1, `${description}: stays legible on reverse scroll`);
    }
  }

  await reveal(employers.or(degrees).or(fermi));
  assert.equal(await page.locator(".career-employer[open]").count(), 0, "reveal does not open companies");
  const first = employers.first();
  await first.locator(":scope > summary").click();
  const projects = await first.locator(":scope > .career-projects").elementHandle();
  await page.waitForFunction(list => list.getBoundingClientRect().bottom <= list.parentElement.getBoundingClientRect().bottom, projects, { timeout: 3500 });
  const project = first.locator("[data-career-case]").last();
  await reveal(project);
  await page.emulateMedia({ reducedMotion: "reduce" });
  assert.ok(await employers.or(degrees).or(project).or(fermi).evaluateAll(nodes => nodes.every(node => {
    const { opacity, translate } = getComputedStyle(node);
    return opacity === "1" && translate === "none";
  })), "reduced motion shows static cards");
}

async function checkProjects(page, site, lang, data) {
  await go(page, site, "projects", lang);
  const root = await ready(page, lang, ".projects-page", local(data.copy.projects, lang));
  for (const [i, filter] of ["all", "active", "finished", "all"].entries()) {
    const button = root.locator(`[data-filter="${filter}"]`);
    await label(button, local(data.copy[filter], lang));
    if (i > 0) await button.click();
    routeIs(current(page), "projects", lang, { filter: filter === "all" ? null : filter });
    assert.deepEqual(await root.locator("[data-filter][aria-pressed=true]").evaluateAll(nodes => nodes.map(n => n.dataset.filter)), [filter]);
    const expected = Object.keys(PROJECT).filter(id => filter === "all" || PROJECT[id] === filter);
    exactSet(await root.locator(".project-grid a[data-project-card]:visible").evaluateAll(nodes => nodes.map(n => n.dataset.projectCard)), expected, `${lang} ${filter} project IDs`);
    const count = local(data.copy[expected.length === 1 ? "projectCountOne" : "projectCount"], lang);
    assert.equal(await text(root.locator("[role=status]")), `${expected.length} ${count}`);
  }
  for (const project of data.projects) {
    const a = root.locator(`a[data-project-card="${project.id}"]`);
    await label(a.locator(".card-copy strong"), local(project.title, lang));
    await label(a.locator(".card-copy .desc"), local(project.desc, lang));
    await label(a.locator(".stage"), local(data.copy[project.stage], lang));
    await linkIs(a, `project/${project.id}`, lang);
  }
  await root.locator('[data-filter="finished"]').click();
  const next = nextLang(lang);
  await languageMenu(page, lang, "projects", { filter: "finished" }, next);
  const translated = await ready(page, next, ".projects-page", local(data.copy.projects, next));
  assert.equal(await translated.locator('.project-grid a[data-project-card]:visible').getAttribute("data-project-card"), "fermi-surface");
  await auditPage(page, next);
}

function notesView(mode) { return { view: mode === "topics" ? "topics" : null }; }
function noteGroup(n, mode) { return mode === "topics" ? { view: "topics", topic: n.topic } : { month: n.date.slice(0, 7), view: null }; }
async function openNotePreview(entry) {
  const fold = entry.locator("xpath=ancestor::*[contains(@class, 'notes-chapter-rest')]");
  if (await fold.count() && await fold.getAttribute("inert") !== null) {
    await entry.locator("xpath=ancestor::*[@data-reading-key]").locator(".notes-chapter-toggle").click();
  }
}
async function noteIndex(page, lang, mode, data) {
  const root = await ready(page, lang, ".notes-page", local(data.copy.notes, lang));
  const reader = root.locator(`.notes-reader[data-reading-mode="${mode}"]`);
  await reader.waitFor();
  for (const key of ["notebook", "topics"]) {
    const button = root.locator(`[data-mode="${key}"]`);
    await label(button, local(data.copy[key], lang));
    assert.equal(await button.getAttribute("aria-pressed"), String(key === mode));
  }
  const entries = reader.locator("[data-note-entry][data-reading-day]");
  exactSet(await entries.evaluateAll(nodes => nodes.map(el => el.dataset.noteEntry)), [...OLD, ...STUDY], `${mode}: all articles share the archive`);
  assert.equal(await root.locator(".study-shelf, [data-notes-archive]").count(), 0);
  for (const note of data.notes) {
    const entry = reader.locator(`[data-note-entry="${note.id}"]`);
    const heading = entry.locator("h3 a");
    await label(heading, local(note.title, lang));
    await label(entry.locator(".notes-entry-copy > p"), local(note.text, lang));
    await linkIs(heading, `note/${note.id}`, lang);
    assert.equal(await entry.getAttribute("data-reading-day"), note.date);
    const key = mode === "notebook" ? note.date.slice(0, 7) : note.topic;
    const chapter = reader.locator(`[data-reading-key="${key}"]`);
    assert.equal(await chapter.locator(`[data-note-entry="${note.id}"]`).count(), 1);
    const expected = mode === "notebook"
      ? new Intl.DateTimeFormat(lang, { year: "numeric", month: "long", calendar: "gregory", timeZone: "UTC" })
        .format(new Date(`${key}-01T12:00:00Z`))
      : local(data.topics[key], lang);
    await label(chapter.locator("h2"), expected);
  }
  return reader;
}
async function checkOldNotes(page, site, lang, data) {
  await go(page, site, "notes", lang);
  for (const mode of ["notebook", "topics"]) {
    if (mode === "topics") await page.locator('[data-mode="topics"]').click();
    routeIs(current(page), "notes", lang, notesView(mode));
    const reader = await noteIndex(page, lang, mode, data);
    await auditPage(page, lang);
    // Open every old note from each actual archive view, and return to the same view.
    for (const note of data.notes) {
      const entry = reader.locator(`[data-note-entry="${note.id}"]`);
      await openNotePreview(entry);
      await entry.locator("h3 a").click();
      routeIs(current(page), `note/${note.id}`, lang);
      const article = await ready(page, lang, ".note-detail:not(.study-article)", local(note.title, lang));
      await label(article.locator(".prose p"), local(note.text, lang));
      assert.equal(await article.locator("time").getAttribute("datetime"), note.date);
      const back = article.locator('a[href^="#notes"]');
      await label(back, local(data.copy.backNotes, lang));
      await linkIs(back, "notes", lang, notesView(mode));
      await auditPage(page, lang);
      await back.click();
      await reader.waitFor();
    }
  }
  // Direct legacy deep links must work independently of the archive's state.
  for (const note of data.notes) {
    await go(page, site, `note/${note.id}`, lang);
    await ready(page, lang, ".note-detail:not(.study-article)", local(note.title, lang));
  }
}

async function checkArchiveGroups(reader, lang, mode, data) {
  const chapters = reader.locator("[data-reading-key]");
  const groups = Map.groupBy([...data.notes, ...data.studies].sort((a, b) => b.date.localeCompare(a.date)), n => mode === "topics" ? n.topic : n.date.slice(0, 7));
  exactSet(await chapters.evaluateAll(nodes => nodes.map(el => el.dataset.readingKey)), [...groups.keys()], mode + ": archive groups");
  for (const [key, group] of groups) {
    const chapter = chapters.and(reader.locator('[data-reading-key="' + key + '"]'));
    const previews = chapter.locator("[data-note-entry]");
    assert.deepEqual(await previews.evaluateAll(nodes => nodes.map(el => el.dataset.noteEntry)), idsOf(group), key + ": group order");
    assert.equal(await previews.filter({ visible: true }).count(), Math.min(3, group.length), key + ": initially visible previews");
    const fold = chapter.locator(".notes-chapter-rest");
    const toggle = chapter.locator("header > .notes-chapter-toggle");
    const canFold = Number(group.length > 3);
    assert.equal(await fold.count(), canFold, key + ": only long groups fold");
    assert.equal(await toggle.count(), canFold, key + ": the control is in the card header");
    if (canFold) {
      assert.equal(await toggle.getAttribute("aria-controls"), await fold.getAttribute("id"));
      assert.equal(await toggle.getAttribute("aria-expanded"), "false");
      assert.notEqual(await fold.getAttribute("inert"), null);
      assert.equal(await toggle.textContent(), "", key + ": the toggle is icon-only");
      assert.equal(await toggle.getAttribute("aria-label"), local(data.copy.notesChapterToggle, lang));
      await toggle.press("Enter");
      assert.equal(await toggle.getAttribute("aria-expanded"), "true");
      assert.equal(await fold.getAttribute("inert"), null);
      assert.equal(await previews.filter({ visible: true }).count(), group.length, key + ": keyboard expands the group");
      await toggle.press("Space");
      assert.equal(await toggle.getAttribute("aria-expanded"), "false");
      assert.equal(await previews.filter({ visible: true }).count(), 3, key + ": keyboard collapses the group");
    }
  }
  for (const n of data.studies) {
    const entry = reader.locator('[data-note-entry="' + n.id + '"]');
    assert.equal(await entry.getAttribute("data-study-kind"), n.kind);
    assert.equal(await entry.getAttribute("data-reading-day"), n.date);
    if (mode === "notebook") assert.equal(await entry.locator("time").getAttribute("datetime"), n.date);
    await label(entry.locator("h3 a"), local(n.title, lang));
    await label(entry.locator(".notes-entry-kind"), local(data.copy[KIND[n.kind]], lang));
    await label(entry.locator(".notes-entry-copy > p"), local(n.summary, lang));
    await linkIs(entry.locator("h3 a"), "note/" + n.id, lang, noteGroup(n, mode));
  }
}

async function checkStudyBlocks(article, n, lang, mode, data) {
  const blocks = article.locator(".study-body > *");
  const rendered = await blocks.evaluateAll(nodes => nodes.map(node => {
    const lines = els => [...els].map(el => el.textContent);
    const a = node.querySelector("a[href]");
    if (a) {
      const clone = a.cloneNode(true);
      clone.querySelectorAll("[aria-hidden=true]").forEach(el => el.remove());
      return ["link", a.getAttribute("href"), clone.textContent];
    }
    if (node.tagName === "PRE") return ["pre", node.querySelector("code")?.textContent];
    if (node.tagName === "UL") return ["list", lines(node.children)];
    if (node.querySelector("table")) return ["table", lines(node.querySelectorAll("thead th")),
      [...node.querySelectorAll("tbody tr")].map(row => lines(row.cells))];
    return [node.tagName === "H2" ? "h" : node.tagName.toLowerCase(), node.textContent];
  }));
  assert.equal(rendered.length, n.blocks.length, `${n.id}: no dropped or extra blocks`);
  const localized = values => tidy(local(values, lang));
  for (const [i, [type, value, tail]] of n.blocks.entries()) {
    const [actualType, actual, extra] = rendered[i];
    const context = `${n.id} block ${i + 1} (${lang})`;
    assert.equal(actualType, ["code", "formula"].includes(type) ? "pre" : type, context);
    switch (type) {
      case "link":
        routeIs(actual, `note/${value}`, lang, noteGroup(data.studies.find(note => note.id === value), mode));
        assert.equal(tidy(extra), localized(tail), context);
        break;
      case "list": assert.deepEqual(actual.map(tidy), value.map(localized), context); break;
      case "table":
        assert.deepEqual(actual.map(tidy), value.map(localized), context);
        assert.deepEqual(extra.map(row => row.map(tidy)), tail.map(row => row.map(localized)), context);
        break;
      case "code": case "formula": assert.equal(actual, value.replace(/\r\n/g, "\n"), context); break;
      default: assert.equal(tidy(actual), localized(value), context);
    }
  }
}

async function checkStudies(page, site, lang, data) {
  await go(page, site, "notes", lang);
  for (const mode of ["notebook", "topics"]) {
    if (mode === "topics") await page.locator('[data-mode="topics"]').click();
    const reader = await noteIndex(page, lang, mode, data);
    await checkArchiveGroups(reader, lang, mode, data);
    await auditPage(page, lang);
    for (const n of data.studies) {
      const preview = reader.locator('[data-note-entry="' + n.id + '"]');
      const card = preview.locator("h3 a"), path = "note/" + n.id;
      const group = noteGroup(n, mode), returnParams = { ...group, entry: n.id };
      await openNotePreview(preview);
      await card.click();
      routeIs(current(page), path, lang, group);
      const article = await ready(page, lang, ".study-article", local(n.title, lang));
      assert.equal(await article.getAttribute("data-study-kind"), n.kind);
      await label(article.locator(".page-head > p:not(.micro)"), local(n.summary, lang));
      await label(article.locator(".page-head .micro"), local(data.copy[KIND[n.kind]], lang));
      await checkStudyBlocks(article, n, lang, mode, data);
      const back = article.locator('a[href^="#notes"]');
      await label(back, local(data.copy.backNotes, lang));
      await linkIs(back, "notes", lang, returnParams);
      await auditPage(page, lang);
      await back.click();
      await card.waitFor();
      routeIs(current(page), "notes", lang, returnParams);
      assert.equal(await card.evaluate(el => document.activeElement === el), true, n.id + ": return unfolds and focuses its link");
    }
  }
  // Legacy shelf bookmarks still reach the right topic even with older archive parameters.
  await go(page, site, "notes", lang, { view: "topics", topic: "method", entry: OLD[1], study: "study-partial-pooling" });
  const restored = page.locator('[data-reading-key="statistical-inference"] [data-note-entry="study-partial-pooling"] h3 a');
  await restored.waitFor();
  assert.equal(await restored.evaluate(el => el === document.activeElement), true);
  const first = data.studies.find(n => n.id === "study-data-basics");
  const archive = noteGroup(first, "topics");
  await go(page, site, "note/study-data-basics", lang, archive);
  await ready(page, lang, ".study-article", local(first.title, lang));
  await page.reload();
  await ready(page, lang, ".study-article", local(first.title, lang));
  const next = nextLang(lang);
  await languageMenu(page, lang, "note/study-data-basics", archive, next);
  const article = await ready(page, next, ".study-article", local(first.title, next));
  await article.locator('.study-body a[href^="#note/study-bayes"]').click();
  const bayes = data.studies.find(n => n.id === "study-bayes");
  const bayesGroup = noteGroup(bayes, "topics");
  const related = await ready(page, next, ".study-article", local(bayes.title, next));
  routeIs(current(page), "note/study-bayes", next, bayesGroup);
  const back = related.locator('a[href^="#notes"]');
  const returnParams = { ...bayesGroup, entry: bayes.id };
  await linkIs(back, "notes", next, returnParams);
  await back.click();
  await noteIndex(page, next, "topics", data);
  routeIs(current(page), "notes", next, returnParams);
}

// One representative state change per case; the dedicated case suites check
// the full calculations. Keep locale assertions separate from invariant data.
const DEMO = {
  "battery-longevity": { step: 4, control: "[data-soh-reduction]", value: "50", apply: "[data-soh-apply]", result: '[data-case-result="soh-crossings"]' },
  "feature-store": { step: 2, control: '[data-fs-control="anchor"]', value: "event", result: '[data-fs-view="raw"] [data-case-result]' },
  "risk-workbench": { step: 2, control: '[data-wb-control="cohort"]', value: "A", result: '[data-wb-view="rank"] [data-case-result]' },
  "work-order-nlp": { step: 3, control: '[data-ticket-cutoff="65"]', result: '[data-case-result="ticket-route-review"]' },
  "fanqie-ip": { step: 3, control: "[data-fanqie-weight]", value: "1", result: '[data-fanqie-part="qc"]' },
  "qishui-acquisition": { step: 3, control: "[data-qishui-period]", value: "0", result: '[data-qishui-part="verticals"]' },
  "equity-research": { step: 4, control: "[data-equity-scenario]", value: "strong", result: '[data-case-result="equity-profit"]' },
  "fermi-surface": { step: 2, control: "[data-dhva-plane]", value: "1.3", result: '[data-case-result="dhva-contours"]' },
};
async function caseControl(root, config) {
  const input = root.locator(config.control), output = root.locator(config.result);
  await input.waitFor();
  const accessibleName = await input.evaluate(el => el.labels?.[0]?.textContent ?? el.getAttribute("aria-label") ?? el.textContent);
  string(tidy(accessibleName), config.control);
  const before = await literal(output);
  if (config.value === undefined) await input.click();
  else if (await input.evaluate(el => el.tagName === "SELECT")) await input.selectOption(config.value);
  else await input.fill(config.value);
  if (config.apply) await root.locator(config.apply).click();
  assert.notEqual(await literal(output), before, `${config.control} updates ${config.result}`);
  return tidy(accessibleName);
}
async function checkCaseDemo(root, c, id, lang) {
  const record = await root.page().evaluate(id => {
    const { lede, impact, steps, notes } = studioCaseRecord(id);
    return { lede, impact, steps: steps.map(({ title, text }) => ({ title, text })), notes: notes.map(n => n.title) };
  }, id);
  const q = hook => root.locator(`[data-case-${hook}]`);
  const sample = [record.lede, record.impact.title, record.impact.text];
  await label(root.locator(".case-intro > p"), record.lede);
  await label(root.locator(".case-impact h2"), record.impact.title);
  await label(q("open"), c.open);
  await q("open").click();
  assert.equal(await q("open").getAttribute("aria-expanded"), "true");
  for (const [i, step] of record.steps.entries()) {
    if (i > 0) await q("next").click();
    const pane = root.locator(`[data-case-step="${i + 1}"]:visible`);
    await pane.waitFor();
    await label(q("heading"), step.title);
    await label(pane.locator(":scope > p").first(), step.text);
    sample.push(step.title, step.text);
    if (i + 1 === DEMO[id].step) await caseControl(root, DEMO[id]);
    if (i < record.steps.length - 1) await label(q("next"), c.next);
  }
  await label(q("details"), c.notes);
  await q("details").click();
  const dialog = root.locator("dialog[data-case-sheet]");
  await dialog.waitFor();
  await label(q("sheet-heading"), c.notes);
  assert.deepEqual((await dialog.locator("h3").allTextContents()).map(tidy), record.notes.map(tidy));
  sample.push(...record.notes);
  await auditPage(root.page(), lang);
  await root.page().keyboard.press("Escape");
  await dialog.waitFor({ state: "hidden" });
  await q("close").click();
  assert.equal(await q("open").getAttribute("aria-expanded"), "false");
  return sample;
}
async function checkRisk(root, c, lang) {
  const q = hook => root.locator(`[data-risk-${hook}]`);
  await label(q("open"), c.why);
  await q("open").click();
  const sample = [c.why];
  for (const [i, step] of c.flow.entries()) {
    if (i > 0) await q("next").click();
    await root.locator(`[data-risk-step="${i + 1}"]:visible`).waitFor();
    await label(root.locator("#risk-panel-title"), step.title);
    sample.push(step.title);
  }
  await label(q("details"), c.detailsAction);
  await q("details").click();
  const dialog = root.locator("dialog.risk-technical-notes");
  await dialog.waitFor();
  await label(dialog.locator("h2"), c.notesTitle);
  const ranks = dialog.locator('[data-risk-assay-mode="ranks"]');
  await ranks.click();
  assert.equal(await ranks.getAttribute("aria-pressed"), "true");
  sample.push(await literal(ranks));
  await auditPage(root.page(), lang);
  await root.page().keyboard.press("Escape");
  await dialog.waitFor({ state: "hidden" });
  const summary = q("eval-summary");
  const initial = await literal(summary);
  await q("eval-slots").press("End");
  assert.notEqual(await literal(summary), initial, "coverage summary reacts to review capacity");
  sample.push(await literal(summary));
  return sample;
}
async function checkDemo(page, site, lang, data, project, previous) {
  await go(page, site, `project/${project.id}`, lang);
  const isRisk = project.id === "risk-ranking";
  const root = await ready(page, lang, isRisk ? ".risk-case" : `[data-studio-case="${project.id}"]`, local(project.title, lang));
  await auditPage(page, lang);
  const sample = isRisk
    ? await checkRisk(root, local(data.riskCaseCopy, lang), lang)
    : await checkCaseDemo(root, local(data.caseCopy, lang), project.id, lang);
  for (const copy of sample) string(copy, `${project.id} ${lang} demo copy`);
  for (const [other, older] of previous) {
    assert.equal(sample.length, older.length, `${project.id}: same coverage in ${lang} and ${other}`);
    for (const [i, value] of sample.entries()) {
      assert.notEqual(value, older[i], `${project.id} demo copy #${i + 1}: ${lang} should not reuse ${other}`);
    }
  }
  previous.set(lang, sample);
}

function localAsset(raw, site) {
  const url = new URL(raw, site), dir = new URL(".", site);
  if (url.protocol !== dir.protocol || url.host !== dir.host || !url.pathname.startsWith(dir.pathname)) return null;
  const name = decodeURIComponent(url.pathname.slice(dir.pathname.length));
  return ASSET.has(name) ? name : null;
}
async function checkTransport(browser, site, widths) {
  const context = await browser.newContext({ reducedMotion: "reduce", offline: site.startsWith("file:"), serviceWorkers: "block" });
  const failures = [], runtime = [];
  let auditing = true;
  // Check file: too: Chromium versions differ in which file requests they allow routing.
  context.on("request", req => {
    if (!localAsset(req.url(), site)) runtime.push(`Unexpected request: ${req.url()}`);
  });
  context.on("requestfailed", req => { if (auditing) runtime.push(`Failed request: ${req.url()} (${req.failure()?.errorText})`); });
  context.on("response", res => { if (res.status() >= 400) runtime.push(`${res.status()} ${res.url()}`); });
  await context.route("**/*", route => localAsset(route.request().url(), site) ? route.continue() : route.abort());
  const page = await context.newPage();
  page.setDefaultTimeout(3500);
  page.on("pageerror", error => runtime.push(`${page.url()}: ${error.message}`));
  const check = async (name, exercise) => {
    try { await exercise(); }
    catch (cause) {
      const failure = new Error(`${new URL(site).protocol} ${name}: ${cause.message}`, { cause });
      failures.push(failure);
      console.error(failure.message);
    }
  };
  try {
    await page.goto(site);
    const resources = await page.locator("script[src], link[href], img[src]").evaluateAll(nodes => nodes.map(el => el.src || el.href));
    for (const resource of resources) assert.ok(localAsset(resource, site), `Unapproved bootstrap resource: ${resource}`);
    const data = await readContent(page);
    await check("existing content schema", () => schema(data));
    await check("study content schema", () => studySchema(data));
    for (const width of widths) {
      await page.setViewportSize({ width, height: width < 500 ? 844 : 1000 });
      const copies = Object.fromEntries(Object.keys(PROJECT).map(id => [id, new Map()]));
      for (const lang of LANG) {
        for (const [section, exercise] of [["Home", checkHome], ["Career", checkCareer], ["Projects", checkProjects], ["old notes", checkOldNotes], ["combined archive and study articles", checkStudies]]) {
          await check(`${width}px ${lang} ${section}`, () => exercise(page, site, lang, data));
        }
        for (const project of data.projects) await check(`${width}px ${lang} ${project.id}`, () => checkDemo(page, site, lang, data, project, copies[project.id]));
      }
    }
    await check("browser errors and resource paths", () => assert.deepEqual([...new Set(runtime)], []));
  } finally {
    auditing = false;
    await context.close();
  }
  return failures;
}

async function withHttp(run) {
  const mime = { ".html": "text/html", ".js": "text/javascript", ".css": "text/css", ".svg": "image/svg+xml", ".png": "image/png", ".ico": "image/x-icon" };
  const server = http.createServer(async (req, res) => {
    const name = new URL(req.url, "http://127.0.0.1").pathname.slice(1);
    if (!ASSET.has(name)) { res.writeHead(404).end(); return; }
    try {
      const bytes = await fs.readFile(path.join(__dirname, name));
      res.writeHead(200, { "Content-Type": mime[path.extname(name)] }).end(bytes);
    } catch (error) {
      res.writeHead(error.code === "ENOENT" ? 404 : 500).end();
    }
  });
  await new Promise((resolve, reject) => server.once("error", reject).listen(0, "127.0.0.1", resolve));
  try { return await run(`http://127.0.0.1:${server.address().port}/studio.html`); }
  finally { await new Promise((resolve, reject) => server.close(error => error ? reject(error) : resolve())); }
}

async function main() {
  const args = process.argv.slice(2);
  assert.ok(args.every(arg => arg === "--http"), "Usage: node studio-i18n-test.js [--http]");
  const browser = await chromium.launch({ channel: "chrome" });
  try {
    for (const viewport of [{ width: 1440, height: 900 }, { width: 390, height: 844 }]) {
      const page = await browser.newPage({ viewport, offline: true, reducedMotion: "no-preference" });
      try { await checkCareerReveal(page, SITE); }
      finally { await page.close(); }
    }
    console.log("Career scroll reveal passed at 1440 / 390px.");
    const failures = await checkTransport(browser, SITE, [1440, 390, 320]);
    if (args.includes("--http")) failures.push(...await withHttp(site => checkTransport(browser, site, [1440, 390, 320])));
    if (failures.length) {
      for (const error of failures) console.error(error);
      throw new Error(`${failures.length} Studio localization check(s) failed`);
    }
    console.log(`Studio localization passed for ${LANG.join(" / ")}, 1440 / 390 / 320px, file:${args.includes("--http") ? " and loopback HTTP" : ""}.`);
  } finally {
    await browser.close();
  }
}

main().catch(error => {
  console.error(error);
  process.exitCode = 1;
});
