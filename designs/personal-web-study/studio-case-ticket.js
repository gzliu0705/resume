"use strict";
(() => {
 // Invented device-support tickets, reference corpus, and coefficients.
 const documents = ["screen dim unplugged", "screen dim plugged", "screen crack", "flicker plugged", "cable loose"];
 const fixtures = [
  ["K‑01", "screen dim unplugged screen dim no crack", 0],
  ["K‑02", "screen dim flicker plugged no crack", 2],
  ["K‑03", "screen crack", 1],
  ["K‑04", "screen flicker flicker", 2],
  ["K‑05", "flicker", 2],
  ["K‑06", "screen dim dim", 0],
 ];
 const cutoffs = [65, 75, 90];
 const initial = 75;
 const evaluate = ([id, text, actual]) => {
  const tokens = text.split(" ");
  const terms = [...new Set(tokens)].map(term => {
   const tf = tokens.filter(token => token === term).length;
   const df = documents.filter(doc => doc.split(" ").includes(term)).length;
   return { term, tf, df, weight: tf * (1 + Math.log((documents.length + 1) / (df + 1))) };
  });
  const weight = term => terms.find(row => row.term === term)?.weight ?? 0;
  const screen = tokens.includes("screen");
  const dim = screen && tokens.includes("dim");
  const crack = screen && tokens.includes("crack");
  const damage = crack && tokens.some((t, i) => t === "crack" && tokens[i - 1] !== "no");
  const scores = [
   weight("dim") ? .40 + .12 * weight("dim") + (dim ? .09 : 0) : 0,
   damage ? .42 + .19 * weight("crack") : 0,
   weight("flicker") ? .30 + .17 * weight("flicker") : 0,
  ].map(score => Math.min(score, 1));
  const score = Math.max(...scores);
  return { id, actual, terms, dim, crack, damage, proposed: scores.indexOf(score), score };
 };
 const rows = fixtures.map(evaluate);
 const releases = (row, cutoff) => row.score >= cutoff / 100;

 studioCases["work-order-nlp"] = ({ locale, e, number }) => {
  const t = (...s) => s[locale];
  const labels = [t("屏幕亮度", "Display brightness", "画面の明るさ"), t("屏幕损伤", "Screen damage", "画面の破損"), t("屏幕闪烁", "Screen flicker", "画面のちらつき")];
  const intake = [
   t("拔掉电源后屏幕变暗。屏幕暗，但没有裂痕。", "The screen dims when unplugged. It stays dim, but it isn’t cracked.", "電源を抜くと画面が暗くなります。暗いままですが、ひびはありません。"),
   t("插着电源时屏幕变暗，还会闪烁。没有裂痕。", "The screen dims and flickers while plugged in. There’s no crack.", "電源につないでいても画面が暗くなり、ちらつきます。ひびはありません。"),
  ];
  const after = [
   t("技师复现了低亮度，未发现闪烁。", "The technician reproduced the dimming and saw no flicker.", "再現確認では、画面は暗くなりましたが、ちらつきは見られませんでした。"),
   t("技师在亮度固定时也复现了闪烁。", "The technician reproduced flicker even with brightness held constant.", "明るさを固定してもちらつきが発生することを確認しました。"),
  ];
  // Keep the canonical English tokens and reference corpus used by the calculation.
  const glosses = {
   screen: t("屏幕", "", "画面"), dim: t("变暗", "", "暗くなる"), unplugged: t("未接电源", "", "電源未接続"),
   plugged: t("已接电源", "", "電源接続中"), no: t("没有", "", "なし"), crack: t("裂痕", "", "ひび"),
   flicker: t("闪烁", "", "ちらつき"), cable: t("线缆", "", "ケーブル"), loose: t("松动", "", "緩み"),
  };
  const documentGlosses = [
   t("未接电源时屏幕变暗", "", "電源未接続時に画面が暗くなる"),
   t("接着电源时屏幕变暗", "", "電源接続中に画面が暗くなる"),
   t("屏幕有裂痕", "", "画面にひびがある"),
   t("接着电源时闪烁", "", "電源接続中にちらつく"),
   t("线缆松动", "", "ケーブルが緩んでいる"),
  ];
  const code = (literal, gloss) => `<code lang="en">${e(literal)}</code>${gloss ? `（${e(gloss)}）` : ""}`;
  const f = (value, digits = 3) => number(value, { minimumFractionDigits: digits, maximumFractionDigits: digits });
  const each = (xs, fn) => xs.map(fn).join("");
  const row = (key, ...cells) => `<tr><th scope="row">${key}</th>${each(cells, cell => `<td>${e(cell)}</td>`)}</tr>`;
  const table = (heads, body, attr) => `<div class="case-table-wrap"><table class="case-table"><thead><tr>${each(heads, h => `<th scope="col">${e(h)}</th>`)}</tr></thead><tbody ${attr}>${body}</tbody></table></div>`;
  const button = (kind, value, label, pressed) => `<button type="button" data-ticket-${kind}="${e(value)}" aria-pressed="${pressed}">${e(label)}</button>`;
  const group = (label, html) => `<div class="case-controls" role="group" aria-label="${e(label)}">${html}</div>`;
  const figure = (body, caption) => `<figure class="case-figure">${body}<figcaption>${e(caption)}</figcaption></figure>`;
  const node = (title, html) => `<div class="case-node" data-case-motion><strong>${e(title)}</strong><p>${html}</p></div>`;
  const flow = (...nodes) => `<div class="case-flow">${nodes.join("")}</div>`;
  const target = (key, content, result = false) => result ? `<strong data-case-result="ticket-${key}" data-ticket-text="${key}">${e(content)}</strong>` : `<span data-ticket-text="${key}">${e(content)}</span>`;
  const path = (item, cutoff) => releases(item, cutoff) ? t("自动标记", "Auto-label", "自動でラベル付け") : t("转人工复核", "Send to human review", "人による確認へ");
  const auditPath = (item, cutoff) => releases(item, cutoff) ? t("高分自动标签 · 可抽查", "Auto-labelled · eligible for spot check", "自動ラベル・抜き取り確認の対象") : t("未过门槛 · 人工复核", "Below cutoff · human review", "しきい値未満・人による確認");
  const rule = (hits, blocked = false) => hits ? t("触发", "Fires", "発動") : blocked ? t("命中词项，规则被否定", "Keyword found; rule blocked", "語は一致、否定表現で除外") : t("未命中", "No match", "一致なし");
  const wait = t("尚未记录复核意见", "No review decision recorded", "確認結果はまだありません");
  const termRows = item => each(item.terms, ({ term, tf, df, weight }) => row(code(term, glosses[term]), number(tf), number(df), f(weight)));
  const termTable = where => table([t("标准化词项", "Canonical token", "正規化した語"), "TF", "DF", "TF‑IDF"], termRows(first), `data-ticket-terms="${where}"`);
  const auditRows = cutoff => each(rows, item => row(e(item.id), f(item.score), labels[item.proposed], labels[item.actual], path(item, cutoff)));
  const counts = cutoff => {
   const auto = rows.filter(item => releases(item, cutoff));
   return { review: `${number(rows.length - auto.length)} / ${number(rows.length)}`, wrong: `${number(auto.filter(item => item.actual !== item.proposed).length)} / ${number(auto.length)}` };
  };
  const readout = where => `<p class="case-readout"${where === "route" ? ' aria-live="polite"' : ""}>${e(t("人工复核 / 全部", "Review / all", "人が確認／全件"))}: ${target(`${where}-review`, counts(initial).review, true)} · ${e(t("自动错标 / 自动标记", "Wrong / auto-labelled", "誤ラベル／自動分類"))}: ${target(`${where}-wrong`, counts(initial).wrong, true)}</p>`;
  const first = rows[0];
  const worked = item => {
   const dim = item.terms.find(row => row.term === "dim");
   return `w(dim) = ${number(dim.tf)} × [1 + ln((${number(documents.length)} + 1) / (${number(dim.df)} + 1))] ≈ ${f(dim.weight)}`;
  };
  return {
   lede: t("我主导设计了售后工单分类流程，结合专家规则和文本模型自动标记，并把不确定的工单交给人工复核。", "I led the design of a work-order classifier that combines expert rules and a text model to label tickets automatically and route uncertain cases to human review.", "専門家のルールとテキストモデルでサービス記録にラベルを付け、判断が難しい記録は人に回す分類フローの設計を主導しました。"),
   impact: {
    title: t("少做逐条标注，保留专家把关", "Less routine tagging, with expert oversight", "日常のラベル付けを減らし、専門家の確認は残す"),
    text: t("分类流程让售后把精力放在不确定的工单和抽查上，而不是把每条都从头归类。标签标准和纠错仍由专家把关。", "The workflow took over routine tagging so experts could focus on ambiguous cases and spot checks. Experts still owned the label definitions and corrections.", "日常のラベル付けを自動化し、専門家は判断が難しい記録と抜き取り確認に注力できるようになりました。ラベルの定義と訂正は引き続き専門家が担います。"),
   },
   example: {
    title: t("设备报修单", "Device support tickets", "機器のサポート記録"),
    html: `${group(t("选择工单", "Choose a ticket", "記録を選ぶ"), each(rows.slice(0, 2), (item, i) => button("example", i, item.id, !i)))}${figure(`<p><strong>${target("id", first.id)}</strong> · ${target("intake", intake[0])}</p>`, t("虚构的通用设备工单，不是客户原文或实际标签。", "Fictional device-support tickets, not customer text or production labels.", "架空の機器サポート記録です。実際の記録や業務ラベルではありません。"))}`,
   },
   steps: [
    { title: t("分类时能看到什么？", "What is visible at classification time?", "分類する時点で何が見えているか？"), text: t("按接单时点截断信息：客户的描述可以用，稍后补入的检修结论不能提前用。", "Freeze the record at intake. The description is available; findings added after inspection are not.", "受付時の申告は使えますが、後から追記された点検結果は使いません。"), html: figure(flow(node(t("接单时 · 纳入", "At intake · Include", "受付時・使う"), target("intake", intake[0])), node(t("检修后 · 不纳入", "After inspection · Exclude", "点検後・使わない"), target("after", after[0]))), t("后补结论可以帮助复核标签，不回填成接单文本。", "Use later findings to verify a label, not to backfill the intake text.", "点検結果はラベルの確認に使い、受付時の入力にはさかのぼって加えません。")) },
    { title: t("词出现了，规则就成立吗？", "Does a keyword make the rule fire?", "語が一致すればルールは発動するか？"), text: t("组合词可以触发规则，否定词也可以拦下它。TF‑IDF 用词频与词在参考文档中的稀有程度另外给词项加权。", "Rules check combinations and negation. TF‑IDF adds a separate signal: it weights terms by frequency in the ticket and rarity in a reference corpus.", "ルールは語の組み合わせと否定表現を見ます。TF‑IDF は別の手がかりで、記録内の頻度と参照文書での珍しさで語に重みを付けます。"), html: figure(`${flow(node(t("屏幕变暗（screen + dim）", "screen + dim", "画面が暗くなる（screen + dim）"), target("dim", rule(first.dim))), node(t("屏幕有裂痕（screen + crack）", "screen + crack", "画面のひび（screen + crack）"), target("damage", rule(first.damage, first.crack))))}${termTable("step")}`, t("三种语言使用同一套英文词项。规则排除损伤标签，不会从 TF‑IDF 表删掉表示裂痕的 crack。", "All translations use the same demo tokens. The rule blocks the damage label, not the token crack in TF‑IDF.", "どの表示言語でも同じ英語の語を使います。ルールが除外するのは破損ラベルで、TF‑IDF から「ひび」を表す crack を消すわけではありません。")) },
    { title: t("自动标记，还是转人工？", "Auto-label or send to review?", "自動で付けるか、人に戻すか？"), text: t("分数达到门槛就自动标记，否则进入复核队列。这里的简化分数不是正确概率。", "Auto-label when the score meets the threshold; otherwise queue the ticket for review. This teaching score is not a probability of being correct.", "スコアがしきい値以上なら自動でラベルを付け、それ以外は確認に回します。このデモのスコアは正解確率ではありません。"), html: `${group(t("自动标记门槛（分数）", "Auto-label threshold (score)", "自動分類のしきい値（スコア）"), each(cutoffs, c => button("cutoff", c, f(c / 100, 2), c === initial)))}${figure(`${flow(node(t("建议标签 / 分数", "Proposed label / score", "候補ラベル／スコア"), `${target("proposal", labels[first.proposed])} · ${target("score", f(first.score), true)}`), node(t("当前去向", "Current routing", "現在の振り分け"), target("route", path(first, initial), true)))}${readout("route")}`, t("计数来自包含当前示例的同一虚构核验批次。门槛切换立即生效。", "Counts use the same fictional check batch, including this ticket. Changing the cutoff applies immediately.", "件数はこの記録を含む架空の検証用データで集計します。しきい値の変更はすぐに反映されます。"))}` },
    { title: t("人确认之后，结果去哪？", "What happens after an expert checks it?", "専門家が確認した結果はどう使うか？"), text: t("低分工单送审，高分自动标签也抽查。你可以确认建议，或选另一个标签纠正。", "Review low scores and sample high-scoring auto-labels. Confirm the proposed label or select a replacement.", "低スコアは確認に回し、高スコアも抜き取って確認します。候補を承認するか、別のラベルに訂正できます。"), html: figure(`${flow(node(t("本次复核入口", "Review path", "この記録の確認経路"), target("audit-path", auditPath(first, initial))), node(t("检修补记 · 仅供复核", "Inspection note · Review only", "点検時の追記・確認専用"), target("after", after[0])))}${group(t("核定标签", "Verify the label", "ラベルを確認する"), button("feedback", "confirm", t("确认建议", "Confirm proposal", "候補を承認"), false) + each(labels, (label, i) => button("feedback", i, label, false)))}<p class="case-readout" aria-live="polite">${target("feedback", wait, true)}</p>`, t("核定后可进入下一轮训练的候选集。本页记录不会改写当前评分或核验批次。", "A verified example is eligible for later training. Nothing is saved outside this page or changes the current scores or check batch.", "確認済みの例は次回の学習候補です。記録はこのページ内だけで、現在のスコアや検証データは変えません。")) },
   ],
   evidence: [
    { title: t("规则不是整个模型", "Rules were not the whole model", "ルールだけで判定するわけではない"), text: t("我和售后把专家使用的组合与排斥线索转成可检查的规则，再结合 TF‑IDF 和随机森林。纯 BERT 是对照尝试，没有选为主方案。", "I worked with experts to turn combinations and exclusions into inspectable rules, then combined them with TF‑IDF and a random forest. Standalone BERT was tried as a comparison, not chosen for the workflow.", "専門家と語の組み合わせや除外条件をルールとして整理し、TF‑IDF とランダムフォレストを組み合わせました。BERT 単体も比較しましたが、本方式には採用しませんでした。") },
    { title: t("覆盖率、准确率和工时各算各的", "Coverage, accuracy and effort measure different things", "カバー率・正解率・工数は別の指標"), text: t("规则覆盖率看规则给出标签的比例；准确率看指定评估集上判对的比例；加权 F1 按各类样本量汇总类级 F1。人力估算还要计入复核、抽查和返工。", "Rule coverage counts tickets the rules label. Accuracy counts correct decisions on a defined evaluation set. Weighted F1 averages per-class F1 by class support. Effort estimates must include review, spot checks and rework.", "ルールのカバー率はルールでラベルを付けられた割合、正解率は定義した評価集合で正解した割合です。重み付き F1 はクラス別 F1 を各クラスの件数で加重します。工数には確認、抜き取り、やり直しも含めます。") },
   ],
   notes: [
    { title: t("逐词复算", "Recalculate the term weights", "語の重みを再計算する"), text: t("TF 是工单内词项次数，DF 是含该词的参考文档数。用自然对数和平滑，不做向量归一化。表随工单更新，下列五份虚构参考文档不变。", "TF counts occurrences in the ticket; DF counts reference documents containing the term. We use natural logs, smoothing and no vector normalisation. The table follows the selected ticket; the five fictional documents stay fixed.", "TF は記録内の出現回数、DF はその語を含む参照文書数です。自然対数と平滑化を使い、ベクトルは正規化しません。語の表は選択に連動し、下の架空の参照文書は固定です。"), html: `<p><code>TF × [1 + ln((N + 1) / (DF + 1))]</code></p><ol>${each(documents, (doc, i) => `<li>${code(doc, documentGlosses[i])}</li>`)}</ol>${termTable("notes")}<p><code>${target("worked", worked(first))}</code></p><p>${e(t("下文是示意打分器，不是原随机森林。没有指定词或损伤规则不成立时该项记 0；各项上限为 1，取最高项。屏幕变暗规则（screen + dim）触发时 I 为 1，否则为 0。表示否定的 no 紧邻 crack（裂痕）之前时，该次命中不计。", "This teaching scorer is not the original random forest. An absent term or a blocked damage rule gives zero. Scores are capped at 1; the highest wins. I is 1 when screen + dim fires and 0 otherwise. A no immediately before crack vetoes that occurrence.", "元のランダムフォレストとは別のデモ用計算です。該当語がない場合や破損ルールが不成立の場合は 0、上限は 1 とし、最高点のラベルを選びます。画面が暗くなるルール（screen + dim）が発動すると I は 1、それ以外は 0。crack（ひび）の直前が no（なし）なら、その出現は否定として扱います。"))}</p><dl class="case-terms">${each(["0.40 + 0.12 × w(dim) + 0.09 × I", "0.42 + 0.19 × w(crack)", "0.30 + 0.17 × w(flicker)"], (formula, i) => `<div><dt>${e(labels[i])}</dt><dd><code>${e(formula)}</code></dd></div>`)}</dl>` },
    { title: t("复核与误放，分别数多少？", "How many reviews and wrong auto-labels?", "確認件数と誤ラベル件数を数える"), text: t("低于门槛的都由人复核。错标只计达到门槛、但建议和核定标签不一致的工单。比较用未舍入的分数。", "Every ticket below cutoff goes to review. A wrong auto-label cleared the cutoff but disagrees with the reference label. Routing compares unrounded scores.", "しきい値未満はすべて人に回し、しきい値以上で確定ラベルと異なるものを誤ラベルと数えます。判定には丸め前の値を使います。"), html: `<p>${e(t("当前门槛", "Active cutoff", "現在のしきい値"))}: ${target("threshold", f(initial / 100, 2), true)}</p>${readout("audit")}${table([t("工单", "Ticket", "記録"), t("分数", "Score", "スコア"), t("建议", "Proposed", "候補"), t("核定", "Verified", "確定"), t("去向", "Route", "振り分け")], auditRows(initial), "data-ticket-audit")}` },
    { title: t("按时间留出，再查重复", "Hold out later tickets and check duplicates", "後の期間を取り分け、重複を確認する"), text: t("按接单时间切开训练、门槛选择与最终测试。词表、DF 和规则只从训练期构建并冻结；同一事件的重开单、转派单和近重复模板需排查，别让副本跨集合。关键类别另看召回与错标。", "Split training, cutoff selection and final testing by intake date. Freeze vocabulary, DF and rules using the training period only. Check that reopened or transferred copies and near-duplicate templates do not cross splits. Track recall and errors for important labels separately.", "受付日で学習、しきい値選定、最終評価を分けます。語彙、DF、ルールは学習期間の情報で定義し固定します。同じ事案の再開・転送や似たテンプレートが分割をまたがないよう確認します。重要な分類は再現率と誤りも別に見ます。") },
   ],
   mount({ root, signal, restart }) {
    let current = 0;
    let cutoff = initial;
    const reviewed = new Map();
    const set = (key, value) => root.querySelectorAll(`[data-ticket-text="${key}"]`).forEach(el => { el.textContent = value; });
    const press = (kind, value) => root.querySelectorAll(`[data-ticket-${kind}]`).forEach(el => el.setAttribute("aria-pressed", String(el.getAttribute(`data-ticket-${kind}`) === String(value))));
    const updateRoute = () => {
     const item = rows[current];
     const tally = counts(cutoff);
     press("cutoff", cutoff);
     set("threshold", f(cutoff / 100, 2));
     set("route", path(item, cutoff));
     set("audit-path", auditPath(item, cutoff));
     for (const where of ["route", "audit"]) for (const key of ["review", "wrong"]) set(`${where}-${key}`, tally[key]);
     root.querySelector("[data-ticket-audit]").innerHTML = auditRows(cutoff);
    };
    const updateFeedback = () => {
     const action = reviewed.get(current);
     const label = action === "confirm" ? rows[current].proposed : Number(action);
     press("feedback", action);
     set("feedback", action === undefined ? wait : `${t("本地已核定：", "Confirmed here: ", "このデモで確認済み：")}${labels[label]}`);
    };
    root.addEventListener("click", event => {
     const btn = event.target.closest("button");
     if (!btn || !root.contains(btn)) return;
     if (btn.hasAttribute("data-ticket-example")) {
      const next = Number(btn.dataset.ticketExample);
      if (next === current) { restart(btn); return; }
      current = next;
      const item = rows[current];
      press("example", current);
      set("id", item.id);
      set("intake", intake[current]);
      set("after", after[current]);
      set("dim", rule(item.dim));
      set("damage", rule(item.damage, item.crack));
      set("proposal", labels[item.proposed]);
      set("score", f(item.score));
      set("worked", worked(item));
      root.querySelectorAll("[data-ticket-terms]").forEach(el => { el.innerHTML = termRows(item); });
      updateRoute();
      updateFeedback();
      restart(btn);
     } else if (btn.hasAttribute("data-ticket-cutoff")) {
      cutoff = Number(btn.dataset.ticketCutoff);
      updateRoute();
     } else if (btn.hasAttribute("data-ticket-feedback")) {
      reviewed.set(current, btn.dataset.ticketFeedback);
      updateFeedback();
     }
    }, { signal });
   },
  };
 };
})();
