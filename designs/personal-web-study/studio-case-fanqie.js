(() => {
  'use strict';

  // Invented titles and counts, not rescaled business data.
  const books = [
    { name: ['《雾港来信》', 'Letters from Fog Harbor', '『霧の港からの手紙』'], days: [[108, 180, 42], [178, 235, 57], [184, 280, 59]], color: 'light-dark(#2a78d6,#3b8bea)', dash: 'none' },
    { name: ['《月台花店》', 'The Platform Florist', '『ホームの花屋』'], days: [[94, 280, 61], [104, 325, 72], [116, 370, 84]], color: 'light-dark(#bd490f,#e16f3d)', dash: '6 4' },
  ];
  const caps = [200, 500, 100];
  const weights = [[35, 45, 20], [60, 25, 15]];
  const normalize = (v, i) => 100 * Math.min(v / caps[i], 1);
  const score = (raw, w) => raw.reduce((sum, v, i) => sum + normalize(v, i) * weights[w][i] / 100, 0);

  studioCases['fanqie-ip'] = ({ locale, e, number }) => {
    const t = (zh, en, ja) => [zh, en, ja][locale];
    const n = v => number(v, { maximumFractionDigits: 2 });
    const day = i => t(`第 ${n(i + 1)} 日`, `Day ${n(i + 1)}`, `${n(i + 1)} 日目`);
    const names = books.map(book => book.name[locale]);
    const signals = [t('搜索', 'Search', '検索'), t('阅读', 'Reading', '読書'), t('传播', 'Sharing', '拡散')];
    const counts = [t('搜索次数', 'Searches', '検索回数'), t('阅读次数', 'Reading sessions', '読書セッション数'), t('分享次数', 'Shares', '共有回数')];
    const presets = [t('均衡', 'Balanced', 'バランス型'), t('偏重搜索', 'Search-led', '検索重視')];
    let selected = 0;
    let preset = 0;
    const result = v => `<strong data-case-result>${e(n(v))}</strong>`;
    const part = (key, html) => `<div data-fanqie-part="${key}">${html}</div>`;
    const figure = (key, caption, html) => `<figure class="case-figure" aria-labelledby="fanqie-${key}"><figcaption id="fanqie-${key}">${e(caption)}</figcaption>${html}</figure>`;
    const flow = nodes => `<div class="case-flow">${nodes.map(html => `<div class="case-node" data-case-motion>${html}</div>`).join('')}</div>`;
    const control = (key, label, options) => `<div class="case-controls"><label style="display:grid;max-width:100%;gap:.25rem">${e(label)}<select style="min-width:0;max-width:100%" data-fanqie-${key}>${options.map((v, i) => `<option value="${i}">${e(v)}</option>`).join('')}</select></label></div>`;
    const readout = html => `<p class="case-readout">${html}</p>`;
    const scope = () => flow(books.map((book, i) => {
      const series = book.days.map(raw => score(raw, preset));
      const label = `${presets[preset]} · ${series.map((v, j) => `${day(j)}: ${n(v)} / 100`).join(' · ')}`;
      return `<small>${e(i === selected ? t('当前拆解', 'Focus title', '今回の対象') : t('对照作品', 'Comparison title', '比較対象'))}</small><strong>${e(names[i])}</strong>
        <svg width="100%" height="33" viewBox="0 0 100 33" preserveAspectRatio="none" role="img" aria-label="${e(label)}"><title>${e(label)}</title><polyline points="${series.map((v, j) => `${4 + j * 46},${31 - v * .28}`).join(' ')}" fill="none" stroke-width="2" vector-effect="non-scaling-stroke" stroke-dasharray="${book.dash}" style="stroke:${book.color}"/></svg>
        <span>${e(day(2))}: ${result(series[2])} / 100</span>`;
    }));
    const breakdown = () => flow(books[selected].days[2].map((raw, i) => {
      const v = normalize(raw, i);
      const label = `${counts[i]}: ${n(raw)} / ${n(caps[i])} = ${n(v)} / 100`;
      return `<strong>${e(signals[i])}</strong><small>${e(counts[i])}: ${e(n(raw))} / ${e(n(caps[i]))}</small>
        <svg width="100%" height="14" viewBox="0 0 100 14" preserveAspectRatio="none" role="img" aria-label="${e(label)}" tabindex="0"><title>${e(label)}</title><rect y="5" width="100" height="4" rx="1" fill="currentColor" opacity=".22"/><rect y="5" width="${v}" height="4" rx="1" style="fill:${books[0].color}"/></svg><span>${result(v)} / 100</span>`;
    }));
    const quality = () => {
      const raw = books[selected].days[2];
      const i = selected === 0 ? 2 : 1;
      const before = selected === 0 ? n(169) : t('未到', 'Not received', '未着');
      const issue = selected === 0 ? t('传播突跳：上游记录重复。', 'Sharing spike: duplicate source records.', '拡散の急増：データ元に重複。') : t('阅读迟到：等待同一统计日的完整批次。', 'Late reading data: wait for the complete batch for the same day.', '読書データの遅延：同じ集計日の完全なバッチを待つ。');
      const wrong = n(score([raw[0], raw[1], 169], preset));
      const rule = selected === 0 ? t(`若不去重，即使封顶也会算成 ${wrong} 分。`, `Without deduplication, even the capped score would be ${wrong}.`, `重複を除かないと、上限を設けても ${wrong} 点になる。`) : t('未到不等于零：补齐前不发布当天分数。', 'Missing is not zero: hold the score until the batch arrives.', '未着はゼロではない。補完までスコアの公表を保留する。');
      return flow([
        `<strong>${e(t('初检', 'Initial check', '初回チェック'))}</strong><span>${e(counts[i])}: ${e(before)}</span><small>${e(issue)}</small>`,
        `<strong>${e(t('复核后发布', 'Publish after review', '確認後に公表'))}</strong><span>${e(counts[i])}: ${e(n(raw[i]))}</span><small>${e(rule)}</small>`,
      ]) + readout(`${e(names[selected])} · ${e(presets[preset])} · ${result(score(raw, preset))} / 100`);
    };
    const trend = () => {
      const scores = books.map(book => book.days.map(raw => score(raw, preset)));
      const x = i => 45 + i * 107;
      const y = v => 111 - v * .95;
      const summary = i => `${day(i)} · ${names.map((name, j) => `${name} ${n(scores[j][i])}`).join(' / ')}`;
      const legend = flow(books.map((book, i) => `<svg width="32" height="10" viewBox="0 0 32 10" aria-hidden="true"><path d="M1 5H31" stroke-width="2" stroke-dasharray="${book.dash}" style="stroke:${book.color}"/></svg><span>${e(names[i])} · ${result(scores[i][2])}</span>`));
      return `${legend}<svg width="100%" style="max-block-size:15rem" viewBox="0 0 294 140" role="group" aria-label="${e(t('三日热度走势（0–100 分）', 'Three-day popularity trend (0–100 points)', '3 日間の人気推移（0～100 点）'))}" data-case-motion>
        ${[0, 50, 100].map(v => `<path d="M32 ${y(v)}H269" stroke="currentColor" opacity=".25"/><text x="26" y="${y(v) + 3}" text-anchor="end" font-size="11" fill="currentColor">${e(n(v))}</text>`).join('')}
        <path data-fanqie-crosshair d="M${x(2)} 16V111" stroke="currentColor" stroke-dasharray="2 3" opacity=".7"/>
        ${scores.map((series, i) => `<g aria-hidden="true" style="stroke:${books[i].color};fill:${books[i].color}"><polyline points="${series.map((v, j) => `${x(j)},${y(v)}`).join(' ')}" fill="none" stroke-width="2" stroke-dasharray="${books[i].dash}"/>${series.map((v, j) => i === 0 ? `<circle cx="${x(j)}" cy="${y(v)}" r="3"/>` : `<rect x="${x(j) - 5}" y="${y(v) - 5}" width="10" height="10" fill="none"/>`).join('')}</g>`).join('')}
        ${scores[0].map((_, i) => `<text x="${x(i)}" y="130" text-anchor="middle" font-size="11" fill="currentColor">${e(day(i))}</text><rect tabindex="0" role="img" aria-label="${e(summary(i))}" data-fanqie-day="${i}" data-x="${x(i)}" data-summary="${e(summary(i))}" x="${[28, 99, 206][i]}" y="12" width="${[71, 107, 84][i]}" height="103" fill="transparent"><title>${e(summary(i))}</title></rect>`).join('')}
        </svg><p class="case-readout" data-fanqie-inspect>${e(summary(2))}</p>`;
    };
    const choice = () => e(preset === 0
      ? t(`模拟选择：先小量试投${names[1]}。两部末日得分接近，但这部的阅读与传播更强。`, `Mock decision: give ${names[1]} a small trial first. The final scores are close, but this title is stronger on reading and sharing.`, `模擬判断：${names[1]}を小規模に試す。最終日の点差は小さいが、読書と拡散が強い。`)
      : t(`模拟选择：若目标是搜索关注，先小量试投${names[0]}。搜索领先不是已证明的推广效果。`, `Mock decision: if the goal is search interest, give ${names[0]} a small trial first. Leading on search does not prove campaign lift.`, `模擬判断：検索での関心が目標なら、${names[0]}を小規模に試す。検索での優位は宣伝効果の証明ではない。`));
    const math = () => {
      const raw = books[selected].days[2];
      const terms = raw.map((v, i) => `${n(normalize(v, i))} × ${number(weights[preset][i] / 100, { style: 'percent' })}`).join(' + ');
      return `<div class="case-terms"><dl style="margin:0;min-width:0"><dt>${e(t('当前末日算式', 'Current final-day calculation', '現在の最終日の計算'))}</dt><dd>${e(names[selected])}: ${e(terms)} = ${result(score(raw, preset))}</dd></dl></div>`;
    };
    const rows = books.flatMap((book, i) => book.days.map((raw, j) => [`${names[i]} · ${day(j)}`, ...raw.map(n), ...weights.map((_, w) => n(score(raw, w)))]));
    const table = `<div class="case-table-wrap" tabindex="0"><table class="case-table"><caption>${e(t('复核计数与权重敏感性', 'Reviewed counts and weight sensitivity', '確認済み件数と重みの感度'))}</caption><thead><tr>${[t('作品 · 统计日', 'Title · reporting day', '作品・集計日'), ...signals, ...presets.map(p => `${p} (/100)`)].map(name => `<th scope="col">${e(name)}</th>`).join('')}</tr></thead><tbody>${rows.map(([label, ...cells]) => `<tr><th scope="row">${e(label)}</th>${cells.map(v => `<td>${e(v)}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`;

    return {
      lede: t('我用搜索、阅读和分享数据，为番茄小说做了按作品每日更新的热度指数和看板。', 'I built a daily popularity index and dashboard for Fanqie titles using search, reading and sharing data.', '検索・読書・共有のデータを使い、番茄小説の作品別人気指標と日次ダッシュボードを構築した。'),
      impact: {
        title: t('用在续投讨论里', 'Used in promotion decisions', '宣伝継続の判断材料に'),
        text: t('营销团队用看板比较作品、回看活动附近的走势，并据此讨论和调整部分作品的续投。我交付测量工具，投放由营销团队决定。', 'Marketing used the dashboard to compare titles, review trends around campaigns and change which titles it kept promoting. I delivered the measurement tool; marketing made the spending decisions.', 'マーケティングチームは作品を比較し、施策前後の推移を見直して、宣伝を継続する作品の一部を変更した。測定ツールは私が提供し、出稿はチームが決めた。'),
      },
      example: { title: t('两部虚构作品，同一观察窗', 'Two fictional titles, one reporting window', '架空の 2 作品を同じ期間で比較'),
        html: figure('example', t('独立构造的三日样例。不使用真实作品、企业数据或生产公式。', 'An independently constructed three-day example. No real titles, company data or production formula.', '独自に作成した 3 日間の例。実在作品・企業データ・本番の算式は使わない。'), part('scope', scope())) },
      steps: [
        { title: t('先比较哪部作品？', 'Which title should we inspect first?', 'まずどの作品を詳しく見る？'),
          text: t('先对齐作品与统计日。切换只改变拆解对象，两部作品始终放在同一时间轴上比较。', 'Align the title and reporting day first. Changing the focus changes which title we inspect, not the comparison window.', 'まず作品と集計日をそろえる。対象を切り替えても、2 作品を同じ期間で比較する。'),
          html: control('book', t('拆解对象', 'Title to inspect', '詳細を見る作品'), names) + figure('units', t('三项信号分别按「作品 × 统计日」汇总。', 'Aggregate each signal separately by title and reporting day.', '3 つのシグナルを作品・集計日ごとに別々に集計する。'), flow(signals.map((v, i) => `${e(v)}<strong>${e(counts[i])}</strong>`))) },
        { title: t('三个信号分别在说什么？', 'What does each signal tell us?', '各シグナルは何を表す？'),
          text: t('有人搜索，有人阅读，有人分享。这些是不同来源的汇总次数，不是追踪同一用户的漏斗。先各自换到 0–100 分再比较。', 'Some people search, some read, some share. These are separate event totals, not a funnel following the same people. Put each signal on a 0–100 scale before comparing.', '検索する人、読む人、共有する人がいる。異なるデータ元の回数で、同一ユーザーを追ったファネルではない。比較の前に各指標を 0～100 点にそろえる。'),
          html: figure('signals', t('第 3 日复核后：次数 / 示意基准 → 分项得分', 'Day 3 after review: count / example benchmark → component score', '3 日目の確認後：回数 / 例示用の基準値 → 内訳スコア'), part('signals', breakdown())) },
        { title: t('迟到或突跳怎么处理？', 'What if a signal is late or spikes?', '遅延や急増があったら？'),
          text: t('质量检查先于评分。所选权重立即应用到复核后的数据与下一步的走势。', 'Quality checks come before scoring. The selected weights apply immediately to the reviewed data and the trend in the next step.', '品質チェックはスコア計算より先。選択した重みは確認済みデータと次のステップの推移にすぐ反映される。'),
          html: control('weight', t('示意权重', 'Example weights', '例示用の重み'), presets) + figure('qc', t('第 3 日 · 从异常提示到复核值', 'Day 3 · From quality flag to reviewed count', '3 日目・品質アラートから確認済みの件数へ'), part('qc', quality())) },
        { title: t('这条走势值得怎么行动？', 'What decision would this trend support?', 'この推移からどんな判断ができる？'),
          text: t('两部作品用同一组权重回算，避免把更换权重误当成走势变化。总分接近时，回看分项与实际推广目标。', 'Recalculate both titles and all days with the same weights so a weight change cannot masquerade as a trend. When scores are close, check the separate signals against the campaign goal.', '重みの変更を推移と取り違えないよう、両作品の全日程を同じ重みで再計算する。総合点が近ければ、宣伝目的に照らして内訳を確認する。'),
          html: figure('trend', t('复核后热度走势 · 0–100 分', 'Reviewed popularity trend · 0–100 points', '確認後の人気推移・0～100 点'), part('trend', trend())) + `<p class="case-readout" data-fanqie-part="choice">${choice()}</p>` },
      ],
      evidence: [
        { title: t('把数据跑成日更看板', 'From source feeds to a daily dashboard', 'データ収集から日次ダッシュボードまで'), text: t('我统一内部和外部信号的作品关联、统计粒度与更新时间，建设自动化数据管道、异常检查和订正后的重算流程，并交付日更指数与看板。', 'I aligned title matching, reporting grain and refresh timing across internal and external sources, automated ingestion, anomaly checks and rescoring after corrections, and delivered the daily index and dashboard.', '社内・外部データの作品対応、集計粒度、更新時刻をそろえ、取り込み・異常チェック・訂正後の再計算を自動化し、日次指標とダッシュボードを提供した。') },
        { title: t('指数是讨论依据，不是增量验证', 'Decision support, not proof of incrementality', '判断材料であって増分効果の証明ではない'), text: t('结合已知活动回看分项走势，可以判断指数是否符合业务语境。那不是用未来数据检验预测，也不能把推广链路下载量的前后变化归因给指数或策略。', 'Reviewing signals around known campaigns helped check whether the index made sense in context. This was not a forecast test on future data, and a before/after change in promotion-linked downloads cannot be attributed to the index or strategy.', '既知の施策前後で内訳の推移を見て、指標が業務の文脈に合うか確認できた。将来データでの予測検証ではなく、宣伝経由のダウンロードの前後差を指標や戦略の効果とはみなせない。') },
      ],
      notes: [
        { title: t('从次数到同一量纲', 'From counts to a common scale', '回数を共通の尺度にそろえる'), text: t('示例以每天结束为截点，迟到批次仍归原统计日。每项得分 = 100 × min(次数 ÷ 基准, 1)；搜索、阅读、传播的基准分别是 200、500、100 次。基准不是漏斗分母，也不是公司阈值。', 'The fictional cut is the end of each reporting day; late batches still belong to the original event day. Each signal scores 100 × min(count ÷ benchmark, 1). The benchmarks are 200 searches, 500 reading sessions and 100 shares, not funnel denominators or company thresholds.', '架空例では集計日の終了が締めで、遅延バッチは元の集計日に計上。各スコアは 100 × min（回数 ÷ 基準値, 1）。基準値は検索 200 回、読書 500 セッション、共有 100 回。ファネルの分母でも社内基準でもない。'), html: part('math', math()) },
        { title: t('权重从哪里来？', 'Where do the weights come from?', '重みはどこから来る？'), text: t('实际项目用 PCA 为相关信号提供统计视角，并通过 AHP 纳入与业务团队商定的重要性判断。未复刻生产合成公式；示例仅按搜索／阅读／传播的两组固定权重求和：35%／45%／20% 或 60%／25%／15%，不是线上可调参数。', 'In the project, PCA provided a statistical view of correlated signals; AHP incorporated judgments agreed with business partners. The production combination is not reconstructed. The demo weights normalized search / reading / sharing by 35% / 45% / 20% or 60% / 25% / 15%. These are not live dashboard controls.', '実際の案件では PCA で相関するシグナルを統計的に捉え、AHP で業務チームと合意した重要度判断を取り入れた。本番の合成式は再現していない。例では検索・読書・拡散を 35%・45%・20% または 60%・25%・15% で加重合計する。本番で操作できる設定ではない。'), html: table },
        { title: t('质量检查如何改变判断', 'What the quality check prevents', '品質チェックで何を防ぐか'), text: t('第 3 日，若把重复的分享记录算进去，均衡权重会错误选中《雾港来信》。另一部作品迟到的阅读批次也不能用零代替。只有用复核后的数据，才能讨论两组权重下的选择差异。', 'On Day 3, counting duplicate shares would make the balanced preset favor Letters from Fog Harbor incorrectly. Nor should a late reading batch for the other title be replaced with zero. Reviewing the counts first lets us compare what changes when we change the weights.', '3 日目、共有の重複を含めれば、バランス型で誤って『霧の港からの手紙』が上位になる。もう一方の作品で遅れて届く読書データもゼロに置き換えない。確認済み件数を使って初めて、重みによる結果の違いを比較できる。') },
      ],
      mount({ root, signal, restart, refreshMotion }) {
        const render = parts => Object.entries(parts).forEach(([key, template]) => {
          const target = root.querySelector(`[data-fanqie-part="${key}"]`);
          if (target) target.innerHTML = template();
        });
        root.addEventListener('change', event => {
          const control = event.target;
          const next = Number(control.value);
          if (control.matches('[data-fanqie-book]') && books[next] && next !== selected) {
            selected = next;
            render({ scope, signals: breakdown, qc: quality, math });
            restart(control);
          } else if (control.matches('[data-fanqie-weight]') && weights[next] && next !== preset) {
            preset = next;
            render({ scope, qc: quality, trend, choice, math });
            refreshMotion();
          }
        }, { signal });
        const inspect = event => {
          const mark = event.target.closest('[data-fanqie-day]');
          if (!mark) return;
          root.querySelector('[data-fanqie-inspect]').textContent = mark.dataset.summary;
          root.querySelector('[data-fanqie-crosshair]').setAttribute('d', `M${mark.dataset.x} 16V111`);
        };
        root.addEventListener('pointerover', inspect, { signal });
        root.addEventListener('focusin', inspect, { signal });
      },
    };
  };
})();
