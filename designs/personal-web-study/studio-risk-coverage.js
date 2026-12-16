"use strict";

// Replay the supplied frozen order; the editable score demo is not an input.
const riskCoverage = (() => {
  const copy = [
    {
      locale: "zh-Hans",
      time: "从发布排名到后续训练",
      stages: [
        ["冻结月度榜单", "保留故障前发布的榜单。"],
        ["确认故障", "回查该电池包在原榜单上的名次。"],
        ["纳入后续训练", "将已确认的案例加入后续训练，不改动原榜单。"],
      ],
      title: "复核名额与覆盖率",
      slots: "复核名额", covered: "覆盖个案数", percent: "覆盖率", axis: "覆盖的已知个案比例",
      table: "查看示例覆盖率表",
      note: "每次上升代表一个已知个案进入复核范围。",
      preview: "预览", unavailable: "不适用",
    },
    {
      locale: "en",
      time: "From ranking to training",
      stages: [
        ["Freeze the monthly ranking", "Keep the ranking published before the failure."],
        ["Confirm the failure", "Look up the pack’s place in that earlier ranking."],
        ["Train later", "Add the confirmed case to later training without changing the earlier ranking."],
      ],
      title: "Coverage by review slots",
      slots: "Review slots", covered: "Cases covered", percent: "Coverage", axis: "Share of known cases covered",
      table: "View example coverage table",
      note: "Each step up adds one known case to the review range.",
      preview: "Preview", unavailable: "Not applicable",
    },
    {
      locale: "ja",
      time: "順位付けから次の学習まで",
      stages: [
        ["月次順位表を固定", "故障前に配信した順位表を保存します。"],
        ["故障を確認", "当時の順位表で該当パックの順位を確かめます。"],
        ["後続の学習に追加", "確認した事例は後続の学習に使い、当時の順位表は変更しません。"],
      ],
      title: "調査枠と捕捉率",
      slots: "調査枠", covered: "捕捉した事例数", percent: "捕捉率", axis: "捕捉した既知事例の割合",
      table: "例の捕捉率を表で見る",
      note: "線が上がるたびに、既知の事例が1件ずつ調査枠に入ります。",
      preview: "プレビュー", unavailable: "該当なし",
    },
  ];
  const W = 320, H = 120;
  const stageNames = ["frozen", "confirmed", "training"];
  function model(localeIndex, frozen, cases) {
    const c = copy[localeIndex] || copy[1];
    const total = cases.size, max = frozen.length;
    const num = new Intl.NumberFormat(c.locale).format;
    const ratio = new Intl.NumberFormat(c.locale, {style: "percent", maximumFractionDigits: 1}).format;
    let hits = 0;
    const points = [{slots: 0, hits, x: 0, y: H}];
    frozen.forEach(({id}, i) => {
      hits += cases.has(id) ? 1 : 0;
      const slots = i + 1;
      points.push({slots, hits, x: W * slots / max, y: total ? H * (total - hits) / total : H});
    });
    const percent = point => total ? ratio(point.hits / total) : c.unavailable;
    return {c, total, max, num, ratio, points, percent};
  }
  const guide = ({x}) => `M${x} 0V${H}`;
  function placeMarker(node, {x, y}) {
    node.style.setProperty("--risk-coverage-x", `${100 * x / W}%`);
    node.style.setProperty("--risk-coverage-y", `${100 * y / H}%`);
  }
  function view(localeIndex, frozen, cases) {
    const {c, total, num, ratio, points, percent} = model(localeIndex, frozen, cases);
    // Move right before moving up: coverage increases only when that rank is inside the boundary.
    const steps = points.slice(1).map((point, i) =>
      `H${point.x}${point.y === points[i].y ? "" : `V${point.y}`}`).join("");
    const timeline = c.stages.map(([title, detail], i) => `<li data-risk-coverage-stage="${stageNames[i]}">
      <span class="risk-coverage-time-index" aria-hidden="true">${num(i + 1)}</span>
      <div><strong>${title}</strong><p>${detail}</p></div>
    </li>`).join("");
    return `<div class="risk-coverage" data-risk-coverage data-cases="${total}">
      <div class="risk-coverage-time" role="group" aria-labelledby="risk-coverage-time-title">
        <h4 id="risk-coverage-time-title">${c.time}</h4>
        <ol data-risk-coverage-time role="list">${timeline}</ol>
      </div>
      <div class="risk-coverage-chart" role="group" aria-labelledby="risk-coverage-title">
        <div class="risk-coverage-heading">
          <h4 id="risk-coverage-title">${c.title}</h4>
          <p class="risk-coverage-current" data-risk-coverage-summary hidden>
            ${c.slots}: <strong data-risk-coverage-slots></strong> ·
            ${c.covered}: <span class="risk-coverage-result"><strong data-risk-coverage-hits></strong> / <strong data-risk-coverage-cases>${num(total)}</strong> (<strong data-risk-coverage-percent></strong>)</span>
          </p>
        </div>
        <div class="risk-coverage-graphic" aria-hidden="true">
          <p class="risk-coverage-y-title">${c.axis}</p>
          <div class="risk-coverage-y-ticks">${[1, .5, 0].map(value => `<span>${ratio(value)}</span>`).join("")}</div>
          <div class="risk-coverage-plot" data-risk-coverage-plot>
            <svg viewBox="0 0 ${W} ${H}" preserveAspectRatio="none" focusable="false">
              <path class="risk-coverage-grid" d="M0 0H${W} M0 ${H/2}H${W} M0 ${H}H${W} M0 0V${H}"/>
              <path class="risk-coverage-preview-guide" data-risk-coverage-preview-guide hidden/>
              <path class="risk-coverage-guide" data-risk-coverage-guide hidden/>
              <path class="risk-coverage-step" d="M0 ${H}${total ? steps : ""}" data-risk-coverage-path${total ? "" : " hidden"}/>
            </svg>
            <span class="risk-coverage-marker" data-risk-coverage-marker hidden></span>
          </div>
          <div class="risk-coverage-x-ticks">${points.map(point => `<span style="inset-inline-start:${100 * point.x / W}%">${num(point.slots)}</span>`).join("")}</div>
          <p class="risk-coverage-x-title">${c.slots}</p>
        </div>
        <div class="risk-coverage-note">
          <p data-risk-coverage-note>${total ? c.note : c.unavailable}</p>
          <p data-risk-coverage-preview aria-hidden="true" hidden></p>
        </div>
      </div>
      <details class="risk-coverage-disclosure" data-risk-coverage-table>
        <summary>${c.table}</summary>
        <table aria-labelledby="risk-coverage-title">
          <thead><tr><th scope="col">${c.slots}</th><th scope="col">${c.covered}</th><th scope="col">${c.percent}</th></tr></thead>
          <tbody>${points.map(point => `<tr data-risk-coverage-row="${point.slots}"><th scope="row">${num(point.slots)}</th><td>${num(point.hits)} / ${num(total)}</td><td>${percent(point)}</td></tr>`).join("")}</tbody>
        </table>
      </details>
    </div>`;
  }
  // Selection always snaps to actual data, without interpolating between ranks.
  function mount(root, localeIndex, frozen, cases) {
    const coverage = root.querySelector("[data-risk-coverage]");
    const slider = root.querySelector("[data-risk-eval-slots]");
    if (!coverage || !slider) return;
    const {c, total, max, points, num, percent} = model(localeIndex, frozen, cases);
    const node = name => coverage.querySelector(`[data-risk-coverage-${name}]`);
    const selectedGuide = node("guide"), marker = node("marker"), summary = node("summary");
    const previewGuide = node("preview-guide"), preview = node("preview"), note = node("note");
    const slotValue = node("slots"), hitValue = node("hits"), percentValue = node("percent");
    const plot = node("plot"), rows = coverage.querySelectorAll("[data-risk-coverage-row]");
    let selected = -1, hovered = -1;
    function clearPreview() {
      hovered = -1;
      previewGuide.setAttribute("hidden", "");
      preview.hidden = true;
      note.classList.remove("risk-coverage-note-quiet");
    }
    function render() {
      clearPreview();
      const slots = Math.min(max, Math.max(0, Math.round(Number(slider.value)) || 0));
      if (slots === selected) return;
      const point = points[slots];
      coverage.dataset.slots = slots;
      coverage.dataset.hits = point.hits;
      selectedGuide.setAttribute("d", guide(point));
      selectedGuide.removeAttribute("hidden");
      if (total) {
        placeMarker(marker, point);
        marker.hidden = false;
      }
      // The containing evaluation already announces the same counts live.
      slotValue.textContent = num(slots);
      hitValue.textContent = num(point.hits);
      percentValue.textContent = percent(point);
      summary.hidden = false;
      rows[selected]?.removeAttribute("aria-current");
      rows[slots]?.setAttribute("aria-current", "true");
      selected = slots;
    }
    slider.addEventListener("input", render);
    plot.addEventListener("pointermove", event => {
      if (event.pointerType === "touch") return;
      const {left, width} = plot.getBoundingClientRect();
      if (!width) return;
      const slots = Math.min(max, Math.max(0, Math.round((event.clientX - left) / width * max)));
      if (slots === selected) { clearPreview(); return; }
      if (slots === hovered) return;
      hovered = slots;
      const point = points[slots];
      previewGuide.setAttribute("d", guide(point));
      previewGuide.removeAttribute("hidden");
      preview.textContent = `${c.preview} · ${c.slots}: ${num(slots)} · ${num(point.hits)} / ${num(total)} (${percent(point)})`;
      preview.hidden = false;
      note.classList.add("risk-coverage-note-quiet");
    });
    plot.addEventListener("pointerleave", clearPreview);
    plot.addEventListener("pointercancel", clearPreview);
    render();
  }
  return {view, mount};
})();

function riskCoverageView(localeIndex, frozen, cases) {
  return riskCoverage.view(localeIndex, frozen, cases);
}

function mountRiskCoverage(root, localeIndex, frozen, cases, reduced) {
  // Selection and preview are immediate in both motion modes.
  riskCoverage.mount(root, localeIndex, frozen, cases);
}
