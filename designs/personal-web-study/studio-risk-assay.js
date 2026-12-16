"use strict";

// Fictional data for rule fitting only; the scoring example does not use it.
const riskAssay = (() => {
  const packs = [
    [34, 68, 68, null], [48, 55, 19, 71], [60, 44, 51, null],
    [60, 42, 84, 84], [75, 27, 26, null], [89, 15, 63, 91],
    [17, 85, 52, 14], [28, 75, 82, null], [34, 70, 23, 22],
    [46, 55, 43, null], [60, 43, 56, 32], [null, 54, 37, null],
  ].map((values, i) => ({ values, group: i < 6 ? 0 : 1, id: `${i < 6 ? 'A' : 'B'}${i % 6 + 1}` }));

  const copy = [
    {
      lang: 'zh-Hans', eyebrow: '拟合评分规则 · 虚构样本', title: '哪些指标能区分两组电池包？',
      intro: '逐个比较故障组与对照组的指标。切换到合并秩次，看看同一批电池包的位置怎样随排序改变。此样本与上面的评分示例无关。',
      features: ['充电暴露量', '充电间隔', '停放时长', '快速充电占比'], featureGroup: '选择指标', modeGroup: '横轴显示方式',
      modes: ['数值', '秩次'], groups: ['A · 故障组', 'B · 对照组'], legend: '组别图例',
      valueAxis: '归一化数值（0–100）', rankAxis: '合并秩次（1–{n}）',
      valueHint: '两组共用 0–100 的归一化刻度。', rankHint: '把两组观测值合并后从低到高排序；相同值取并列名次的平均值。',
      observed: '有数值：{n}/{total}', missingLabel: '缺失（不入图）', missing: 'A 组 {a} · B 组 {b}',
      readHint: '悬停、聚焦或轻点查看数值；方向键可在点之间移动。', point: '{id} · {group}：数值 {value}，秩次 {rank}',
      stats: ['A 组胜出', '平局', 'Mann–Whitney Uₐ', '归一化 Uₐ', '有符号秩效应', '秩效应大小', '缺失调整后强度'],
      median: '中位数方向', directions: ['A 高于 B', 'A 低于 B', '两组相同'], medians: 'A 组 {a} · B 组 {b}',
      math: '跨组配对：A 的值较大记 1 分，平局记半分，较小记 0 分。归一化 Uₐ = Uₐ ÷ 有效配对数；秩效应 = 2 × 归一化 Uₐ − 1，正值表示 A 倾向较高。',
      adjustment: '调整后强度 = |秩效应| × 故障组有值比例（{n}/{total}）。缺失值不参与排序或配对。筛选时用双侧 p 值判断是否有差异证据，用中位数判断方向，用调整后强度比较区分能力。本图不计算 p 值，也不估算故障概率。',
      announce: '{feature}，{mode}。归一化 Uₐ：{p}；秩效应：{effect}。',
      pairTitle: '检查指标是否重复', grouping: '以 1 − |r| 为距离，对指标做平均连接聚类：每次先合并跨组平均距离最小的两组。同向或反向的强相关都会拉近距离。', pairGroup: '比较指标对', pair: ['反向相关示例', '弱相关对照'],
      corr: 'Pearson r', paired: '同时有值：{n}/{total} 个电池包', scatterPoint: '{id} · {group}：{x} {xv}，{y} {yv}',
      inverse: '两个指标方向相反，但变化近乎同步。把这对指标视为同组时，保留缺失调整后强度更高的“{representative}”（{high} 对 {low}），避免给相同行为重复计分。',
      contrast: '这对指标在样本中的线性相关很弱，距离较远，没有同样的合并依据。弱线性相关并不等于独立。',
      pairAnnounce: '{pair}。Pearson r：{r}。', tableTitle: '查看样本表',
      tableCaption: 'F1–F4 为归一化数值；“—”为缺失。秩次列对应 {feature}，由两组合并计算。',
      pack: '包号', rank: '秩次', absent: '缺失',
    },
    {
      lang: 'en', eyebrow: 'Rule fitting · Fictional sample', title: 'Which signals separate the two cohorts?',
      intro: 'Compare historical failures with comparison packs one signal at a time. Switch to pooled ranks to see the same packs move from value to rank. This sample is separate from the score calculator above.',
      features: ['Charge exposure', 'Charge interval', 'Parked time', 'Fast-charge share'], featureGroup: 'Choose a signal', modeGroup: 'Horizontal scale',
      modes: ['Values', 'Ranks'], groups: ['A · Failures', 'B · Comparison'], legend: 'Cohort legend',
      valueAxis: 'Normalised value (0–100)', rankAxis: 'Pooled rank (1–{n})',
      valueHint: 'Both cohorts share the same 0–100 normalised scale.', rankHint: 'Rank the observed values together, from lowest to highest. Tied values share the average of their ranks.',
      observed: '{n}/{total} observed', missingLabel: 'Missing (not plotted)', missing: 'A: {a} · B: {b}',
      readHint: 'Hover, focus or tap a dot for details. Arrow keys move between dots.', point: '{id} · {group}: value {value}, rank {rank}',
      stats: ['A wins', 'Ties', 'Mann–Whitney Uₐ', 'Normalised Uₐ', 'Signed rank effect', 'Rank-effect magnitude', 'Missing-adjusted strength'],
      median: 'Median direction', directions: ['A higher than B', 'A lower than B', 'Equal medians'], medians: 'A: {a} · B: {b}',
      math: 'Compare every observed A–B pair: A higher counts as 1, a tie as ½, and A lower as 0. Normalised Uₐ = Uₐ ÷ observed pairs. Rank effect = 2 × normalised Uₐ − 1; positive means A tends higher.',
      adjustment: 'Adjusted strength = |rank effect| × observed share of group A ({n}/{total}). Missing values are excluded from ranks and pairs. Screening uses a two-sided p-value for evidence of a difference, medians for direction and adjusted strength to compare separation. This figure does not calculate p-values or failure probabilities.',
      announce: '{feature}, {mode}. Normalised Uₐ: {p}; rank effect: {effect}.',
      pairTitle: 'Check for redundant signals', grouping: 'Average linkage groups signals using distance 1 − |r|. It merges the two groups with the smallest mean distance across their members. Strong correlations in either direction give a small distance.', pairGroup: 'Choose a signal pair', pair: ['Inverse pair', 'Weak-correlation contrast'],
      corr: 'Pearson r', paired: '{n}/{total} packs with both values', scatterPoint: '{id} · {group}: {x} {xv}, {y} {yv}',
      inverse: 'The two signals move in opposite directions but carry much the same information. If these two are grouped, keep {representative}: it has the higher missing-adjusted strength ({high} vs {low}). Keeping one representative avoids double counting.',
      contrast: 'This pair shows little linear association in the sample and the two signals are far apart by this distance. Weak linear association does not prove independence.',
      pairAnnounce: '{pair}. Pearson r: {r}.', tableTitle: 'View sample data',
      tableCaption: 'F1–F4 are normalised values. A dash means missing. The rank column shows the pooled rank for {feature}.',
      pack: 'Pack', rank: 'Rank', absent: 'Missing',
    },
    {
      lang: 'ja', eyebrow: '採点ルールの作成 · 架空のサンプル', title: '二つのグループで差が出る指標は？',
      intro: '過去の故障群と対照群を、指標ごとに比較します。統合順位に切り替えると、同じパックを正規化した値ではなく順位で表示します。上の採点例とは別の架空データです。',
      features: ['充電負荷', '充電間隔', '駐車時間', '急速充電の割合'], featureGroup: '指標を選択', modeGroup: '横軸の表示',
      modes: ['値', '順位'], groups: ['A · 故障群', 'B · 対照群'], legend: 'グループの凡例',
      valueAxis: '正規化した値（0–100）', rankAxis: '統合順位（1–{n}）',
      valueHint: '両群とも同じ 0–100 の正規化尺度で表示します。', rankHint: '両群の観測値をまとめて小さい順に並べます。同じ値には、該当する順位の平均を割り当てます。',
      observed: '{n}/{total} 件の観測値', missingLabel: '欠測（図には表示しない）', missing: 'A 群 {a} · B 群 {b}',
      readHint: '点にカーソルを合わせるか、フォーカス・タップで詳細を確認。矢印キーで点を移動できます。', point: '{id} · {group}：値 {value}、順位 {rank}',
      stats: ['A 群の勝ち', '同値のペア', 'Mann–Whitney Uₐ', '正規化 Uₐ', '符号付き順位効果', '順位効果の大きさ', '欠測調整後の強さ'],
      median: '中央値の比較', directions: ['A 群が高い', 'B 群が高い', '同じ中央値'], medians: 'A 群 {a} · B 群 {b}',
      math: '観測値のある A–B ペアをすべて比較し、A の値が大きいと 1 点、同値は 0.5 点、小さいと 0 点です。正規化 Uₐ = Uₐ ÷ 観測ペア数。順位効果 = 2 × 正規化 Uₐ − 1 で、正なら A 群の値が高い傾向を示します。',
      adjustment: '調整後の強さ = |順位効果| × 故障群の観測割合（{n}/{total}）。欠測は順位とペア比較から除外します。指標の選別では、両側 p 値で差の根拠を、中央値で方向を確認し、調整後の強さで分かれ方を比べます。この図では p 値や故障確率を算出しません。',
      announce: '{feature}、{mode}。正規化 Uₐ：{p}、順位効果：{effect}。',
      pairTitle: '情報が重複する指標を確認', grouping: '平均連結法では 1 − |r| を距離とし、グループ間の指標ペアの平均距離が最小の二群から結合します。強い相関なら、正でも負でも距離が小さくなります。', pairGroup: '指標の組み合わせを選択', pair: ['強い負の相関', '弱い相関との比較'],
      corr: 'ピアソンの r', paired: '両方に観測値があるパック：{n}/{total}', scatterPoint: '{id} · {group}：{x} {xv}、{y} {yv}',
      inverse: '二つの指標は反対方向に動きますが、情報はよく似ています。この二つを同じグループにするときは、欠測調整後の強さが高い「{representative}」（{high} 対 {low}）を残して二重計上を避けます。',
      contrast: 'この組み合わせはサンプル内の線形相関が弱く、この尺度では距離が大きくなります。線形相関が弱くても、独立とは限りません。',
      pairAnnounce: '{pair}。ピアソンの r：{r}。', tableTitle: 'サンプルデータを見る',
      tableCaption: 'F1–F4 は正規化した値。「—」は欠測。順位列は「{feature}」の統合順位です。',
      pack: 'パック', rank: '順位', absent: '欠測',
    },
  ];

  const config = i => copy[i] || copy[0];
  const fill = (template, values) => template.replace(/\{(\w+)\}/g, (_, key) => values[key]);
  const fcode = i => `F${i + 1}`;
  const valueTicks = [0, 25, 50, 75, 100];
  const cohorts = [0, 1].map(group => packs.filter(row => row.group === group));
  const median = rows => (rows[Math.floor((rows.length - 1) / 2)].value + rows[Math.floor(rows.length / 2)].value) / 2;

  function measure(feature) {
    const ranked = packs.filter(row => row.values[feature] !== null)
      .map(row => ({ ...row, value: row.values[feature] })).sort((a, b) => a.value - b.value);
    for (let i = 0; i < ranked.length;) {
      let end = i + 1;
      while (end < ranked.length && ranked[end].value === ranked[i].value) end++;
      for (let j = i; j < end; j++) ranked[j].rank = (i + 1 + end) / 2;
      i = end;
    }
    const [a, b] = [0, 1].map(group => ranked.filter(row => row.group === group));
    let wins = 0, ties = 0;
    for (const x of a) for (const y of b) {
      if (x.value > y.value) wins++;
      else if (x.value === y.value) ties++;
    }
    const pairs = a.length * b.length, u = wins + ties / 2;
    const normalised = u / pairs, effect = 2 * normalised - 1;
    return { ranked, a, b, wins, ties, pairs, u, normalised, effect, strength: Math.abs(effect) * a.length / cohorts[0].length, ma: median(a), mb: median(b) };
  }

  function correlate(yIndex) {
    const rows = packs.filter(row => row.values[0] !== null && row.values[yIndex] !== null);
    const n = rows.length;
    const xMean = rows.reduce((sum, row) => sum + row.values[0], 0) / n;
    const yMean = rows.reduce((sum, row) => sum + row.values[yIndex], 0) / n;
    let xx = 0, yy = 0, xy = 0;
    for (const { values } of rows) {
      const dx = values[0] - xMean, dy = values[yIndex] - yMean;
      xx += dx * dx;
      yy += dy * dy;
      xy += dx * dy;
    }
    return { rows, r: xy / Math.sqrt(xx * yy) };
  }

  // Markup uses only bundled data and translations.
  function view(localeIndex) {
    const c = config(localeIndex);
    const controls = (label, name, values) => `<div class="risk-assay-controls" role="group" aria-label="${label}">
      ${values.map(([value, text], i) => `<button type="button" class="risk-assay-control" data-risk-assay-${name}="${value}" aria-pressed="${i === 0}">${text}</button>`).join('')}</div>`;
    const key = i => `<i class="risk-assay-key" data-risk-assay-group="${i}" aria-hidden="true"></i>`;
    const legend = `<div class="risk-assay-legend" role="group" aria-label="${c.legend}">${c.groups.map((group, i) => `<span>${key(i)}${group}</span>`).join('')}</div>`;
    const points = (name, subset) => subset.map(row => `<button type="button" class="risk-assay-point" data-risk-assay-group="${row.group}" data-risk-assay-${name}="${row.id}" tabindex="-1" hidden><span aria-hidden="true"></span></button>`).join('');
    const ticks = () => valueTicks.map(tick => `<span style="--risk-assay-tick:${tick}%"><b>${tick}</b></span>`).join('');
    const stats = ['wins', 'ties', 'u', 'normalised', 'effect', 'magnitude', 'strength'].map((name, i) => `<div><dt>${c.stats[i]}</dt><dd data-risk-assay-stat="${name}"></dd></div>`).join('');
    return `<section class="risk-assay" data-risk-assay aria-labelledby="risk-assay-title">
      <header class="risk-assay-heading"><p class="risk-assay-eyebrow">${c.eyebrow}</p><h3 id="risk-assay-title">${c.title}</h3><p>${c.intro}</p></header>
      <div class="risk-assay-toolbar">
        ${controls(c.featureGroup, 'feature', c.features.map((label, i) => [i, `<span class="risk-assay-code">${fcode(i)}</span> ${label}`]))}
        ${controls(c.modeGroup, 'mode', ['values', 'ranks'].map((mode, i) => [mode, c.modes[i]]))}
      </div>
      <div class="risk-assay-body">
        <figure class="risk-assay-figure">
          ${legend}
          <div class="risk-assay-strip" role="group" aria-label="${c.title}">
            ${c.groups.map((group, i) => `<div class="risk-assay-lane">
                <div class="risk-assay-lane-label"><strong>${group}</strong><span data-risk-assay-observed="${i}"></span></div>
                <div class="risk-assay-track"><div class="risk-assay-ticks" aria-hidden="true">${ticks()}</div>${points('point', cohorts[i])}</div>
              </div>`).join('')}
            <p class="risk-assay-axis" data-risk-assay-axis>${c.valueAxis}</p>
          </div>
          <figcaption class="risk-assay-caption">
            <p data-risk-assay-hint>${c.valueHint}</p>
            <p class="risk-assay-inspect" data-risk-assay-inspect>${c.readHint}</p>
          </figcaption>
        </figure>
        <div class="risk-assay-summary">
          <dl class="risk-assay-stats">${stats}</dl>
          <dl class="risk-assay-context">
            <div><dt>${c.median}</dt><dd><strong data-risk-assay-stat="median"></strong><span data-risk-assay-medians></span></dd></div>
            <div><dt>${c.missingLabel}</dt><dd data-risk-assay-stat="missing"></dd></div>
          </dl>
        </div>
      </div>
      <div class="risk-assay-method"><p>${c.math}</p><p data-risk-assay-adjustment></p></div>
      <details class="risk-assay-disclosure">
        <summary>${c.pairTitle}</summary>
        <div class="risk-assay-disclosure-body">
          ${controls(c.pairGroup, 'pair', ['inverse', 'contrast'].map((id, i) => [id, c.pair[i]]))}
          <div class="risk-assay-pair-layout">
            <figure class="risk-assay-pair-figure">
              ${legend}
              <p class="risk-assay-axis risk-assay-y-axis">↑ <span data-risk-assay-y-axis></span></p>
              <div class="risk-assay-scatter-wrap" role="group" aria-label="${c.pairTitle}">
                <div class="risk-assay-scatter">
                  <div class="risk-assay-ticks risk-assay-scatter-x" aria-hidden="true">${ticks()}</div>
                  <div class="risk-assay-ticks risk-assay-scatter-y" aria-hidden="true">${ticks()}</div>
                  ${points('scatter-point', packs)}
                </div>
              </div>
              <figcaption class="risk-assay-axis">→ ${fcode(0)} · ${c.features[0]}</figcaption>
            </figure>
            <div class="risk-assay-pair-reading">
              <dl><dt>${c.corr}</dt><dd data-risk-assay-correlation></dd></dl>
              <p data-risk-assay-paired></p><p>${c.grouping}</p><p data-risk-assay-pair-note></p>
              <p class="risk-assay-inspect" data-risk-assay-scatter-inspect>${c.readHint}</p>
            </div>
          </div>
        </div>
      </details>
      <details class="risk-assay-disclosure">
        <summary>${c.tableTitle}</summary>
        <div class="risk-assay-disclosure-body">
          <table class="risk-assay-table" data-risk-assay-table>
            <caption data-risk-assay-table-caption></caption>
            <thead><tr><th scope="col">${c.pack}</th>${c.features.map((name, i) => `<th scope="col" aria-label="${fcode(i)} · ${name}" data-risk-assay-column="${i}">${fcode(i)}</th>`).join('')}<th scope="col">${c.rank}</th></tr></thead>
            <tbody>${packs.map(({ id, group, values }) => `<tr><th scope="row" aria-label="${id} · ${c.groups[group]}">${key(group)}${id}</th>${values.map((value, i) => `<td data-risk-assay-column="${i}">${value ?? `<span aria-label="${c.absent}">—</span>`}</td>`).join('')}<td data-risk-assay-row-rank="${id}"></td></tr>`).join('')}</tbody>
          </table>
        </div>
      </details>
      <p class="risk-assay-live" data-risk-assay-live role="status"></p>
    </section>`;
  }

  // A single tab stop per plot; arrows inspect the other observations.
  function inspect(buttons, readout, hint) {
    let current, pinned, hover, focus;
    const show = () => {
      const shown = hover || focus || pinned;
      buttons.forEach(button => { button.dataset.riskAssayRead = String(button === shown); });
      readout.textContent = shown ? shown.getAttribute('aria-label') : hint;
    };
    const select = button => {
      current = button;
      buttons.forEach(candidate => { candidate.tabIndex = candidate === current ? 0 : -1; });
    };
    buttons.forEach(button => {
      button.addEventListener('pointerenter', event => { if (event.pointerType !== 'touch') { hover = button; show(); } });
      button.addEventListener('pointerleave', () => { if (hover === button) hover = null; show(); });
      button.addEventListener('focus', () => { select(button); focus = button; show(); });
      button.addEventListener('blur', () => { focus = null; show(); });
      button.addEventListener('click', () => { select(button); pinned = button; show(); });
      button.addEventListener('keydown', event => {
        const visible = buttons.filter(candidate => !candidate.hidden);
        const offset = { ArrowLeft: -1, ArrowUp: -1, ArrowRight: 1, ArrowDown: 1 }[event.key];
        const index = visible.indexOf(button);
        const target = offset ? visible[(index + offset + visible.length) % visible.length]
          : event.key === 'Home' ? visible[0] : event.key === 'End' ? visible[visible.length - 1] : null;
        if (target) { event.preventDefault(); hover = null; target.focus(); }
      });
    });
    return () => {
      if (!current || current.hidden) select(buttons.find(button => !button.hidden));
      if (pinned?.hidden) pinned = null;
      if (hover?.hidden) hover = null;
      if (focus?.hidden) focus = null;
      show();
    };
  }

  function mount(root, localeIndex, reduced) {
    const section = root.matches('[data-risk-assay]') ? root : root.querySelector('[data-risk-assay]');
    if (!section || section.dataset.riskAssayMounted) return;
    section.dataset.riskAssayMounted = 'true';
    const c = config(localeIndex);
    const one = selector => section.querySelector(selector);
    const all = selector => [...section.querySelectorAll(selector)];
    const write = (selector, text) => { one(selector).textContent = text; };
    const plain = new Intl.NumberFormat(c.lang, { maximumFractionDigits: 1 });
    const decimal = new Intl.NumberFormat(c.lang, { minimumFractionDigits: 2, maximumFractionDigits: 2 });
    const signed = new Intl.NumberFormat(c.lang, { signDisplay: 'exceptZero', minimumFractionDigits: 2, maximumFractionDigits: 2 });
    const coefficient = new Intl.NumberFormat(c.lang, { minimumFractionDigits: 3, maximumFractionDigits: 3 });
    const useMinus = text => text.replace('-', '−');
    const count = number => plain.format(number);
    const stat = (key, value, text = count(value)) => {
      const element = one(`[data-risk-assay-stat="${key}"]`);
      element.textContent = text;
      element.dataset.value = String(value);
    };
    const pressed = (key, value) => all(`[data-risk-assay-${key}]`).forEach(button => {
      button.setAttribute('aria-pressed', String(button.getAttribute(`data-risk-assay-${key}`) === String(value)));
    });
    let feature = 0, mode = 'values', hasRendered = false;
    const stripPoints = all('[data-risk-assay-point]');
    const scatterPoints = all('[data-risk-assay-scatter-point]');
    const updateStripRead = inspect(stripPoints, one('[data-risk-assay-inspect]'), c.readHint);
    const updateScatterRead = inspect(scatterPoints, one('[data-risk-assay-scatter-inspect]'), c.readHint);

    function renderStrip(announce = false) {
      const m = measure(feature);
      const ranks = mode === 'ranks', n = m.ranked.length;
      const byId = new Map(m.ranked.map(row => [row.id, row]));
      // Spread nearby dots vertically without changing their value or rank.
      const lanes = new Map();
      const nudge = [0, -1, 1, -0.5, 0.5, 0];
      for (const cohort of [m.a, m.b]) cohort.forEach(({ id }, i) => lanes.set(id, nudge[i]));
      pressed('feature', feature);
      pressed('mode', mode);
      section.dataset.riskAssayAnimate = String(hasRendered && !reduced?.matches);
      stripPoints.forEach(button => {
        const row = byId.get(button.dataset.riskAssayPoint);
        button.hidden = !row;
        if (!row) { delete button.dataset.value; delete button.dataset.rank; return; }
        const position = ranks ? 100 * (row.rank - 1) / (n - 1) : row.value;
        button.style.setProperty('--risk-assay-x', `${position}%`);
        button.style.setProperty('--risk-assay-y', `${50 + 33 * lanes.get(row.id)}%`);
        button.dataset.value = row.value;
        button.dataset.rank = row.rank;
        button.setAttribute('aria-label', fill(c.point, { id: row.id, group: c.groups[row.group], value: count(row.value), rank: count(row.rank) }));
      });
      all('.risk-assay-track .risk-assay-ticks').forEach(scale => valueTicks.forEach((value, i) => {
        const tick = scale.children[i];
        const label = ranks ? 1 + Math.round((n - 1) * value / 100) : value;
        const position = ranks ? 100 * (label - 1) / (n - 1) : value;
        tick.style.setProperty('--risk-assay-tick', `${position}%`);
        tick.firstElementChild.textContent = count(label);
      }));
      [m.a, m.b].forEach((cohort, i) => write(`[data-risk-assay-observed="${i}"]`, fill(c.observed, { n: cohort.length, total: cohorts[i].length })));
      write('[data-risk-assay-axis]', ranks ? fill(c.rankAxis, { n }) : c.valueAxis);
      write('[data-risk-assay-hint]', ranks ? c.rankHint : c.valueHint);
      stat('wins', m.wins, `${count(m.wins)} / ${count(m.pairs)}`);
      stat('ties', m.ties, count(m.ties));
      stat('u', m.u, `${count(m.u)} / ${count(m.pairs)}`);
      stat('normalised', m.normalised, decimal.format(m.normalised));
      stat('effect', m.effect, useMinus(signed.format(m.effect)));
      stat('magnitude', Math.abs(m.effect), decimal.format(Math.abs(m.effect)));
      stat('strength', m.strength, decimal.format(m.strength));
      const direction = Math.sign(m.ma - m.mb);
      stat('median', direction, c.directions[direction === 1 ? 0 : direction === -1 ? 1 : 2]);
      write('[data-risk-assay-medians]', fill(c.medians, { a: count(m.ma), b: count(m.mb) }));
      const missing = { a: cohorts[0].length - m.a.length, b: cohorts[1].length - m.b.length };
      stat('missing', missing.a + missing.b, fill(c.missing, missing));
      write('[data-risk-assay-adjustment]', fill(c.adjustment, { n: m.a.length, total: cohorts[0].length }));
      write('[data-risk-assay-table-caption]', fill(c.tableCaption, { feature: `${fcode(feature)} · ${c.features[feature]}` }));
      all('[data-risk-assay-column]').forEach(cell => { cell.dataset.riskAssayActive = String(Number(cell.dataset.riskAssayColumn) === feature); });
      all('[data-risk-assay-row-rank]').forEach(cell => {
        const rank = byId.get(cell.dataset.riskAssayRowRank)?.rank;
        cell.textContent = rank === undefined ? '—' : count(rank);
        if (rank === undefined) cell.setAttribute('aria-label', c.absent);
        else cell.removeAttribute('aria-label');
      });
      updateStripRead();
      if (announce) write('[data-risk-assay-live]', fill(c.announce, { feature: c.features[feature], mode: c.modes[Number(ranks)], p: decimal.format(m.normalised), effect: useMinus(signed.format(m.effect)) }));
      hasRendered = true;
    }

    function renderPair(pair, announce = false) {
      const yIndex = pair === 'inverse' ? 1 : 2;
      const { rows, r } = correlate(yIndex);
      pressed('pair', pair);
      const byId = new Map(rows.map(row => [row.id, row]));
      scatterPoints.forEach(button => {
        const row = byId.get(button.dataset.riskAssayScatterPoint);
        button.hidden = !row;
        if (!row) return;
        const xv = row.values[0], yv = row.values[yIndex];
        button.style.setProperty('--risk-assay-x', `${xv}%`);
        button.style.setProperty('--risk-assay-y', `${100 - yv}%`);
        button.setAttribute('aria-label', fill(c.scatterPoint, { id: row.id, group: c.groups[row.group], x: c.features[0], xv: count(xv), y: c.features[yIndex], yv: count(yv) }));
      });
      write('[data-risk-assay-y-axis]', `${fcode(yIndex)} · ${c.features[yIndex]}`);
      const correlation = one('[data-risk-assay-correlation]');
      correlation.dataset.value = String(r);
      correlation.textContent = useMinus(coefficient.format(r));
      write('[data-risk-assay-paired]', fill(c.paired, { n: rows.length, total: packs.length }));
      const group = [0, yIndex].map(index => ({ index, strength: measure(index).strength })).sort((a, b) => b.strength - a.strength);
      write('[data-risk-assay-pair-note]', pair === 'inverse' ? fill(c.inverse, {
        representative: c.features[group[0].index], high: decimal.format(group[0].strength), low: decimal.format(group[1].strength),
      }) : c.contrast);
      updateScatterRead();
      if (announce) write('[data-risk-assay-live]', fill(c.pairAnnounce, { pair: c.pair[yIndex - 1], r: correlation.textContent }));
    }

    all('[data-risk-assay-feature]').forEach(button => button.addEventListener('click', () => {
      feature = Number(button.dataset.riskAssayFeature);
      renderStrip(true);
    }));
    all('[data-risk-assay-mode]').forEach(button => button.addEventListener('click', () => {
      mode = button.dataset.riskAssayMode;
      renderStrip(true);
    }));
    all('[data-risk-assay-pair]').forEach(button => button.addEventListener('click', () => renderPair(button.dataset.riskAssayPair, true)));
    renderStrip();
    renderPair('inverse');
  }

  return { view, mount };
})();

function riskAssayView(localeIndex) {
  return riskAssay.view(localeIndex);
}

function mountRiskAssay(root, localeIndex, reduced) {
  riskAssay.mount(root, localeIndex, reduced);
}
