(() => {
  "use strict";

  // Every vehicle, event, release, score and reading here is invented.
  const release = { day: "2034-05-12", platform: "Paper", audit: "2034-05-14", snapshot: "Demo 01" };
  const rows = [
    { name: "Aster", cohort: "A", score: 60, inputs: [12, 4, 8], contributions: [30, 10, 20] },
    { name: "Birch", cohort: "A", score: 90 },
    { name: "Elm", cohort: "A", score: 60 },
    { name: "Fern", cohort: "A", score: 20 },
    { name: "Iris", cohort: "B", score: 85 },
    { name: "Cedar", cohort: "B", score: 75, inputs: [6, 7, 15], contributions: [15, 15, 45] },
    { name: "Moss", cohort: "B", score: 30 }
  ];
  const event = { name: "Lantern", day: "2034-05-08", contributions: [20, 10, 10] };
  const subjects = rows.filter(row => row.inputs);
  const dimensions = [[0, 1], [2]];
  const sum = values => values.reduce((a, b) => a + b, 0);
  const rank = (score, peers) => 1 + peers.filter(row => row.score > score).length;

  // The workbench displays 0 when cosine is undefined for a zero vector.
  function cosine(a, b, indices) {
    const dot = sum(indices.map(i => a[i] * b[i]));
    const aa = sum(indices.map(i => a[i] ** 2));
    const bb = sum(indices.map(i => b[i] ** 2));
    return { dot, aa, bb, value: aa && bb ? dot / Math.sqrt(aa * bb) : 0 };
  }

  studioCases["risk-workbench"] = ({ locale, e, number, date }) => {
    const t = (zh, en, ja) => [zh, en, ja][locale];
    const snapshot = t("演示 01", release.snapshot, "デモ 01");
    const n = (v, opts) => e(number(v, opts));
    const decimal = v => n(v, { minimumFractionDigits: 3, maximumFractionDigits: 3 });
    const unit = t("分", "pts", "点");
    const cohorts = { all: t("A 与 B 群", "Groups A and B", "A・B 群"), A: t("仅 A 群", "Group A only", "A 群のみ"), B: t("仅 B 群", "Group B only", "B 群のみ") };
    const groups = [t("充电", "Charging", "充電"), t("行驶", "Driving", "走行")];
    const metrics = [t("充电时长指数", "Charge-duration index", "充電時間指数"), t("充电频次指数", "Charge-frequency index", "充電頻度指数"), t("行驶距离指数", "Driving-distance index", "走行距離指数")];
    const modes = { group: t("当前贡献组", "Selected contribution group", "選択中の寄与グループ"), all: t("全部已计分指标", "All scored metrics", "採点対象の全指標") };
    const col = t("指标", "Metric", "指標");
    const scoreLabel = t("发布分数", "Published score", "公表スコア");
    const releaseLabel = t("模型日期", "Model date", "モデル日付");
    const subjectLabel = t("示例车辆", "Example vehicle", "例示車両");
    let subject = subjects[0];
    let cohort = "all";
    let metric = 0;
    let mode = "group";
    const dimension = i => i === 2 ? 1 : 0;
    const peers = () => rows.filter(row => cohort === "all" || row.cohort === cohort).sort((a, b) => b.score - a.score);
    const indices = () => mode === "group" ? dimensions[dimension(metric)] : dimensions.flat();
    const time = day => `<time datetime="${e(day)}">${e(date(day))}</time>`;
    const points = value => `${n(value)} ${e(unit)}`;
    const result = html => `<strong data-case-result>${html}</strong>`;
    const readout = (html, live = false) => `<p class="case-readout"${live ? ' aria-live="polite" aria-atomic="true"' : ""}>${html}</p>`;
    const node = (label, html) => `<li class="case-node" data-case-motion><strong>${e(label)}</strong><div>${html}</div></li>`;
    const flow = nodes => `<ol class="case-flow">${nodes.join("")}</ol>`;
    const table = (headers, data) => `<table class="case-table"><thead><tr>${headers.map(h => `<th scope="col">${e(h)}</th>`).join("")}</tr></thead><tbody>${data.map(([label, ...cells]) => `<tr><th scope="row">${e(label)}</th>${cells.map(cell => `<td>${cell}</td>`).join("")}</tr>`).join("")}</tbody></table>`;
    const controls = (key, label, choices, active) => `<div class="case-controls"><label style="display:grid;gap:.25rem;max-inline-size:100%">${e(label)}<select style="max-inline-size:100%;min-inline-size:0" data-wb-control="${key}">${choices.map(([id, name]) => `<option value="${e(id)}"${id === active ? " selected" : ""}>${e(name)}</option>`).join("")}</select></label></div>`;
    const view = name => `<div data-wb-view="${name}">${views[name]()}</div>`;
    const figure = (caption, name) => `<figure class="case-figure"><figcaption>${e(caption)}</figcaption>${view(name)}</figure>`;

    const views = {
      preview: () => `<p class="case-readout"><strong>${e(subject.name)}</strong> · ${time(release.day)}<br>${e(scoreLabel)}: ${points(subject.score)}</p>`,
      release: () => flow([
        node(releaseLabel, `${time(release.day)} · ${e(release.platform)}`),
        node(subjectLabel, `${e(subject.name)} · ${e(t("电池群", "Battery group", "電池群"))} ${e(subject.cohort)}`),
        node(scoreLabel, result(points(subject.score)))
      ]),
      rank() {
        const pool = peers();
        const relative = pool.includes(subject)
          ? `${result(`${n(rank(subject.score, pool))} / ${n(pool.length)}`)} · ${e(t("同分并列", "Equal scores share a rank", "同点は同順位"))}`
          : e(t("车辆不在所选群内，无群内名次。", "The vehicle is outside this cohort and has no rank within it.", "選択車両は集団外のため、集団内順位はありません。"));
        return `${readout(`${e(subject.name)} · ${points(subject.score)} — ${relative}`, true)}
          ${table([t("名次 · 车辆", "Rank · vehicle", "順位・車両"), `${scoreLabel} (0–100)`], pool.map(row => [
            `${number(rank(row.score, pool))} · ${row.name}${row === subject ? " ◇" : ""}`,
            `<span tabindex="0" title="${e(row.name)}: ${points(row.score)}" aria-label="${e(row.name)}: ${points(row.score)}" data-case-motion>${points(row.score)}<svg aria-hidden="true" width="104" height="10" viewBox="0 0 104 10"><path d="M2 5H102" stroke="currentColor" opacity=".28"/><path d="M2 2H${row.score - 1}a3 3 0 0 1 0 6H2Z" fill="currentColor"/></svg></span>`
          ]))}<small>${e(t("◇ 为所选车辆。", "◇ marks the selected vehicle.", "◇ は選択車両です。"))}</small>`;
      },
      drill() {
        const d = dimension(metric);
        return `${flow(groups.map((label, i) => node(label, `${points(sum(dimensions[i].map(j => subject.contributions[j])))}${i === d ? ` · ${e(t("展开", "open", "展開中"))}` : ""}`)))}
          ${table([col, t("模型输入（指数）", "Model input (index)", "モデル入力（指数）"), t("贡献（分）", "Contribution (pts)", "寄与（点）")], dimensions[d].map(i => [i === metric ? `◇ ${metrics[i]}` : metrics[i], n(subject.inputs[i]), n(subject.contributions[i])]))}
          ${readout(`${e(groups[d])} → ${e(metrics[metric])}: ${result(points(subject.contributions[metric]))}`, true)}`;
      },
      similarity() {
        const ii = indices();
        const { value } = cosine(subject.contributions, event.contributions, ii);
        return `${readout(`${e(t("余弦相似度", "Cosine similarity", "コサイン類似度"))} ${result(decimal(value))} · ${e(mode === "group" ? groups[dimension(metric)] : modes.all)}`, true)}
          ${table([col, `${subject.name} (${unit})`, `${event.name} (${unit})`], ii.map(i => [metrics[i], n(subject.contributions[i]), n(event.contributions[i])]))}
          <small>${e(t("虚构事件", "Fictional event", "架空事例"))} ${e(event.name)} · ${time(event.day)}</small>`;
      },
      rankMath() {
        const pool = peers();
        const r = rank(subject.score, pool);
        const calculation = pool.includes(subject) ? `1 + ${n(r - 1)} = ${n(r)}` : e(t("车辆不在群内", "Vehicle outside cohort", "対象車両は集団外"));
        return `${table([cohorts[cohort], `${scoreLabel} (${unit})`], pool.map(row => [row.name, n(row.score)]))}
          ${readout(`${e(subject.name)} (${points(subject.score)}): ${calculation} · ${e(t("分母", "denominator", "分母"))} ${n(pool.length)}`)}`;
      },
      cosineMath() {
        const ii = indices();
        const { dot, aa, bb, value } = cosine(subject.contributions, event.contributions, ii);
        const vector = row => `${e(row.name)} (${ii.map(i => n(row.contributions[i])).join(", ")})`;
        return `${readout(`${vector(subject)} · ${vector(event)}`)}<p>${n(dot)} ÷ √(${n(aa)} × ${n(bb)}) ≈ ${decimal(value)}</p>`;
      }
    };

    return {
      lede: t("从一条已发布的排名出发，查清所用版本、同群位置和推高分数的指标。", "Start with a published rank, then check its release, its position among peers and the metrics behind the score.", "公表順位を出発点に、参照した版、集団内での順位、スコアを押し上げた指標を確認します。"),
      impact: {
        title: t("调查人员能回到同一版证据", "Investigators can return to the same evidence", "調査担当者が同じ版の根拠に戻れる"),
        text: t("我负责调查流程、技术方案、验收与交付，开发有 AI 协助。工作台把个案、参考群体和打分依据放在一起。它读取发布结果，不重新评分，也不做诊断。", "I owned the investigation workflow, technical design, acceptance and delivery, with AI-assisted development. The workbench brought cases, peers and scoring evidence together. It reads published results; it does not rescore vehicles or make diagnoses.", "調査フロー、技術設計、受入検証、提供を担当し、開発には AI を活用しました。個別事例・参照集団・採点根拠を一か所で確認できます。公表結果を参照するもので、再採点や診断は行いません。")
      },
      example: {
        title: t("虚构演示：同一批次，两辆车", "Fictional example: one release, two vehicles", "架空の例：同じ公表版の二台"),
        html: `<p>${e(t("在假想批次中打开一辆车。切换参考群体只改比较结果，不改已发布分数。", "Open a vehicle from an invented release. Switching peers changes the comparison, not the published score.", "架空の公表版から車両を選びます。参照集団を変えても公表スコアは変わりません。"))}</p>${controls("subject", subjectLabel, subjects.map(row => [row.name, row.name]), subject.name)}${view("preview")}`
      },
      steps: [
        {
          title: t("我打开的是哪一版？", "Which release am I looking at?", "どの公表版を見ているか？"),
          text: t("先锁定模型日期与车型平台，再打开这辆车。之后的比较都沿用这条记录。", "Pin the model date and vehicle platform before opening the vehicle. The following comparisons keep this published row fixed.", "モデル日付と車両プラットフォームを固定してから車両を開きます。以降は同じ公表行を参照します。"),
          html: figure(t("已锁定的发布记录", "Pinned publication", "固定した公表記録"), "release")
        },
        {
          title: t("换一组车，名次会变吗？", "What changes when I switch peers?", "比較相手を変えると順位はどう変わるか？"),
          text: t("从两群切到车辆所在的一群。分数不动，只重数还有几辆车排在它前面。", "Switch from both groups to the vehicle’s own group. Its score stays put; only the number of vehicles ahead changes.", "両群から車両が属する群に切り替えます。スコアは固定し、上位に何台いるかを数え直します。"),
          html: controls("cohort", t("参考群体", "Peer cohort", "参照集団"), Object.entries(cohorts), cohort) + figure(t("参考群体中的发布分数", "Published scores in the peer cohort", "参照集団の公表スコア"), "rank")
        },
        {
          title: t("哪些指标推高了分数？", "Which metrics moved the score?", "どの指標がスコアを押し上げたか？"),
          text: t("展开一组贡献，看单个指标。输入是计算所用的值；贡献才是发布记录里的分值。各组的贡献分相加，可核对发布分数。", "Open a contribution group to inspect one metric. Inputs are values used in calculation; contributions are the points in the published record. Add up the group points to check the published score.", "寄与グループから個別指標を開きます。モデル入力は計算に使う値で、寄与は公表記録に残る点数です。各群の寄与点を足して公表スコアと照合できます。"),
          html: controls("metric", t("展开指标", "Inspect a metric", "指標を開く"), metrics.map((label, i) => [String(i), `${groups[dimension(i)]} · ${label}`]), String(metric)) + figure(t("从贡献组追到指标", "From group to metric", "寄与グループから個別指標へ"), "drill")
        },
        {
          title: t("和另一个事件哪里相似？", "How is this like another event?", "別の事例とは何が似ているか？"),
          text: t("把刚选的贡献组与一件虚构事件逐项对齐，也可扩大到所有已计分指标。贡献结构相似不代表原因相同。", "Align the selected contribution group with a fictional event, metric by metric, or widen the comparison to all scored metrics. Similar contributions do not establish a common cause.", "選択した寄与グループを架空事例と指標ごとにそろえます。採点対象の全指標に広げることもできます。寄与の構成が似ていても、原因が同じとは限りません。"),
          html: controls("mode", t("比较范围", "Comparison scope", "比較範囲"), Object.entries(modes), mode) + figure(t("按同一指标排列的贡献向量", "Contribution vectors aligned by metric", "指標順をそろえた寄与ベクトル"), "similarity")
        }
      ],
      evidence: [{
        title: t("从排查顺序到个案证据", "From review order to case evidence", "確認順から個別事例の根拠へ"),
        text: t("名次不告诉调查人员应该查什么。把贡献、个案历史和参考群体并排，才便于看出是一次波动还是持续信号。工作台辅助人工复核，不是实时预警。", "A rank does not tell an investigator what to check. Putting contributions, case history and peers together helps distinguish a spike from a sustained signal. The workbench supports human review; it is not a live alerting service.", "順位だけでは確認項目は決まりません。寄与・個別事例の履歴・参照集団を合わせると、一時的な変動か継続した兆候かを追えます。人による確認を支援するもので、リアルタイム警報ではありません。")
      }],
      notes: [
        {
          title: t("复算并列排名", "Recalculate the exact rank", "正確な順位を再計算する"),
          text: t("名次 = 1 + 分数严格高于目标的车辆数。分母是所选电池群内有分数的常规车辆，包括未用于训练的车辆；不含事件个案，缺失分数也不算零。共享直方图可近似估计指标分位，但不决定这里的精确排名。", "Rank = 1 + the count of scores strictly above the target. The denominator is all scored regular vehicles in the selected battery cohorts, including those not used in training. Event cases are excluded; a missing score is not zero. Shared histogram bins can approximate metric percentiles but do not determine the exact rank.", "順位は対象値より厳密に高いスコアの台数に 1 を足します。分母は選んだ電池群で採点済みの通常車両で、学習対象外も含みます。事例車両は含めず、欠損スコアもゼロとは見なしません。共通ビンのヒストグラムは指標のパーセンタイルの近似用で、正確な順位には使いません。"),
          html: view("rankMath")
        },
        {
          title: t("用对齐的贡献复算余弦", "Recalculate cosine on aligned contributions", "指標順をそろえてコサインを再計算する"),
          text: t("点积除以两个向量长度的乘积。比较的是已计分指标的贡献，不是输入。零向量时数学上无定义，界面约定显示 0，不代表确知不相似。缺失贡献不能擅自填零；一维同号的非零值给出 1，不等于分值接近。", "Divide the dot product by the product of vector lengths. Compare scored contributions, not model inputs. Cosine is undefined for a zero vector; the display convention is 0, not evidence of dissimilarity. Do not fill missing contributions with zero. In one dimension, two nonzero values of the same sign yield 1 even when the points differ.", "内積を二つのベクトルの長さの積で割ります。比べるのは採点対象の寄与であり、モデル入力ではありません。ゼロベクトルでは未定義で、表示上の 0 は非類似の根拠ではありません。欠損は勝手にゼロにせず、一次元で同符号の非ゼロ値が 1 でも点数が近いとは限りません。"),
          html: view("cosineMath")
        },
        {
          title: t("发布、审计与事件的日期不同", "Release, audit and event dates are distinct", "公表日・監査日・事例日は別のもの"),
          text: t("模型日期与车型平台选定发布批次，车辆键定位记录，电池群在批次内筛选。另核对审计运行日与群体快照版本；缺少可核验的历史快照就不提供群体对照。事件证据按车辆、确切事件日期和经审计的实验匹配。", "The model date and vehicle platform select the release, the vehicle key identifies the row, and battery cohorts filter within that release. Check the separate audit run date and cohort snapshot version. A historical release without a verifiable snapshot lacks a peer comparison. Match event evidence by vehicle, exact event date and audited experiment.", "モデル日付と車両プラットフォームで公表版を特定し、車両キーで行を指定します。電池群は版の内側で絞ります。実行監査日と集団スナップショットの版も確認し、検証可能な過去のスナップショットがなければ集団比較はしません。事例の根拠は車両・正確な事例日・監査済み実験で照合します。"),
          html: `<dl class="case-terms"><div><dt>${e(releaseLabel)}</dt><dd>${time(release.day)} · ${e(release.platform)}</dd></div><div><dt>${e(t("审计运行日", "Audit run date", "実行監査日"))}</dt><dd>${time(release.audit)}</dd></div><div><dt>${e(t("群体快照", "Cohort snapshot", "集団スナップショット"))}</dt><dd>${e(snapshot)}</dd></div><div><dt>${e(t("事件日期", "Event date", "事例日"))}</dt><dd>${time(event.day)}</dd></div></dl>`
        }
      ],
      mount({ root, signal, restart, refreshMotion }) {
        const update = (...names) => {
          for (const name of names) for (const el of root.querySelectorAll(`[data-wb-view="${name}"]`)) el.innerHTML = views[name]();
        };
        root.addEventListener("change", ({ target }) => {
          const { value } = target;
          switch (target.dataset.wbControl) {
            case "subject": {
              const next = subjects.find(row => row.name === value);
              if (!next || next === subject) return;
              subject = next;
              update(...Object.keys(views));
              restart(target);
              return;
            }
            case "cohort":
              cohort = value;
              update("rank", "rankMath");
              break;
            case "metric":
              metric = Number(value);
              update("drill", "similarity", "cosineMath");
              break;
            case "mode":
              mode = value;
              update("similarity", "cosineMath");
              break;
            default: return;
          }
          refreshMotion();
        }, { signal });
      }
    };
  };
})();
