(() => {
  "use strict";

  // Standalone fictional readings, dates, keys and catalog names.
  const version = "Demo 02";
  const vehicle = "Kite";
  const ledgerScan = 9;
  const historyAsOf = 10;
  const packs = [{ name: "Shell I", start: 1, end: 4 }, { name: "Shell II", start: 4, end: null }];
  const readings = [
    { day: 3, value: 90, weight: 1, usable: true },
    { day: 4, value: 6, weight: 1, usable: true },
    { day: 5, value: 10, weight: 2, usable: true },
    { day: 6, value: 16, weight: 1, usable: true },
    { day: 7, value: 100, weight: 4, usable: false },
    { day: 8, value: 22, weight: 1, usable: true },
    { day: 9, value: 50, weight: 1, usable: true }
  ];
  const catalog = {
    window: { key: "session_index_mean", lookback: 3 },
    cumulative: { key: "session_index_total" }
  };
  const isoDate = day => `2034-08-${String(day).padStart(2, "0")}`;
  const sum = values => values.reduce((a, b) => a + b, 0);

  function measure(definition, anchor) {
    const pack = packs.find(p => p.start <= anchor && (p.end === null || anchor < p.end));
    const lower = definition.lookback === undefined ? pack.start : anchor - definition.lookback;
    const start = Math.max(lower, pack.start);
    function status(row) {
      if (row.day > anchor) return "later";
      if (row.day < pack.start || (pack.end !== null && row.day >= pack.end)) return "pack";
      if (row.day < lower) return "window";
      return row.usable ? "in" : "quality";
    }
    const accepted = readings.filter(row => status(row) === "in");
    const weighted = definition.lookback !== undefined;
    const numerator = sum(accepted.map(row => weighted ? row.value * row.weight : row.value));
    const denominator = sum(accepted.map(row => row.weight));
    const value = accepted.length === 0 ? null : weighted ? denominator ? numerator / denominator : 0 : numerator;
    return { pack, lower, start, status, accepted, weighted, numerator, denominator, value };
  }

  studioCases["feature-store"] = ({ locale, e, number, date }) => {
    const t = (zh, en, ja) => [zh, en, ja][locale];
    const versionName = t("演示 02", version, "デモ 02");
    const n = (v, opts) => e(number(v, opts));
    const time = day => `<time datetime="${e(isoDate(day))}">${e(date(isoDate(day)))}</time>`;
    const day = d => date(isoDate(d), true);
    const definitions = { window: t("窗口内加权均值", "Window-weighted mean", "期間内の加重平均"), cumulative: t("当前电池包累计值", "Cumulative pack total", "現パックの累計値") };
    const anchors = { regular: t("常规：业务日", "Regular: business date", "通常：業務日"), event: t("事件：发生日", "Event: event date", "事例：発生日") };
    const reasons = {
      in: t("纳入", "Included", "採用"), later: t("晚于截点", "After cutoff", "基準日より後"),
      pack: t("不属当前包", "Outside pack history", "対象パック外"), window: t("早于窗口", "Before window", "期間より前"),
      quality: t("未通过质量条件", "Fails quality condition", "品質条件外")
    };
    const dateLabel = t("截点", "Cutoff date", "基準日");
    const snapshotLabel = t("电池包历史快照", "Pack-history snapshot", "パック履歴スナップショット");
    const versionLabel = t("定义版本", "Definition version", "定義の版");
    const signalUnit = t("指数单位", "index units", "指数単位");
    const weightLabel = t("时长（小时）", "Duration (h)", "時間（h）");
    let selected = "window";
    let mode = "regular";
    const anchor = () => mode === "regular" ? 8 : 6;
    const current = () => measure(catalog[selected], anchor());
    const controls = (key, label, choices, active) => `<div class="case-controls"><label style="display:grid;gap:.25rem;max-inline-size:100%">${e(label)}<select style="max-inline-size:100%;min-inline-size:0" data-fs-control="${key}">${Object.entries(choices).map(([id, name]) => `<option value="${e(id)}"${id === active ? " selected" : ""}>${e(name)}</option>`).join("")}</select></label></div>`;
    const node = (label, html) => `<li class="case-node" data-case-motion><strong>${e(label)}</strong><div>${html}</div></li>`;
    const flow = nodes => `<ol class="case-flow">${nodes.join("")}</ol>`;
    const result = html => `<strong data-case-result>${html}</strong>`;
    const readout = (html, live = false) => `<p class="case-readout"${live ? ' aria-live="polite" aria-atomic="true"' : ""}>${html}</p>`;
    const table = (headers, rows) => `<table class="case-table"><thead><tr>${headers.map(h => `<th scope="col">${e(h)}</th>`).join("")}</tr></thead><tbody>${rows.map(([label, ...cells]) => `<tr><th scope="row">${e(label)}</th>${cells.map(cell => `<td>${cell}</td>`).join("")}</tr>`).join("")}</tbody></table>`;
    const view = name => `<div data-fs-view="${name}">${views[name]()}</div>`;
    const figure = (caption, name) => `<figure class="case-figure"><figcaption>${e(caption)}</figcaption>${view(name)}</figure>`;
    const formatValue = (value, weighted) => value === null ? "—" : `${n(value)} ${e(weighted ? signalUnit : t("指数单位之和", "index units summed", "指数単位の合計"))}`;

    const timeline = m => {
      const x = d => 18 + (d - readings[0].day) * 36;
      const left = x(m.start);
      const right = x(anchor());
      return `<svg aria-hidden="true" width="252" height="55" viewBox="0 0 252 55" style="width:100%;height:auto;max-width:28rem;margin-inline:auto">
        <path d="M18 26H234" stroke="currentColor" stroke-width="1" opacity=".3"/>
        <path d="M${left} 16V9H${right}V16" stroke="currentColor" stroke-width="2" fill="none" data-case-motion/>
        ${readings.map(row => {
          const mark = m.status(row) === "in"
            ? `<rect x="${x(row.day) - 4}" y="22" width="8" height="8" fill="currentColor"/>`
            : `<circle cx="${x(row.day)}" cy="26" r="4" fill="var(--case-figure-bg)" stroke="currentColor"/>`;
          return `<g data-case-motion>${mark}<text x="${x(row.day)}" y="46" text-anchor="middle" fill="currentColor" font-size="9">${n(row.day)}</text></g>`;
        }).join("")}
      </svg>`;
    };

    const views = {
      preview() {
        const m = current();
        return flow([
          node(t("当前截点", "Current cutoff", "現在の基準日"), time(anchor())),
          node(definitions[selected], `<strong>${formatValue(m.value, m.weighted)}</strong>`)
        ]);
      },
      catalog() {
        const weighted = selected === "window";
        return `${flow([
          node(t("输入粒度", "Input grain", "入力粒度"), e(t("车辆的一次会话", "One session for a vehicle", "車両ごとのセッション"))),
          node(t("纳入条件", "Eligibility", "採用条件"), e(t("仅通过质量检查的会话", "Quality-checked sessions only", "品質条件を満たすセッションのみ"))),
          node(t("选中的聚合", "Selected aggregation", "選択した集計"), e(weighted ? t("按会话时长加权", "Weight by session duration", "セッション時間で加重") : t("指数直接相加，不按时长加权", "Add index values without duration weights", "時間で加重せず指数を加算")))
        ])}${readout(`${e(definitions[selected])} · ${e(t("示例输出名", "Demo output name", "例示の出力名"))}: <code>${e(catalog[selected].key)}</code>`, true)}`;
      },
      clocks() {
        return `${flow([
          node(anchors[mode], time(anchor())),
          node(t("事件台账扫描日", "Event ledger scan", "事例台帳の走査日"), mode === "event" ? time(ledgerScan) : "—"),
          node(snapshotLabel, time(historyAsOf))
        ])}${readout(`${e(t("计算与写入用的日期", "Date used to compute and write", "計算・書き込みに使う日"))}: ${result(time(anchor()))}`, true)}`;
      },
      window() {
        const m = current();
        const included = t("纳入边界（含首尾）", "Eligible date bounds (inclusive)", "採用期間（両端を含む）");
        const begin = m.weighted ? `${e(t("定义起点", "Definition start", "定義上の開始日"))} ${e(day(m.lower))} · ` : "";
        return `${readout(`${begin}${e(t("包生效", "Pack effective", "パック適用開始"))} ${e(day(m.pack.start))} → ${e(included)} ${result(`${e(day(m.start))}–${e(day(anchor()))}`)}`, true)}
          ${timeline(m)}<small>${e(t("■ 已纳入；○ 已排除", "■ Included; ○ excluded", "■ 採用、○ 対象外"))}</small>
          <ol class="case-flow">${readings.map(row => node(day(row.day), e(reasons[m.status(row)]))).join("")}</ol>`;
      },
      raw() {
        const m = current();
        return `${readout(`${e(definitions[selected])}: ${result(formatValue(m.value, m.weighted))}`, true)}
          ${table([t("层", "Layer", "区分"), t("示例记录", "Example record", "例示レコード")], [
            [t("日期与版本", "Date and version", "日付と版"), `${time(anchor())} · ${e(versionName)}`],
            [t("车辆", "Vehicle", "車両"), e(vehicle)],
            [t("数值映射", "Numeric map", "数値マップ"), `<code>${e(catalog[selected].key)}</code> → ${m.value === null ? "null" : n(m.value)}`],
            [t("类别与来源", "Category and provenance", "カテゴリと来歴"), `${e(anchors[mode])} · ${e(m.pack.name)} · ${e(t("包历史取自", "Pack history as of", "パック履歴の取得日"))} ${time(historyAsOf)}`]
          ])}`;
      },
      arithmetic() {
        const m = current();
        const values = row => m.weighted ? `${n(row.value)} × ${n(row.weight)}` : n(row.value);
        const lhs = m.accepted.map(values).join(" + ");
        const weights = m.accepted.map(row => n(row.weight)).join(" + ");
        const formula = m.weighted ? `(${lhs}) ÷ (${weights}) = ${n(m.numerator)} ÷ ${n(m.denominator)}` : lhs;
        return `${readout(`${e(definitions[selected])} · ${e(dateLabel)} ${time(anchor())}`)}
          ${table([t("会话日", "Session day", "セッション日"), t("指数", "Index", "指数"), weightLabel, t("判定", "Decision", "判定")], readings.map(row => [day(row.day), n(row.value), n(row.weight), e(reasons[m.status(row)])]))}
          ${readout(`${formula} = ${formatValue(m.value, m.weighted)}`)}`;
      }
    };

    return {
      lede: t("同一条行为特征可以被不同分析复用：先确定定义，再按时间和电池包履历生成可追溯的原始测量。", "Make a behavioural feature reusable across analyses: pin the definition, then produce a traceable raw measurement from dates and pack history.", "一つの使用状況の特徴量を複数の分析で再利用できるよう、定義を固定し、日付とパック履歴から追跡可能な測定値を生成します。"),
      impact: {
        title: t("分析、训练和调查可复用同一口径", "Analysis, training and investigation can share definitions", "分析・学習・調査で同じ定義を使える"),
        text: t("我建立了可复用的定义和批量处理，把时间对齐、版本及质量检查一并保留。交付的是可追溯的原始特征，不是评分，也不是实时在线服务。", "I built reusable definitions and batch processing, keeping time alignment, versions and quality checks with the outputs. The deliverable was traceable raw features, not scores or an online serving system.", "再利用できる定義とバッチ処理を整え、時点の整合・版・品質確認も残しました。提供したのは来歴を追える生の特徴量で、スコアやリアルタイム配信サービスではありません。")
      },
      example: {
        title: t("虚构演示：同一辆车，两种定义", "Fictional example: one vehicle, two definitions", "架空の例：一台の車両と二つの定義"),
        html: `<p>${e(t("跟随车辆 Kite 的几条虚构会话，看目录中的定义如何变成一行原始特征。改变定义或截点会改变测量本身。", "Follow a few invented sessions from vehicle Kite and see a catalog definition become a raw feature row. Changing the definition or cutoff can change the measurement itself.", "架空車両 Kite の数件のセッションから、カタログの定義が生の特徴量の一行になるまでを追います。定義や基準日を変えると測定値自体が変わります。"))}</p>${view("preview")}`
      },
      steps: [
        {
          title: t("目录里的哪条定义要运行？", "Which catalog definition should run?", "どのカタログ定義を実行するか？"),
          text: t("两条定义使用相同输入与质量条件，但一个在固定窗口内按时长加权，另一个从包生效日起累加。没选中的定义留在目录里，不产生输出。", "Both definitions use the same inputs and quality condition. One weights sessions by duration in a fixed window; the other sums from the effective pack start. The unselected definition stays in the catalog and writes no value.", "二つの定義は入力と品質条件が同じです。一方は固定期間で時間加重し、もう一方はパック適用開始日から累計します。選ばなかった定義はカタログに残り、値は出力されません。"),
          html: controls("definition", t("特征定义", "Feature definition", "特徴量の定義"), definitions, selected) + figure(t("定义 → 作业选用 → 输出名", "Catalog → job selection → output name", "カタログ → ジョブの選択 → 出力名"), "catalog")
        },
        {
          title: t("以哪一天为截点？", "Which date sets the cutoff?", "どの日を基準日にするか？"),
          text: t("常规批处理用业务日。回看事件用发生日，不用台账扫描日；用于追溯装包历史的快照又是另一个日期。", "A regular batch uses the business date. An event reconstruction uses the event date, not the date the event ledger was scanned. The pack-history snapshot has its own date.", "通常バッチは業務日を使います。事例の再構築は台帳の走査日ではなく発生日が基準です。パック履歴のスナップショット日も別です。"),
          html: controls("anchor", t("截点类型", "Cutoff type", "基準日の種類"), anchors, mode) + figure(t("三类日期各有用途", "Dates have distinct roles", "日付ごとに役割が違う"), "clocks")
        },
        {
          title: t("哪些会话真正算进去？", "Which sessions actually count?", "どのセッションを採用するか？"),
          text: t("把定义的时间窗与这块电池包的有效时间取交集。早于包生效、晚于截点或没通过质量检查的记录都不参与聚合。", "Intersect the definition’s date window with the pack’s effective history. Sessions from before the pack started, after the cutoff or failing the quality condition do not enter the aggregation.", "定義の期間とパックの有効期間の重なりを取ります。パック適用開始より前、基準日より後、品質条件を満たさない記録は集計しません。"),
          html: figure(t("逐日裁剪与排除原因 · 2034 年 8 月", "Day-by-day inclusion · August 2034", "日別の採否・2034 年 8 月"), "window")
        },
        {
          title: t("最终写入哪一行？", "What does the resulting row contain?", "結果の一行には何が入るか？"),
          text: t("日期和版本标出分区，车辆标出行。数值按定义的输出名保存；类别与电池包来源分开保留。这里没有得分或排名。", "Date and version identify the partition; the vehicle identifies the row. The output name keys the raw numeric value, and a separate map records categories and pack provenance. There is no score or rank here.", "日付と版がパーティションを、車両が行を特定します。定義の出力名で数値を格納し、カテゴリとパックの来歴は別のマップに残します。スコアや順位はありません。"),
          html: figure(t("带版本的原始特征行", "Versioned raw feature row", "版を付けた生の特徴量行"), "raw")
        }
      ],
      evidence: [{
        title: t("定义入库，不等于进入模型", "A catalog entry is not a model input", "カタログ登録はモデル入力を意味しない"),
        text: t("把能定义什么、作业实际选了什么、模型最后用了什么分开。这样一条特征出现差异时，可以先检查时间口径和原始值，而不是从评分反推。", "Separate what is defined, what the job selected and what the model eventually used. If values differ, you can check the date semantics and raw measurements before reasoning backwards from a score.", "定義されているもの、ジョブが選択したもの、モデルが使ったものを区別します。値が違うとき、スコアから推測する前に、日付の扱いと生の測定値を確認できます。")
      }],
      notes: [
        {
          title: t("用同一张会话表复算", "Recompute from the same session rows", "同じセッション表から再計算する"),
          text: t("窗口起点 = 截点减三天，与截点都包含。包有效期左闭右开；已知生效日起截，累计直接用这个起点。加权均值分母是纳入会话的时长之和（小时）；累计只加指数，不乘权重。", "The fixed window begins three days before the cutoff, with both ends included. A pack’s effective interval includes its start and excludes a known end. Clip the fixed window at the effective start; accumulation begins at that start. The weighted denominator is eligible session duration in hours; the cumulative sum adds index values without weights.", "固定期間は基準日の三日前からで、両端を含みます。パックの有効期間は開始日を含み、終了日が分かる場合はその日を除きます。固定期間を適用開始日で切り、累計はその日から開始します。加重平均の分母は採用された時間の合計（h）、累計は重みを掛けず指数を足します。"),
          html: view("arithmetic")
        },
        {
          title: t("缺项、空值与零是三件事", "Absent, null and zero are different", "欠落・NULL・ゼロは別の状態"),
          text: t("只取截点当天的快照定义不会向前补一天。无源记录可缺键；有记录但无可用值，最小值或最大值可为 NULL。有效观测可为零；某些加权聚合也会对已有组的零分母输出零，不能据此推断源数据存在。", "An anchor-day snapshot does not fall back to a previous day. A missing source group can leave the key absent; if rows exist but have no usable value, min or max can be null. Zero can be an observation; some weighted aggregates also yield zero for a zero denominator in an existing group, rather than creating a missing group.", "基準日だけを取るスナップショットでは前日にさかのぼって補いません。元のグループがなければキーは欠落し得ます。行はあるが有効値がなければ最小・最大は NULL になり得ます。観測値のゼロとは別に、既存グループの分母がゼロならゼロを返す加重集計もあり、欠落行を作るわけではありません。"),
          html: table([t("状态", "State", "状態"), t("截点当天的示意输入", "Illustrative cutoff-day input", "基準日の例示入力")], [
            [t("键缺失", "Key absent", "キー欠落"), e(t("当天没有源记录", "No source row that day", "その日の元データ行なし"))],
            ["NULL", e(t("有源行，值均不可用", "Rows exist, no usable value", "元データ行あり、有効値なし"))],
            ["0", e(t("一条有效读数为 0", "A valid reading of 0", "有効な観測値が 0"))]
          ])
        },
        {
          title: t("划定日期，不等于证明当时可用", "Date filtering does not prove point-in-time availability", "日付の絞り込みだけでは当時の利用可能性を証明できない"),
          text: t("事件作业先分清车辆、事件日和版本，写入时用事件日作为分区日期。后来取得的包历史可以重建过去的边界，但不保证数据当时已采集到或能查询。验收还需查分区、覆盖、行唯一性和抽样回读；抽样不等于逐项核验。", "Event processing distinguishes vehicle, event date and version before writing with the event date as the partition date. A later pack snapshot can reconstruct past bounds; it does not prove those data had arrived or could be queried then. Acceptance includes partition, coverage and uniqueness checks plus sampled readback, not exhaustive value verification.", "事例処理では車両・発生日・版を区別し、発生日をパーティション日として書き込みます。後から得たパック履歴で過去の境界は再現できますが、当時そのデータが到着済みで参照可能だったとは限りません。受入時はパーティション・網羅性・行の一意性と標本の読み戻しを確認しますが、全値を照合するわけではありません。"),
          html: `<dl class="case-terms"><div><dt>${e(versionLabel)}</dt><dd>${e(versionName)}</dd></div><div><dt>${e(snapshotLabel)}</dt><dd>${time(historyAsOf)}</dd></div><div><dt>${e(t("旧包结束日（不含当天）", "Previous pack’s exclusive end", "前のパックの終了日（当日は含まない）"))}</dt><dd>${time(packs[0].end)}</dd></div></dl>`
        }
      ],
      mount({ root, signal, refreshMotion }) {
        root.addEventListener("change", ({ target }) => {
          const { value } = target;
          const key = target.dataset.fsControl;
          if (key === "definition") selected = value;
          else if (key === "anchor") mode = value;
          else return;
          const changed = key === "definition" ? ["preview", "catalog", "window", "raw", "arithmetic"] : ["preview", "clocks", "window", "raw", "arithmetic"];
          for (const name of changed) for (const el of root.querySelectorAll(`[data-fs-view="${name}"]`)) el.innerHTML = views[name]();
          refreshMotion();
        }, { signal });
      }
    };
  };
})();
