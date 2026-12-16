"use strict";
(() => {
  if (typeof notes === "undefined" || typeof topics === "undefined" || !notes.length) return;

  const views = [
    { id: "month-notebook", title: "月度手账", hint: "先看文章", family: "date", question: "翻到有记录的月份，当月文章直接摊开。" },
    { id: "activity-ribbon", title: "活动条带", hint: "看写作节奏", family: "date", question: "按日序扫过整月，选一个有记录的日期，再读当天的篇目。" },
    { id: "year-archive", title: "年月档案", hint: "快速跳转", family: "date", question: "先扫年份与篇数，再展开想读的月份。" },
    { id: "topic-shelves", title: "主题书架", hint: "随手翻读", family: "clue", question: "每个主题先露出一则近作；感兴趣，再翻同一架的其他随记。" },
    { id: "phrase-index", title: "词语索引", hint: "记得几个字", family: "clue", question: "从记得的片段找原文，也可以从下方的词条开始。" },
    { id: "topic-atlas", title: "主题地图", hint: "看主题归属", family: "clue", question: "从总索引走进主题分支；点一个主题聚焦，再点一次恢复全图。" }
  ];
  const families = { date: "按日期", clue: "按线索" };
  const all = [...notes].sort((a, b) => b.date.localeCompare(a.date));
  const months = [...new Set(all.map(note => note.date.slice(0, 7)))];
  const years = [...new Set(months.map(month => month.slice(0, 4)))];
  const keys = Object.keys(topics);
  const byMonth = month => all.filter(note => note.date.startsWith(month));
  const byTopic = key => all.filter(note => note.topic === key);
  const pad = number => String(number).padStart(2, "0");
  const html = value => String(value).replace(/[&<>"']/g, char => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[char]);
  const formatter = new Intl.DateTimeFormat("zh-CN", { year: "numeric", month: "long", day: "numeric", timeZone: "UTC" });
  const dateText = day => formatter.format(new Date(`${day}T12:00:00Z`));
  const shortDate = day => `${+day.slice(5, 7)}月${+day.slice(8)}日`;
  const monthText = month => `${month.slice(0, 4)} 年 ${+month.slice(5)} 月`;
  const initialMonth = months.reduce((best, month) => byMonth(month).length > byMonth(best).length ? month : best, months[0]);
  const state = { active: views[0], last: { date: views[0], clue: views[3] }, month: initialMonth, day: "", query: "", branch: "" };
  const $ = selector => document.querySelector(selector);
  const panel = $("#experiment");
  const status = $("#lab-status");
  const route = id => views.find(view => view.id === id);
  const number = view => pad(views.indexOf(view) + 1);
  const href = note => `studio-sample.html#note/${encodeURIComponent(note.id)}`;
  const title = note => html(note.title[0]);
  const topic = key => html(topics[key][0]);
  const shapes = ["ring", "diamond", "sun"];
  const symbol = key => `<span class="symbol ${shapes[keys.indexOf(key) % shapes.length]}" aria-hidden="true"></span>`;
  const arrow = (text = "↗") => `<span aria-hidden="true">${text}</span>`;
  const count = n => `${n} 则随记`;
  const heading = (text, total) => `<header class="result-head"><h3>${text}</h3><span class="tag">${count(total)}</span></header>`;
  const listing = (items, { preview = true, timeline = false } = {}) => `<ul class="note-list${timeline ? " timeline" : ""}">${items.map(note => `
    <li class="note-row">
      ${timeline ? `<time datetime="${html(note.date)}">${shortDate(note.date)}</time>` : ""}
      <div class="note-body"><a class="note-title" href="${href(note)}">${title(note)} ${arrow()}</a>
      ${preview ? `<p>${html(note.text[0])}</p>` : ""}
      <div class="meta">${symbol(note.topic)} ${topic(note.topic)}${timeline ? "" : ` <span aria-hidden="true">·</span> <time datetime="${html(note.date)}">${shortDate(note.date)}</time>`}</div></div>
    </li>`).join("")}</ul>`;

  function notebook() {
    // An empty ribbon month stays selected in the ribbon, but never appears here.
    const ordinal = month => +month.slice(0, 4) * 12 + +month.slice(5);
    const month = months.includes(state.month) ? state.month : months.reduce((near, item) =>
      Math.abs(ordinal(item) - ordinal(state.month)) < Math.abs(ordinal(near) - ordinal(state.month)) ? item : near, months[0]);
    const items = byMonth(month);
    return `<div class="notebook split">
      <aside class="binder" aria-label="有随记的月份">
        <p class="eyebrow">月份书签 <span lang="en">/ MONTHS</span></p>
        <div class="month-tabs">${months.map(item => `<button type="button" class="month-tab" data-month="${item}" aria-pressed="${item === month}"><span>${monthText(item)}</span><span class="pill-count" aria-label="${count(byMonth(item).length)}">${byMonth(item).length}</span></button>`).join("")}</div>
        <p class="tip">只显示写过随记的月份。</p>
      </aside>
      <section class="paper-results" aria-label="月度手账结果">${heading(monthText(month), items.length)}${listing(items, { timeline: true })}</section>
    </div>`;
  }

  function ribbon() {
    const { month, day } = state;
    const items = byMonth(month), [year, monthNumber] = month.split("-").map(Number);
    const last = new Date(Date.UTC(year, monthNumber, 0)).getUTCDate();
    const dates = Array.from({ length: last }, (_, i) => `${month}-${pad(i + 1)}`);
    const dayCount = date => items.filter(note => note.date === date).length;
    const activeDays = dates.filter(dayCount);
    const maximum = Math.max(2, ...activeDays.map(dayCount));
    const rows = [dates.slice(0, 10), dates.slice(10, 20), dates.slice(20, 30), dates.slice(30)].filter(row => row.length);
    const marks = length => Array.from({ length }, () => "<i></i>").join("");
    const visible = day ? items.filter(note => note.date === day) : items;
    return `<div class="ribbon-layout split">
      <section class="ribbon" aria-label="每月写作条带">
        <div class="month-switch">
          <button type="button" class="icon-button" data-step="-1" aria-label="上个月" aria-disabled="${month === "2000-01"}">${arrow("←")}</button>
          <h3>${monthText(month)}</h3>
          <button type="button" class="icon-button" data-step="1" aria-label="下个月" aria-disabled="${month === "2099-12"}">${arrow("→")}</button>
        </div>
        <div class="ribbon-plot" role="group" aria-label="按日期选择随记">
          ${rows.map(dates => `<div class="ribbon-band">${dates.map(date => {
            const total = dayCount(date), d = +date.slice(8), label = `${dateText(date)} · ${count(total)}`;
            const dateNumber = `<span class="day-number" aria-hidden="true">${d}</span>`;
            return total ? `<button type="button" class="day" data-day="${date}" aria-label="${label}" aria-pressed="${day === date}">${dateNumber}<span class="marks" aria-hidden="true">${marks(Math.min(total, 3))}${total > 3 ? "+" : ""}</span><span class="day-tip" aria-hidden="true">${shortDate(date)} · ${count(total)}</span></button>` : `<span class="day empty-day" aria-hidden="true">${dateNumber}<span class="empty-mark"></span></span>`;
          }).join("")}</div>`).join("")}
        </div>
        <p class="ribbon-key"><span class="empty-mark" aria-hidden="true"></span>无记录 <span class="marks" aria-hidden="true">${marks(1)}</span>每点一则${maximum > 3 ? "（三点以上标 +）" : ""}</p>
        <details class="data-table"><summary>查看日期明细</summary><table><caption>${monthText(month)} · 有记录的日期</caption><thead><tr><th scope="col">日期</th><th scope="col">篇数</th></tr></thead><tbody>${activeDays.length ? activeDays.map(date => `<tr><th scope="row"><time datetime="${date}">${shortDate(date)}</time></th><td>${dayCount(date)}</td></tr>`).join("") : '<tr><td colspan="2">整月无记录</td></tr>'}</tbody></table><p class="tip">未列出的日期为 0 则。</p></details>
      </section>
      <section class="paper-results" aria-label="活动条带结果">${heading(day ? shortDate(day) : "整月随记", visible.length)}
        ${day ? '<button type="button" class="inline-button" data-day="">查看整月</button>' : ""}
        ${visible.length ? listing(visible, { timeline: true }) : `<div class="empty"><strong>这个月还没有随记。</strong><p>条带保留空月。可以继续翻月，或回到有记录的月份。</p><button type="button" class="inline-button" data-month="${initialMonth}">回到 ${monthText(initialMonth)}</button></div>`}
      </section>
    </div>`;
  }

  function archive() {
    return `<div class="archive">${years.map(year => {
      const yearNotes = all.filter(note => note.date.startsWith(year));
      return `<section class="year"><header class="year-head"><h3>${year}<span> 年</span></h3><span class="tag">${count(yearNotes.length)}</span></header>
        <div class="year-months">${months.filter(month => month.startsWith(year)).map(month => {
          const items = byMonth(month);
          return `<details class="archive-month" name="archive-${year}" data-archive="${month}"${month === state.month ? " open" : ""}><summary><span>${+month.slice(5)} 月</span><span class="density" aria-hidden="true">${Array.from({ length: Math.min(items.length, 12) }, () => "<i></i>").join("")}</span><span class="archive-count">${items.length} 则</span><span class="chevron" aria-hidden="true">⌄</span></summary><div>${listing(items, { preview: false })}</div></details>`;
        }).join("")}</div></section>`;
    }).join("")}<p class="tip">只有出现过随记的年月才会入档。短刻度用来比较篇数，右侧数字是确切数量。</p></div>`;
  }

  function shelves() {
    return `<div class="shelves">${keys.map(key => {
      const items = byTopic(key), [first, ...rest] = items;
      return `<section class="shelf" aria-labelledby="shelf-${html(key)}"><div class="shelf-label">${symbol(key)}<h3 id="shelf-${html(key)}">${topic(key)}</h3><span>${count(items.length)}</span></div>
        <div class="shelf-content">${first ? listing([first]) : '<p class="tip">还没有随记。</p>'}
          ${rest.length ? `<details class="shelf-rest"><summary>展开其余 ${rest.length} 则 <span aria-hidden="true">⌄</span></summary>${listing(rest, { preview: false })}</details>` : ""}
        </div></section>`;
    }).join("")}</div>`;
  }

  function phrases() {
    const examples = ["长椅", "折叠", "窗", "手写", "小路"];
    return `<div class="phrase-layout split"><div class="phrase-form">
      <label for="query">你记得哪几个字？</label>
      <input type="search" id="query" autocomplete="off" placeholder="例如：长椅" value="${html(state.query)}" aria-controls="phrase-results" aria-describedby="match-hint">
      <p class="tip" id="match-hint">在标题、正文、主题中找词；多个词用空格分开。</p>
      <p class="eyebrow">从词条开始</p>
      <div class="word-bank" role="group" aria-label="示例词条">${examples.map(word => `<button type="button" data-word="${word}" aria-pressed="${state.query === word}">${word}</button>`).join("")}</div>
      <button type="button" class="inline-button" data-word="">清空词语</button>
    </div><section class="paper-results" id="phrase-results" aria-label="词语匹配结果">${phraseResults().markup}</section></div>`;
  }

  function phraseResults() {
    const normalize = text => text.normalize("NFKC").toLocaleLowerCase();
    const query = normalize(state.query).trim().split(/\s+/u).filter(Boolean);
    const matches = all.filter(note => {
      const text = normalize([note.title[0], note.text[0], topics[note.topic][0]].join(" "));
      return query.every(word => text.includes(word));
    });
    return { count: matches.length, markup: heading(query.length ? "匹配随记" : "全部随记", matches.length) +
      (matches.length ? listing(matches) : '<div class="empty"><strong>没有找到匹配的随记。</strong><p>试试更短的词，或点选一个示例词条。</p></div>') };
  }

  function atlas() {
    return `<div class="atlas"><div class="atlas-root"><span class="root-symbol" aria-hidden="true">✧</span><h3>随记总索引</h3><span>${count(all.length)}</span></div>
      <ul class="atlas-branches" aria-label="按主题分支">${keys.map(key => {
        const items = byTopic(key);
        return `<li class="atlas-branch"><section aria-labelledby="atlas-${html(key)}"><h4 id="atlas-${html(key)}"><button type="button" data-branch="${html(key)}" aria-pressed="${state.branch === key}" aria-controls="branch-${html(key)}">${symbol(key)}<span>${topic(key)}</span><span class="branch-count">${items.length} 则</span></button></h4>
          <div id="branch-${html(key)}"${state.branch && state.branch !== key ? " hidden" : ""}>${items.length ? `<ul class="atlas-notes">${items.map(note => `<li><a href="${href(note)}"><span>${title(note)}</span>${arrow()}<time datetime="${html(note.date)}">${shortDate(note.date)}</time></a></li>`).join("")}</ul>` : '<p class="tip">还没有随记。</p>'}</div></section></li>`;
      }).join("")}</ul><p class="tip">${state.branch ? "已聚焦「" + topic(state.branch) + "」；可切到其他主题或恢复全图。" : "线表示主题归属，不表示随记之间的相似度。"}</p></div>`;
  }

  const renderers = [notebook, ribbon, archive, shelves, phrases, atlas];
  function drawView(animate = false) {
    const view = state.active;
    panel.dataset.family = view.family;
    panel.innerHTML = `<header class="experiment-head"><span class="specimen-number" aria-hidden="true">${number(view)}</span><div><h2 id="panel-title" tabindex="-1">${view.title}</h2><p>${view.question}</p></div><span class="panel-kind">${families[view.family]}</span></header>
      <div class="experiment-body">${renderers[views.indexOf(view)]()}</div>`;
    if (animate && !matchMedia("(prefers-reduced-motion: reduce)").matches) {
      panel.querySelector(".experiment-body").animate([
        { opacity: .55, transform: `translateX(${view.family === "date" ? "-8px" : "8px"})` },
        { opacity: 1, transform: "translateX(0)" }
      ], { duration: 210, easing: "cubic-bezier(.2,.75,.3,1)" });
    }
  }

  function drawControls() {
    $("#families").innerHTML = Object.entries(families).map(([key, label]) => `<a data-view="${state.last[key].id}" data-family="${key}" href="#${state.last[key].id}"${state.active.family === key ? ' aria-current="true"' : ""}>${label}</a>`).join("");
    $("#views").innerHTML = views.filter(view => view.family === state.active.family).map(view => `<a data-view="${view.id}" href="#${view.id}"${state.active === view ? ' aria-current="page"' : ""}><span class="choice-number" aria-hidden="true">${number(view)}</span><span>${view.title}<small>${view.hint}</small></span></a>`).join("");
  }

  function activate(view, { animate = false, focus = "" } = {}) {
    if (!view) return;
    const changed = view !== state.active;
    state.active = view;
    state.last[view.family] = view;
    drawControls();
    drawView(changed && animate);
    if (animate && focus !== "panel") status.textContent = `${families[view.family]} · ${view.title}`;
    if (focus === "panel") $("#panel-title").focus();
    if (focus === "choice") $(`#views [data-view="${view.id}"]`).focus({ preventScroll: true });
    if (focus === "family") $(`#families [data-family="${view.family}"]`).focus({ preventScroll: true });
  }

  document.addEventListener("click", event => {
    const viewLink = event.target.closest("a[data-view]");
    if (!viewLink || event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    const view = route(viewLink.dataset.view);
    if (!view) return;
    event.preventDefault();
    if (location.hash !== `#${view.id}`) history.pushState(null, "", `#${view.id}`);
    const focus = viewLink.closest("#compare") ? "panel" : viewLink.dataset.family ? "family" : "choice";
    activate(view, { animate: true, focus });
  });
  addEventListener("hashchange", () => {
    const id = location.hash.slice(1);
    const view = id ? route(id) : views[0];
    if (!view || view === state.active) return;
    const focus = panel.contains(document.activeElement) ? "panel" : document.activeElement.closest("#lab-controls") ? "choice" : "";
    activate(view, { animate: true, focus });
  });

  let announceTimer;
  function updateQuery(query) {
    state.query = query;
    const results = phraseResults();
    $("#phrase-results").innerHTML = results.markup;
    panel.querySelectorAll("[data-word]:not([data-word=''])").forEach(button => button.setAttribute("aria-pressed", String(button.dataset.word === query)));
    clearTimeout(announceTimer);
    announceTimer = setTimeout(() => {
      if (state.active.id === "phrase-index") status.textContent = query.trim() ? `找到 ${count(results.count)}。` : `全部 ${count(results.count)}。`;
    }, 180);
  }

  panel.addEventListener("input", event => {
    if (event.target.id === "query") updateQuery(event.target.value);
  });
  panel.addEventListener("toggle", event => {
    const month = event.target.dataset.archive;
    if (state.active.id === "year-archive" && month && event.target.open && month !== state.month) {
      state.month = month;
      state.day = "";
    }
  }, true);
  panel.addEventListener("click", event => {
    const button = event.target.closest("button");
    if (!button || button.getAttribute("aria-disabled") === "true") return;
    const { month, step, day, word, branch } = button.dataset;
    if (branch !== undefined) {
      state.branch = state.branch === branch ? "" : branch;
      panel.querySelectorAll("[data-branch]").forEach(node => {
        node.setAttribute("aria-pressed", String(node.dataset.branch === state.branch));
        document.getElementById(node.getAttribute("aria-controls")).hidden = Boolean(state.branch && node.dataset.branch !== state.branch);
      });
      const text = state.branch ? `已聚焦「${topics[state.branch][0]}」；可切到其他主题或恢复全图。` : "线表示主题归属，不表示随记之间的相似度。";
      panel.querySelector(".atlas > .tip").textContent = text;
      status.textContent = state.branch ? `${topics[state.branch][0]} · ${count(byTopic(state.branch).length)}` : `显示全部主题 · ${count(all.length)}`;
      return;
    }
    if (word !== undefined) {
      $("#query").value = word;
      updateQuery(word);
      if (!word) $("#query").focus();
      return;
    }
    let focus;
    if (month) {
      if (month !== state.month) state.day = "";
      state.month = month;
      focus = state.active.id === "activity-ribbon" ? '.month-switch [data-step="-1"]' : `[data-month="${month}"]`;
    } else if (step) {
      const [year, monthNumber] = state.month.split("-").map(Number);
      state.month = new Date(Date.UTC(year, monthNumber - 1 + +step, 1)).toISOString().slice(0, 7);
      state.day = "";
      focus = `[data-step="${step}"]`;
    } else if (day !== undefined) {
      const previousDay = state.day;
      state.day = day === state.day ? "" : day;
      focus = `[data-day="${day || previousDay}"]`;
    } else {
      return;
    }
    drawView();
    panel.querySelector(focus)?.focus({ preventScroll: Boolean((month && state.active.id === "month-notebook") || step || day) });
    const selectedDay = state.active.id === "activity-ribbon" && state.day;
    const visible = selectedDay ? all.filter(note => note.date === selectedDay) : byMonth(state.month);
    status.textContent = `${selectedDay ? dateText(selectedDay) : monthText(state.month)} · ${count(visible.length)}`;
  });

  activate(route(location.hash.slice(1)) || views[0]);
  $("#facts").textContent = `${all.length} 则虚构随记 · ${months.length} 个有记录的月份 · ${keys.length} 个主题`;
  $("#fallback").hidden = true;
  $("#lab").hidden = false;
  document.querySelectorAll("#compare [data-view]").forEach(link => { link.hidden = false; });
  if (location.hash === "#compare") $("#compare").scrollIntoView();
})();
