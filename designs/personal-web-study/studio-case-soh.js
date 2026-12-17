"use strict";
(() => {
 // All vehicle histories, scores, limits and forecasts are synthetic.
 const treated = [
  { id: "A1", score: .26, km: 24, soh: [89.5, 88.5, 87.6], rate: 1.45, travel: 2 },
  { id: "A2", score: .43, km: 30, soh: [88, 87, 86], rate: 1.55, travel: 2.2 },
  { id: "A3", score: .61, km: 37, soh: [86.8, 85.2, 83.7], rate: 1.65, travel: 2.8 },
  { id: "A4", score: .93, km: 64, soh: [84, 82.9, 81.7], rate: 2, travel: 4 },
 ];
 const controls = [
  { id: "B1", score: .25, km: 23, soh: [89.4, 88.2, 86.7] },
  { id: "B2", score: .45, km: 29, soh: [88.2, 86.8, 85.1] },
  { id: "B3", score: .58, km: 39, soh: [86.7, 85.2, 83.4] },
  { id: "B4", score: .08, km: 12, soh: [92.2, 91.5, 90.5] },
 ];
 const pairs = [];
 const omitted = [];
 const available = [...controls];
 const caliper = .06;
 for (const a of treated) {
  const closest = available.map((b, i) => ({ b, i, gap: Math.abs(a.score - b.score) })).sort((x, y) => x.gap - y.gap || x.i - y.i)[0];
  if (!closest || closest.gap > caliper) omitted.push(a);
  else {
   pairs.push([a, closest.b]);
   available.splice(closest.i, 1);
  }
 }
 const mean = xs => xs.reduce((sum, x) => sum + x, 0) / xs.length;
 const variance = xs => { const m = mean(xs); return xs.reduce((sum, x) => sum + (x - m) ** 2, 0) / (xs.length - 1); };
 const smd = (a, b) => (mean(a) - mean(b)) / Math.sqrt((variance(a) + variance(b)) / 2);
 const months = [0, 3, 6];
 const cohort = rows => months.map((_, i) => mean(rows.map(row => row.soh[i])));
 const change = row => row.soh[2] - row.soh[0];
 const contrast = mean(pairs.map(([a, b]) => change(a) - change(b)));
 const matched = [pairs.map(pair => pair[0]), pairs.map(pair => pair[1])];
 const curves = [matched.map(cohort), [treated[1].soh, [88, 86.6, 85.2]]];
 const cutoff = 78, kmLimit = 65, horizon = 18, unitCost = 200, initialReduction = 20;
 const advance = (soh, rate, reduction) => soh - (rate + (90 - soh) / 100) * (1 - reduction / 100);
 const project = (row, reduction) => {
  let soh = row.soh[2];
  let first;
  for (let month = 8; month <= horizon; month += 2) {
   soh = advance(soh, row.rate, reduction);
   if (!first && soh < cutoff) first = { month, km: row.km + row.travel * month / 2 };
  }
  return { first, end: soh, eligible: Boolean(first && first.km <= kmLimit) };
 };
 const forecasts = reduction => treated.map(row => project(row, reduction));
 const count = xs => xs.filter(x => x.eligible).length;
 const baseline = forecasts(0);
 const initial = forecasts(initialReduction);

 studioCases["battery-longevity"] = ({ locale, e, number }) => {
  const t = (...s) => s[locale];
  const n = (x, digits = 0) => number(x, { maximumFractionDigits: digits });
  const pct = (x, digits = 1) => number(x / 100, { style: "percent", maximumFractionDigits: digits });
  const each = (xs, fn) => xs.map(fn).join("");
  const row = (cells, motion = false) => `<tr${motion ? " data-case-motion" : ""}><th scope="row">${e(cells[0])}</th>${each(cells.slice(1), c => `<td>${e(c)}</td>`)}</tr>`;
  const table = (heads, rows, caption = "", attrs = "") => `<div class="case-table-wrap"><table class="case-table">${caption ? `<caption>${e(caption)}</caption>` : ""}<thead><tr>${each(heads, h => `<th scope="col">${e(h)}</th>`)}</tr></thead><tbody ${attrs}>${rows}</tbody></table></div>`;
  const button = (key, value, text, pressed) => `<button type="button" data-soh-${key}="${e(value)}"${pressed === undefined ? "" : ` aria-pressed="${pressed}"`}>${e(text)}</button>`;
  const group = (name, html) => `<div class="case-controls" role="group" aria-label="${e(name)}">${html}</div>`;
  const figure = (body, caption) => `<figure class="case-figure">${body}<figcaption>${e(caption)}</figcaption></figure>`;
  const node = (title, html) => `<div class="case-node" data-case-motion><strong>${e(title)}</strong><p>${html}</p></div>`;
  const flow = (...nodes) => `<div class="case-flow">${nodes.join("")}</div>`;
  const result = (key, content) => `<strong data-case-result="soh-${key}" data-soh-text="${key}">${e(content)}</strong>`;
  const pp = t("个百分点", "pp", "ポイント");
  const km = t("千公里", "thousand km", "千 km");
  const month = m => t(`第 ${n(m)} 月`, `Month ${n(m)}`, `${n(m)} か月目`);
  const monthHead = t("月", "Month", "月");
  const vehicle = t("车辆", "Vehicle", "車両");
  const groupA = t("措施组", "Intervention", "対策あり");
  const groupB = t("对照组", "No intervention", "対策なし");
  const series = [[groupA, groupB], [t("A2 实测", "A2 observed", "A2 実測"), t("A2 无措施预测", "A2 no-intervention forecast", "A2 対策なしの予測")]];
  const omission = t(`${omitted[0].id} 和 ${available[0].id} 没有在允许的分数差内配对，不用于两组轨迹的比较。`, `${omitted[0].id} and ${available[0].id} had no partner within the allowed score gap and are left out of the cohort curves.`, `${omitted[0].id} と ${available[0].id} は許容差内で組めず、群の推移の比較には含めません。`);
  const contrastText = `${number(contrast, { maximumFractionDigits: 2, signDisplay: "exceptZero" })} ${pp}`;
  const balanceRows = [[treated, controls], matched].map(([a, b], i) => {
   const am = a.map(x => x.km), bm = b.map(x => x.km);
   const label = i ? t("匹配后", "After", "マッチング後") : t("匹配前", "Before", "マッチング前");
   return row([label, n(mean(am), 1), n(mean(bm), 1), n(Math.abs(smd(am, bm)), 2)], true);
  }).join("");
  const graph = which => {
   // Deliberately monochrome: mark shape and dashes identify each series.
   const x = i => 43 + i * 112;
   const y = value => (112 - (value - 82) * 12).toFixed(2);
   const label = (value, x, y, anchor) => `<text x="${x}" y="${y}" dy=".32em" text-anchor="${anchor}" stroke="none" fill="currentColor">${e(value)}</text>`;
   const grid = each([82, 84, 86, 88, 90], tick => `<path d="M43 ${y(tick)}H267" opacity=".22"/>${label(pct(tick, 0), 38, y(tick), "end")}`);
   const tracks = each(curves[which], (track, j) => `<g data-case-motion><polyline points="${track.map((v, i) => `${x(i)},${y(v)}`).join(" ")}" fill="none" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"${j ? ' stroke-dasharray="5 4"' : ""}/>${each(track, (v, i) => j ? `<rect x="${x(i) - 4}" y="${y(v) - 4}" width="8" height="8" fill="none" stroke-width="1.5"/>` : `<circle cx="${x(i)}" cy="${y(v)}" r="4" fill="currentColor" stroke="none"/>`)}</g>`);
   return `<svg viewBox="0 0 312 142" width="100%" aria-hidden="true"><g stroke="currentColor" font-size="12">${grid}${tracks}${each(months, (m, i) => label(n(m), x(i), 128, "middle"))}${label(t("月", "mo", "月"), 306, 128, "end")}</g></svg>`;
  };
  const readPoint = (which, i) => `${month(months[i])} · ${series[which][0]} ${pct(curves[which][0][i])} · ${series[which][1]} ${pct(curves[which][1][i])}`;
  const crossing = item => item.first ? `${n(item.first.month)} · ${n(item.first.km, 1)}` : "—";
  const projectionRows = xs => each(treated, (a, i) => row([a.id, crossing(baseline[i]), crossing(xs[i]), xs[i].eligible ? t("计入", "Yes", "対象") : t("不计", "No", "対象外")], true));
  const detailRows = xs => each(treated, (a, i) => row([a.id, pct(baseline[i].end, 2), pct(xs[i].end, 2)]));
  const quotient = xs => `${n(count(xs))} / ${n(treated.length)}`;
  const valuation = xs => `${n(count(xs))} × ${n(unitCost)} = ${n(count(xs) * unitCost)}`;
  const worked = reduction => {
   const a = treated[1], s = a.soh[2];
   return `A2 · ${n(s, 1)} − [${n(a.rate, 2)} + (90 − ${n(s, 1)}) / 100] × (1 − ${n(reduction / 100, 2)}) = ${pct(advance(s, a.rate, reduction), 3)}`;
  };
  const status = (preview, applied) => preview === applied ? t("已应用", "Applied", "適用済み") : t("预览，尚未应用", "Preview, not applied", "プレビュー・未適用");

  return {
   lede: t("我把条件相近的车辆配对，再用健康度预测评估电池延寿措施的潜在价值。", "I matched comparable vehicles and forecast battery health to evaluate the potential value of extending battery life.", "条件の近い車両をマッチングし、バッテリーの健全度を予測して、寿命を延ばす対策の価値を評価しました。"),
   impact: {
    title: t("为延寿措施提供比较依据", "Evidence for comparing longevity options", "寿命を延ばす対策を比較する材料に"),
    text: t("分析让工程和售后能讨论哪些措施值得试、哪些车辆可能受益，以及用户体验与质保约束。工程团队决定可行控制和是否实施；模型预测的质保影响不是实际节省。", "The analysis helped engineering and after-sales weigh which options to try, who might benefit and what constraints mattered. Engineering decided what to implement. Warranty impact was projected, not realised savings.", "どの対策を試すか、どの車両が恩恵を受けそうかを、使い勝手や保証条件とあわせて議論する材料になりました。実施は技術チームが判断します。保証への影響は推計で、実際の節約額ではありません。"),
   },
   example: {
    title: t("两组车、两条基准", "Two groups, two baselines", "二つの車両群と二つの比較基準"),
    html: figure(flow(node(t("比较起点 · 第 0 月", "Comparison starts · Month 0", "比較開始・0 か月目"), e(t("4 台采用措施，4 台未采用。", "Four vehicles begin an intervention; four do not.", "対策を始めた車両が 4 台、始めなかった車両が 4 台。"))), node(t("随访结束 · 第 6 月", "Follow-up ends · Month 6", "追跡終了・6 か月目"), e(t("观察期到此为止；质保情景从这里向后推。", "Observation ends here; the warranty scenario starts from this point.", "観測はここまで。保証のシナリオ予測はここから始めます。")))), t("车辆、门槛和模型参数均为虚构。SOH 是电池健康度，用百分比表示。", "Vehicles, cutoffs and model parameters are fictional. SOH is battery state of health, expressed as a percentage.", "車両・しきい値・モデルの値はすべて架空です。SOH は電池の健全度を百分率で表します。")),
   },
   steps: [
    { title: t("从哪个时点开始比较？", "Where does the comparison start?", "どの時点から比較するか？"), text: t("第 0 月锁定措施前信息，按是否采用虚构措施分组。不用后来的健康度挑对照，也不回填第 0 月作出的预测。", "At month 0, freeze pre-intervention inputs and group vehicles by whether they begin the fictional intervention. Follow-up SOH cannot select controls or train the forecast made at that time.", "0 か月目で対策前の情報を固定し、架空の対策を始めたかどうかで群を分けます。その後の SOH は対照の選定や、その時点で作る予測の学習には使いません。"), html: figure(flow(node(t("第 0 月之前", "Before month 0", "0 か月目より前"), e(t("已有使用记录、累计里程、健康度历史。", "Usage history, accumulated mileage and prior SOH.", "使用履歴、累計走行距離、これまでの SOH。"))), node(t("第 0 月 · 锁定", "Month 0 · Freeze", "0 か月目・固定"), e(t("记录起始 SOH 和组别；冻结倾向分数与无措施预测。", "Record starting SOH and group; freeze propensity scores and the no-intervention forecast.", "開始時の SOH と群を記録し、傾向スコアと対策なしの予測を固定。"))), node(t("第 3、6 月 · 只看结果", "Months 3 and 6 · Outcomes", "3・6 か月目・結果"), e(t("用后续实测比较两组，并检视第 0 月预测。", "Compare subsequent observations across groups and against the month-0 forecast.", "追跡時の実測で群を比較し、0 か月目の予測と照合。")))), t("第 6 月实测是新情景的起点，不回写第 0 月的预测。", "Month-6 readings seed a new scenario. They never revise the month-0 forecast.", "6 か月目の実測値は新しいシナリオの初期値に使い、0 か月目の予測にはさかのぼって使いません。")) },
    { title: t("谁能配成对照？", "Which vehicles make a fairer comparison?", "どの車両を対照にできるか？"), text: t("用事前倾向评分找最近的对照，每台只用一次。除了看配对数，还要检查匹配后事前特征是否更接近。", "Pair the nearest pre-intervention propensity scores without reusing a control. Count the pairs, then check whether pre-intervention characteristics are closer.", "対策前の情報から得た傾向スコアが近い車両を、一度ずつ対照に使います。組数に加え、対策前の特徴の差が縮まったかを確認します。"), html: figure(`<p class="case-readout">${result("pairs", `${n(pairs.length)} / ${n(treated.length)}`)} · ${e(t("措施组车辆配成对照", "intervention vehicles matched", "台の対策車両がマッチ"))}</p>${table([groupA, groupB, t("分数差", "Score gap", "スコア差")], each(pairs, ([a, b]) => row([a.id, b.id, n(Math.abs(a.score - b.score), 2)], true)))}${table([t("里程均值", "Mean mileage", "平均走行距離"), groupA, groupB, "|SMD|"], balanceRows, `${t("措施前累计里程", "Mileage before intervention", "対策前の累計走行距離")} · ${km}`)}`, omission) },
    { title: t("两条基准各在比什么？", "What does each baseline compare?", "それぞれ何と比べているか？"), text: t("群体对照比较配对后两组的实测；单车对照比较实测与实施前冻结的无措施预测。预测线不是第二次实测。", "The matched cohorts compare paired groups’ observations. The single-vehicle view compares measurements with a frozen pre-intervention forecast. A forecast is not a second set of measurements.", "対照群との比較は、組にした両群の実測値を見ます。単一車両の比較では、実測を対策前に固定した予測と照らします。予測は別の実測値ではありません。"), html: `${group(t("选择轨迹基准", "Choose a trajectory baseline", "比較基準を選ぶ"), button("view", 0, t("匹配群体", "Matched cohorts", "マッチした群"), true) + button("view", 1, t("单车实测和预测", "One vehicle vs forecast", "1 台の実測と予測"), false))}${each(curves, (_, i) => `<div data-soh-chart="${i}"${i ? " hidden" : ""}>${figure(`<p><strong>${e(t("电池健康度 (SOH)", "Battery state of health (SOH)", "電池の健全度 (SOH)"))}</strong></p>${graph(i)}<p><span aria-hidden="true">● ━ </span>${e(series[i][0])} · <span aria-hidden="true">□ ╍ </span>${e(series[i][1])}</p>${group(t("读取月份", "Read a checkpoint", "月ごとの値を読む"), each(months, (m, j) => button("point", j, month(m), j === 2)))}<p class="case-readout" data-soh-point-value aria-live="polite">${e(readPoint(i, 2))}</p>`, i ? t("虚线是第 0 月固定的预测，不是另一台车。", "The dashed line is the frozen month-0 forecast, not another vehicle.", "破線は 0 か月目に固定した予測で、別の車両の実測ではありません。") : t("两条线均为实测均值，只纳入配对车辆。", "Both lines are observed means over matched vehicles only.", "両線とも、マッチした車両だけで求めた実測の平均です。"))}</div>`)}<p class="case-readout">${e(t("第 0 至 6 月配对变化差", "Paired change contrast, months 0–6", "0〜6 か月目の変化量の組内差"))} · ${result("contrast", contrastText)}</p>` },
    { title: t("改变情景后，有多少台在质保内跨线？", "How many cross the warranty line under this scenario?", "この条件で保証内にしきい値を下回るのは何台か？"), text: t("从第 6 月实测继续推算。调节后续每期衰减的降幅，应用后重算符合示意质保时间和里程条件的跨线台数。", "Start a fresh projection from month 6. Adjust the reduction in forecast decline per period, then apply it to recalculate crossings within the illustrative warranty limits.", "6 か月目の実測から新たに予測します。各期の劣化の抑制率を調整し、適用後に例示の保証期間・走行距離内でしきい値を下回る台数を数え直します。"), html: `<div class="case-controls"><label for="soh-reduction">${e(t("每期预测衰减降幅（%）", "Reduction in forecast decline per period (%)", "各期の予測劣化を抑える割合（%）"))}</label><input type="range" id="soh-reduction" data-soh-reduction min="0" max="50" step="10" value="${initialReduction}"><output for="soh-reduction" data-soh-text="preview">${e(pct(initialReduction, 0))}</output>${button("apply", "scenario", t("应用情景", "Apply scenario", "シナリオを適用"))}</div><p data-soh-text="status" aria-live="polite">${e(status(initialReduction, initialReduction))}</p>${figure(`${flow(node(t("无降幅 · 基线", "No reduction · Baseline", "抑制なし・基準"), result("baseline", quotient(baseline))), node(t("已应用情景", "Applied scenario", "適用後のシナリオ"), `${result("crossings", quotient(initial))} · ${result("applied", pct(initialReduction, 0))}`))}${table([vehicle, t("无降幅", "No reduction", "抑制なし"), t("情景", "Scenario", "シナリオ"), t("情景计入？", "Counts?", "対象？")], projectionRows(initial), `${t("首次低于门槛：月", "First below cutoff: month", "初めて下回る時点：月")} · ${km}`, "data-soh-projections")}`, t(`只数第 ${n(horizon)} 月以内、里程不超过 ${n(kmLimit)} 千公里时低于 ${pct(cutoff, 0)} 的车辆。预测覆盖措施组 4 台车，包括未配对的 A4。`, `Count a vehicle below ${pct(cutoff, 0)} only through month ${n(horizon)} and at no more than ${n(kmLimit)} thousand km. Projection covers all four intervention vehicles, including unmatched A4.`, `${n(horizon)} か月目まで、かつ累計 ${n(kmLimit)} 千 km 以下で ${pct(cutoff, 0)} を下回る車両を数えます。未マッチの A4 も含め、対策群 4 台が予測対象です。`))}` },
   ],
   evidence: [
    { title: t("分析筛选候选，工程决定实施", "Analysis narrowed the options; engineering owned implementation", "分析で候補を絞り、実施は技術チームが判断"), text: t("我从历史使用记录中筛出可比样本，比较不同暴露区间的局部差异，再把工程提供的可行调整代入衰减模型；售后补充用户体验和质保约束。", "I screened historical usage records for comparable vehicles, estimated local contrasts across exposure bands, and modelled changes that engineering considered feasible. After-sales brought warranty and customer constraints.", "使用履歴から比較可能な車両を選び、使用条件の区間ごとに局所的な差を検討しました。技術チームが実行可能と考える案を劣化モデルに入れ、利用者への影響や保証条件はアフターサービス側と確認しました。") },
    { title: t("短期观测不等于长期收益", "Short follow-up is not realised long-run value", "短期の観測と長期の見込みは別"), text: t("阶段性评估同时参考可比的未干预群体和单车无措施预测。后续观察可以更新长期情景，但不能把预测写成已兑现的收益。", "Staged evaluation used both comparable untreated vehicles and forecasts made before intervention. Follow-up can inform long-run scenarios, not turn projections into realised savings.", "段階的な評価では比較可能な未対策車両と、対策前に作った単一車両の予測を別々に参照しました。追跡結果で長期の見通しは更新できますが、見通しは実際の節約額とは異なります。") },
   ],
   notes: [
    { title: t("匹配、重叠与局部效应", "Matching, overlap and the local effect", "マッチング、重なり、局所的な効果"), text: t("倾向评分是给定事前变量后接受处理的估计概率。项目用 logit 估分；本页直接提供虚构分数，按 A 组编号顺序做 1:1 最近邻匹配，不放回。", "A propensity score estimates the probability of treatment given pre-treatment covariates. The project used logistic regression; this demo supplies fictional scores and matches in A-vehicle order, 1:1 nearest without replacement.", "傾向スコアは、対策前の変数を条件とした処置割り当ての推定確率です。実務ではロジスティック回帰を使いました。デモでは仮の値を使い、A 群の番号順に最近傍を 1 対 1、非復元で割り当てます。"), html: `${table([vehicle, t("倾向评分", "Propensity score", "傾向スコア"), `${t("事前里程", "Pre-intervention mileage", "対策前の走行距離")} (${km})`], each([...treated, ...controls], a => row([a.id, n(a.score, 2), n(a.km)])), `${t("允许分数差 ≤", "Allowed score gap ≤", "許容スコア差 ≤")} ${n(caliper, 2)}`)}<p>${e(t("里程 SMD = 两组均值之差 ÷ √[(两组样本方差之和) / 2]，图中展示绝对值。配对变化差 = 各配对「措施组 SOH 变化 − 对照组 SOH 变化」的均值。", "Mileage SMD is the difference in means divided by √[(sum of the two sample variances) / 2]; the display uses its magnitude. The paired contrast averages intervention minus control SOH changes within each pair.", "走行距離の SMD は、平均差を √[(両群の標本分散の和) / 2] で割った値です。表示は絶対値です。組ごとに対策車と対照車の SOH 変化量の差を求め、平均します。"))}</p>${table([t("配对", "Pair", "組"), `${groupA} (${pp})`, `${groupB} (${pp})`], each(pairs, ([a, b]) => row([`${a.id} / ${b.id}`, n(change(a), 1), n(change(b), 1)])))}<p class="case-readout">${e(contrastText)}</p><p>${e(t("只有在有重叠、处理定义一致且未测混杂充分受控时，配对差才可估计比较范围内的已处理者平均效应（局部 ATT）。里程平衡不能证明这些条件，也不能外推到未匹配车辆。", "A paired contrast can estimate a local average treatment effect on treated vehicles (ATT) only with overlap, consistent treatment and no material unmeasured confounding. Balance on mileage alone establishes neither causality nor applicability to omitted vehicles.", "重なりがあり、処置の定義が一貫し、未測定の交絡が無視できる場合に限り、組内差から比較範囲内の処置群の平均効果（局所 ATT）を推定できます。走行距離が揃っても、因果関係や対象外車両への適用は保証されません。"))}</p>` },
    { title: t("滚动检查预测，不拿结果倒推过去", "Backtest from rolling cutoffs", "予測の起点をずらして検証する"), text: t("逐次选择历史预测时点，只用当时可用的信息拟合；在留出车辆上按跨度查误差、偏差和漂移。递推用上一步预测，不偷换成未来实测。实施后的实测与无措施预测之差，并不是无措施模型的可观测误差。", "At successive historical cutoffs, fit only on inputs available then. Check error, bias and drift on held-out vehicles by horizon. Feed predictions, not future observations, into each recursive update. The post-intervention gap to a no-intervention forecast is not an observed forecast error for the untreated outcome.", "過去の複数時点を起点に、その時点で入手できた情報だけで学習します。学習に使わなかった車両で予測期間別に誤差、偏り、変化を確認します。再帰予測で次期に渡すのは予測値で、将来の実測ではありません。対策後の実測と対策なしの予測の差は、対策なしの予測誤差ではありません。"), html: each(curves, (tracks, i) => table([monthHead, ...series[i]], each(months, (m, j) => row([n(m), pct(tracks[0][j]), pct(tracks[1][j])])))) },
    { title: t("从递推到质保计数", "From recursion to warranty counts", "再帰予測から保証対象の台数へ"), text: t(`从第 6 月实测起，每两个月递推一次。衰减用百分点，s 为当前 SOH 百分数，r 为降幅的小数。用未舍入的值找首次严格低于 ${pct(cutoff, 0)} 的检查点，再查时间与里程；每台至多计一次。`, `Start at observed month-6 SOH and update every two months. Decline is in percentage points; s is current SOH on the 0–100 scale and r is the applied reduction as a fraction. Use unrounded values for the first checkpoint strictly below ${pct(cutoff, 0)}, then check time and mileage. Count each vehicle at most once.`, `6 か月目の実測 SOH を起点に 2 か月ごとに更新します。劣化量の単位はパーセントポイント、s は 0〜100 の SOH、r は抑制率を小数にした値です。丸め前の値が初めて ${pct(cutoff, 0)} を下回る確認点で期間と走行距離を判定し、1 台を一度だけ数えます。`), html: `<p><code>s_next = s − [b + (90 − s) / 100] × (1 − r)</code></p>${table([vehicle, t("第 6 月 SOH", "Month-6 SOH", "6 か月目の SOH"), t("基础衰减 b（百分点）", "Base decline b (pp)", "基本劣化 b（ポイント）"), `${t("每期新增里程", "Mileage per period", "各期の走行距離")} (${km})`], each(treated, a => row([a.id, pct(a.soh[2]), n(a.rate, 2), n(a.travel, 1)])))}<p>${e(t("检查点里程 = 匹配表的第 0 月里程 + 每期新增里程 × 月数 / 2。A4 虽跨线，但里程超限。", "Checkpoint mileage = month-0 mileage from the matching table + mileage per period × month / 2. A4 crosses but exceeds the mileage limit.", "確認点の走行距離＝マッチング表の 0 か月目の値＋各期の走行距離 × 月数 / 2。A4 はしきい値を下回りますが、走行距離の上限外です。"))}</p><p>${e(t("已应用降幅", "Applied reduction", "適用済みの抑制率"))}: ${result("notes-applied", pct(initialReduction, 0))}</p><p>${e(t("第 8 月演算：", "Month 8 calculation: ", "8 か月目の計算："))}<code data-soh-text="worked">${e(worked(initialReduction))}</code></p>${table([vehicle, t("无降幅 SOH", "No reduction SOH", "抑制なしの SOH"), t("情景 SOH", "Scenario SOH", "シナリオの SOH")], detailRows(initial), month(horizon), "data-soh-detail")}<p class="case-readout">${e(t("计入车辆：基线 → 情景", "Qualifying vehicles: baseline → scenario", "対象台数：基準 → シナリオ"))} · ${e(quotient(baseline))} → ${result("notes-crossings", quotient(initial))}</p><p>${e(t("按每台 200 个虚构成本单位，基线 → 情景：", "At 200 fictional cost units per qualifying vehicle, baseline → scenario: ", "対象 1 台を架空の費用単位で 200 とした場合、基準 → シナリオ："))}${e(valuation(baseline))} → ${result("cost", valuation(initial))}</p><p>${e(t("示例假定每台达标车辆计一份成本，不含实际质保条款、维修选择或单车成本差异。差额不是实际节省。", "The demo assigns one cost per qualifying vehicle. It does not include actual warranty terms, repair choices or per-vehicle cost differences. The difference is not realised savings.", "対象車両には一律の費用を掛けています。実際の保証条件、修理方法、車両ごとの費用差は含めません。差額は実際の節約額ではありません。"))}</p>` },
   ],
   mount({ root, signal, refreshMotion }) {
    const slider = root.querySelector("[data-soh-reduction]");
    let applied = initialReduction;
    const set = (key, value) => root.querySelectorAll(`[data-soh-text="${key}"]`).forEach(el => { el.textContent = value; });
    slider.addEventListener("input", () => {
     set("preview", pct(Number(slider.value), 0));
     set("status", status(Number(slider.value), applied));
    }, { signal });
    root.addEventListener("click", event => {
     const btn = event.target.closest("button");
     if (!btn || !root.contains(btn)) return;
     if (btn.hasAttribute("data-soh-view")) {
      root.querySelectorAll("[data-soh-chart]").forEach(el => { el.hidden = el.dataset.sohChart !== btn.dataset.sohView; });
      root.querySelectorAll("[data-soh-view]").forEach(el => el.setAttribute("aria-pressed", String(el === btn)));
      refreshMotion();
     } else if (btn.hasAttribute("data-soh-point")) {
      const panel = btn.closest("[data-soh-chart]");
      panel.querySelectorAll("[data-soh-point]").forEach(el => el.setAttribute("aria-pressed", String(el === btn)));
      panel.querySelector("[data-soh-point-value]").textContent = readPoint(Number(panel.dataset.sohChart), Number(btn.dataset.sohPoint));
     } else if (btn.hasAttribute("data-soh-apply")) {
      applied = Number(slider.value);
      const compared = forecasts(applied);
      set("applied", pct(applied, 0));
      set("notes-applied", pct(applied, 0));
      set("worked", worked(applied));
      set("crossings", quotient(compared));
      set("notes-crossings", quotient(compared));
      set("cost", valuation(compared));
      set("status", status(applied, applied));
      root.querySelector("[data-soh-projections]").innerHTML = projectionRows(compared);
      root.querySelector("[data-soh-detail]").innerHTML = detailRows(compared);
      refreshMotion();
     }
    }, { signal });
   },
  };
 };
})();
