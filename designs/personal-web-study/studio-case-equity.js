(() => {
  "use strict";

  // Original teaching inputs, not masked figures from an actual company.
  const companies = {
    a: { revenue: 120, cogs: 84, opex: 15 },
    b: { revenue: 150, cogs: 111, opex: 16.5 },
  };
  const peer = { revenue: 140, cogs: 100.8, opex: 18.2 };
  const scenarios = {
    soft: { volume: -.05, price: -.02, marginChange: -.02 },
    base: { volume: .05, price: 0, marginChange: 0 },
    strong: { volume: .10, price: .01, marginChange: .01 },
  };
  function operating({ revenue, cogs, opex }) {
    const profit = revenue - cogs - opex;
    return { gross: (revenue - cogs) / revenue, expense: opex / revenue, profit, margin: profit / revenue };
  }
  function project(actual, { volume, price, marginChange }) {
    const revenue = actual.revenue * (1 + volume) * (1 + price);
    const gross = operating(actual).gross + marginChange;
    const profit = revenue * gross - actual.opex;
    return { revenue, gross, profit, margin: profit / revenue };
  }

  studioCases["equity-research"] = ({ locale, e, number, date }) => {
    const t = (zh, en, ja) => [zh, en, ja][locale];
    const name = {
      a: t("设备商 A", "Equipment Maker A", "機器メーカー A"),
      b: t("设备商 B", "Equipment Maker B", "機器メーカー B"),
    };
    const scenarioName = {
      soft: t("需求偏弱", "Soft demand", "需要が弱い"),
      base: t("基准情景", "Base case", "基準ケース"),
      strong: t("需求较强", "Strong demand", "需要が強い"),
    };
    const priorYear = t("2025 财年", "FY2025", "2025年度");
    const label = {
      company: t("虚构研究对象", "Fictional company", "架空の調査対象"),
      peer: t("示意同业 P", "Illustrative peer P", "比較企業 P（架空）"),
      revenue: t("营业收入", "Revenue", "売上高"),
      cost: t("销售成本", "Cost of sales", "売上原価"),
      gross: t("毛利率", "Gross margin", "売上総利益率"),
      expense: t("营业费用", "Operating expenses", "販売費・一般管理費"),
      expenseRate: t("营业费用率", "Operating expense ratio", "販管費率"),
      profit: t("营业利润", "Operating profit", "営業利益"),
      margin: t("营业利润率", "Operating margin", "営業利益率"),
      scenario: t("2026 财年情景假设（即时应用）", "FY2026 scenario (applies immediately)", "2026年度のシナリオ（即時反映）"),
      metric: t("指标", "Measure", "指標"),
      historical: t(`${priorYear}样例披露`, "FY2025 mock disclosure", `${priorYear}の模擬開示`),
      modeled: t("2026 财年情景值", "FY2026 scenario", "2026年度のシナリオ値"),
      unit: t("金额单位：百万元人民币。", "Amounts in CNY millions.", "金額単位：百万元（人民元）。"),
    };
    const n = value => number(value, { maximumFractionDigits: 2 });
    const pct = value => number(value, { style: "percent", maximumFractionDigits: 1 });
    const signed = value => number(value, { style: "percent", signDisplay: "exceptZero", maximumFractionDigits: 1 });
    const pp = value => `${number(Math.round(value * 1000) / 10, { signDisplay: "exceptZero", maximumFractionDigits: 1 })} ${t("个百分点", "pp", "ポイント")}`;
    const cutoff = date("2026-03-31");
    const annualRelease = date("2026-03-16");
    const laterRelease = date("2026-04-14");
    const yearEnd = date("2025-12-31");
    let company = "a";
    let scenario = "base";

    const table = (head, rows) => `<table class="case-table"><thead><tr>${head.map(value => `<th scope="col">${e(value)}</th>`).join("")}</tr></thead><tbody>${rows.map(([key, ...values]) => `<tr><th scope="row">${e(key)}</th>${values.map(value => `<td>${e(value)}</td>`).join("")}</tr>`).join("")}</tbody></table>`;
    const figure = (body, caption) => `<figure class="case-figure" data-case-motion>${body}<figcaption>${e(caption)}</figcaption></figure>`;
    const options = (labels, selected) => Object.entries(labels).map(([key, value]) => `<option value="${key}"${key === selected ? " selected" : ""}>${e(value)}</option>`).join("");
    const dynamic = (key, render) => `<div data-equity-view="${key}">${render()}</div>`;

    function preview() {
      const { revenue } = companies[company];
      return `<div class="case-flow"><div class="case-node"><small>${e(label.company)}</small><strong>${e(name[company])}</strong></div><div class="case-node"><small>${e(label.revenue)} · ${e(priorYear)}</small><strong>${e(n(revenue))}</strong></div></div>`;
    }

    function disclosure() {
      const { revenue } = companies[company];
      return table([t("材料", "Document", "資料"), t("采用口径", "Treatment", "扱い")], [
        [`${name[company]} · ${annualRelease}`, t(`纳入：${priorYear}报表，财年截至 ${yearEnd}。`, `Include: FY2025 statement, year ended ${yearEnd}.`, `採用：${priorYear}の年次報告書（${yearEnd}が期末）。`)],
        [`${label.peer} · ${annualRelease}`, t("纳入：同财年、同合并口径。", "Include: same fiscal year and consolidated scope.", "採用：同じ会計年度・連結範囲の基準。")],
        [`${name[company]} · ${laterRelease}`, t("剔除：订单更新晚于研究截点。", "Exclude: order update came after the research cutoff.", "除外：受注の更新は調査基準日より後。")],
      ]) + `<p class="case-readout">${e(label.revenue)} · <strong data-case-result="equity-revenue" data-value="${revenue}">${e(n(revenue))}</strong> / ${e(priorYear)}</p>`;
    }

    function bridge() {
      const actual = companies[company];
      return `<div class="case-flow">${[[label.revenue, actual.revenue], [label.cost, -actual.cogs], [label.expense, -actual.opex], [label.profit, operating(actual).profit]].map(([key, value]) => `<div class="case-node" data-case-motion><small>${e(key)}</small><strong>${e(n(value))}</strong></div>`).join("")}</div>`;
    }

    function comparison() {
      const actual = operating(companies[company]);
      const ref = operating(peer);
      const message = company === "a"
        ? t("A 的毛利率更高，费用占比也略低。两者都拉开了营业利润率差距。", "A has a higher gross margin and spends a slightly smaller share of revenue on operating expenses. Both widen the operating-margin gap.", "A は売上総利益率が高く、販管費率もやや低いため、営業利益率に差がつく。")
        : t("B 的毛利率较低，但较低的费用率正好抵消了差距。", "B’s lower operating expense ratio exactly offsets its lower gross margin.", "B は売上総利益率が低いものの、販管費率の低さで差が相殺される。");
      return table([label.metric, name[company], label.peer], [
        [label.gross, pct(actual.gross), pct(ref.gross)],
        [label.expenseRate, pct(actual.expense), pct(ref.expense)],
        [label.margin, pct(actual.margin), pct(ref.margin)],
      ]) + `<p class="case-readout"><strong data-case-result="equity-gap">${e(pp(actual.margin - ref.margin))}</strong> · ${e(message)}</p>`;
    }

    function outcome() {
      const actual = companies[company];
      const past = operating(actual);
      const next = project(actual, scenarios[scenario]);
      const takeaway = next.profit > past.profit
        ? t("营业利润高于 2025 财年；下一步核实新增订单是否足以支撑销量。", "Profit exceeds FY2025. Next, check whether new orders support the assumed volume.", "営業利益は2025年度より高い。次に、想定販売量を新規受注で裏付けられるか確かめる。")
        : t("营业利润低于 2025 财年；优先核实价格压力和毛利率。", "Profit falls below FY2025. Check pricing pressure and gross margin first.", "営業利益は2025年度より低い。まず値下げ圧力と売上総利益率を確かめる。");
      return `<p class="case-readout"><strong>${e(label.profit)} <span data-case-result="equity-profit" data-value="${next.profit.toFixed(4)}">${e(n(next.profit))}</span></strong> · ${e(takeaway)}</p>`
        + table([label.metric, label.historical, label.modeled], [
          [label.revenue, n(actual.revenue), n(next.revenue)],
          [label.gross, pct(past.gross), pct(next.gross)],
          [label.profit, n(past.profit), n(next.profit)],
          [label.margin, pct(past.margin), pct(next.margin)],
        ]);
    }

    function audit() {
      const actual = companies[company];
      const past = operating(actual);
      const input = scenarios[scenario];
      const next = project(actual, input);
      const priceOnly = project(actual, { ...input, price: input.price - .01 });
      return table([label.metric, `${name[company]} · ${scenarioName[scenario]}`], [
        [t("销量变化 / 单价变化", "Volume / unit price change", "販売数量 / 単価の変化"), `${signed(input.volume)} / ${signed(input.price)}`],
        [t("情景收入 = 基期收入 × 两个乘数", "Revenue = prior-year revenue × both factors", "売上高 = 基準年の売上高 × 数量と単価の倍率"), `${n(actual.revenue)} × ${n(1 + input.volume)} × ${n(1 + input.price)} = ${n(next.revenue)}`],
        [t("情景毛利率 = 基期毛利率 + 调整量", "Gross margin = prior-year margin plus adjustment", "売上総利益率 = 基準年の利益率 + 調整幅"), `${pct(past.gross)} → ${pct(next.gross)} (${pp(input.marginChange)})`],
        [t("情景营业利润 = 收入 × 毛利率 − 固定营业费用", "Operating profit = revenue × gross margin − fixed operating expenses", "営業利益 = 売上高 × 売上総利益率 − 固定の販管費"), `${n(next.revenue)} × ${pct(next.gross)} − ${n(actual.opex)} ≈ ${n(next.profit)}`],
        [t("单价增幅再减 1 个百分点，其他不变", "One point less unit-price growth, all else fixed", "単価伸び率を 1 ポイント下げ、他は一定"), `${n(next.profit)} → ${n(priceOnly.profit)}`],
      ]);
    }

    const views = { preview, disclosure, bridge, comparison, outcome, audit };
    return {
      lede: t("我在券商实习中整理机械行业公司的公开披露和竞争位置，并用定量分析支持不同情景下的讨论。", "During a securities research internship, I organized public operating disclosures and competitive context for a machinery company, using quantitative analysis to support scenario discussions.", "証券会社でのインターンでは、機械メーカーの公開情報と競争環境を整理し、定量分析をもとに複数のシナリオを検討した。"),
      impact: {
        title: t("把事实和假设分开", "Separate what’s known from what’s assumed", "確認できる事実と仮定を分ける"),
        text: t("把公司经营、同业表现和市场环境放在一个研究框架里，便于讨论：哪些差异有披露支撑，哪些结论取决于假设？", "The research brought company operations, peers and market conditions together so readers could see which differences were supported by disclosures and which conclusions depended on assumptions.", "会社の業績、同業他社、市場環境を一つの枠組みで整理し、開示資料で説明できる差と、仮定次第で変わる結論を見分けられるようにした。"),
      },
      example: {
        title: t("虚构设备制造商", "A fictional equipment manufacturer", "架空の機器メーカー"),
        html: `<p>${e(t("用模拟年报与一组教学假设做一次小型研究。公司、材料和数字均为虚构，并非原报告。", "Use mock annual disclosures and teaching assumptions to walk through a small research exercise. None of the companies, documents or numbers come from the original report.", "模擬の年次開示と教材用の仮定をもとに調査を進める。企業・資料・数値はすべて架空で、当時の報告書からの引用ではない。"))}</p>` + figure(dynamic("preview", preview), `${label.historical} · ${label.unit}`),
      },
      steps: [
        {
          title: t("哪些材料在当时可用？", "What was available at the cutoff?", "基準日までに使えた資料は？"),
          text: t(`先锁定研究截点 ${cutoff}，再看材料发布日期。财年截至日与披露日不是同一天。`, `Set the research cutoff to ${cutoff}, then check the release dates. The reporting period and publication date are not the same.`, `調査基準日を ${cutoff} とし、公表日を照合する。決算期末日と開示日は別の日付。`),
          html: `<div class="case-controls"><label>${e(label.company)} <select data-equity-company>${options(name, company)}</select></label></div>` + figure(dynamic("disclosure", disclosure), label.unit),
        },
        {
          title: t("哪些数字来自披露？", "Which figures come from disclosures?", "どの数値が開示資料に基づく？"),
          text: t("先用样例报表把收入减去销售成本和营业费用。不要把下一年的销量、单价或毛利率假设混入基期。", "Subtract cost of sales and operating expenses from the example’s disclosed revenue. Keep next-year volume, price and gross-margin assumptions out of this baseline.", "模擬の開示資料にある売上高から売上原価と販管費を引く。翌年の販売数量・単価・売上総利益率の仮定は基準年に混ぜない。"),
          html: figure(dynamic("bridge", bridge), `${label.historical} · ${label.unit}`),
        },
        {
          title: t("同口径下，差距出在哪里？", "Where does the like-for-like gap come from?", "同じ基準で比べると、差はどこから？"),
          text: t("用同一财年、同一合并报表口径比较。每个比率都用各自公司的营业收入作分母。", "Compare the same fiscal year and consolidated reporting scope. Each ratio uses that company’s own revenue as its denominator.", "同じ会計年度・連結ベースで比較する。各比率の分母は、それぞれの企業の売上高。"),
          html: figure(dynamic("comparison", comparison), t("营业利润率 = 毛利率 − 营业费用率。", "Operating margin = gross margin − operating expense ratio.", "営業利益率 = 売上総利益率 − 販管費率。")),
        },
        {
          title: t("换一组假设，还能得出同样的结论吗？", "Does the conclusion hold under different assumptions?", "仮定を変えても結論は同じ？"),
          text: t("切换销量、单价和毛利率的情景组合，观察利润和下一步要查证的内容如何变化。", "Switch the volume, price and gross-margin assumptions together. Watch both the profit and what you would verify next.", "販売数量・単価・売上総利益率の仮定をまとめて切り替え、利益と次の確認事項の変化を見る。"),
          html: `<div class="case-controls"><label>${e(label.scenario)} <select data-equity-scenario>${options(scenarioName, scenario)}</select></label></div>` + figure(dynamic("outcome", outcome), label.unit),
        },
      ],
      evidence: [
        { title: t("研究工作", "Research scope", "調査の範囲"), text: t("实习期间，我整理过机械行业公司的基本面、经营表现、竞争位置和市场环境，并为研究讨论提供定量分析。", "In the internship, I synthesized a machinery company’s fundamentals, operating performance, competitive positioning and market conditions, and provided quantitative analysis for the research discussion.", "インターンでは機械メーカーの事業基盤、業績、競争上の位置づけ、市場環境を整理し、調査の議論に定量分析を提供した。") },
        { title: t("不在这里公开的内容", "What isn’t reproduced here", "ここには再掲しないもの"), text: t("这里不复原原报告、公司假设或估值方法。虚构利润桥接展示的是研究逻辑，不是投资建议或业绩记录。", "This does not reproduce the report, company assumptions or valuation methods. The invented operating-profit bridge illustrates research reasoning, not investment advice or a performance record.", "当時の報告書、企業固有の仮定、評価手法は再現しない。架空の営業利益ブリッジは調査の考え方を示すもので、投資助言や運用実績ではない。") },
      ],
      notes: [
        { title: t("复算当前情景", "Recalculate the selected scenario", "選択中のシナリオを再計算"), text: t("营业费用固定在 2025 财年水平。毛利率是独立假设，不从销量或单价推导。计算用未四舍五入的数值，展示金额保留至多两位小数。", "Operating expenses stay at FY2025 levels. Gross margin is an independent assumption, not inferred from volume or price. Calculations use unrounded values; shown amounts use up to two decimal places.", "販管費は2025年度の水準で固定する。売上総利益率は独立の仮定で、販売数量や単価からは求めない。丸め前の値で計算し、金額は小数第2位まで表示する。"), html: `<p>${e(label.unit)}</p>${dynamic("audit", audit)}` },
        { title: t("比较何时会失效？", "When would the comparison break?", "どんなとき比較が成り立たないか？"), text: t(`样例只纳入 ${cutoff} 或之前发布的 2025 财年披露。如果一家把售后服务成本记在销售成本，另一家记在营业费用，毛利率差距可能只是分类差异。先核对口径，不能只凭比率归因。`, `Only FY2025 disclosures available by ${cutoff} enter this example. If one company books service costs in cost of sales and another in operating expenses, the gross-margin gap could be a classification difference. Check the reporting basis before explaining the gap.`, `この例では ${cutoff} までに公表された2025年度の資料だけを採用する。一方がアフターサービス費用を売上原価に、他方が販管費に計上するなら、売上総利益率の差は会計分類の違いかもしれない。理由を述べる前に集計基準を確認する。`) },
      ],
      mount({ root, signal, restart, refreshMotion }) {
        const companySelect = root.querySelector("[data-equity-company]");
        const scenarioSelect = root.querySelector("[data-equity-scenario]");
        const update = (...keys) => root.querySelectorAll("[data-equity-view]").forEach(node => {
          if (keys.includes(node.dataset.equityView)) node.innerHTML = views[node.dataset.equityView]();
        });
        companySelect.addEventListener("change", () => {
          company = companySelect.value;
          update(...Object.keys(views));
          restart(companySelect);
        }, { signal });
        scenarioSelect.addEventListener("change", () => {
          scenario = scenarioSelect.value;
          update("outcome", "audit");
          refreshMotion?.();
        }, { signal });
      },
    };
  };
})();
