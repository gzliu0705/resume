(() => {
  'use strict';

  // [Installed at first view, not installed, new activations]; one unique viewer per period.
  // Both example campaigns are independently invented, not transformed records.
  const samples = [
    [[[300, 200, 12], [100, 400, 33]], [[400, 150, 6], [150, 300, 24]]],
    [[[260, 180, 14], [140, 420, 36]], [[375, 125, 5], [225, 275, 23]]],
  ];
  const totals = groups => [0, 1, 2].map(i => groups.reduce((sum, g) => sum + g[i], 0));
  const share = (installed, cold) => cold / (installed + cold);
  const coldRate = (_, cold, activations) => activations / cold;
  const overall = (installed, cold, activations) => activations / (installed + cold);
  const colors = ['light-dark(#2a78d6,#3b8bea)', 'light-dark(#bd490f,#e16f3d)'];

  studioCases['qishui-acquisition'] = ({ locale, e, number }) => {
    const t = (zh, en, ja) => [zh, en, ja][locale];
    const n = v => number(v, { maximumFractionDigits: 2 });
    const p = v => number(v, { style: 'percent', minimumFractionDigits: 1, maximumFractionDigits: 2 });
    const pp = v => `${n(v * 100)} ${t('个百分点', 'pp', 'ポイント')}`;
    const campaigns = [t('样例 A · 耳机主题', 'Example A · Headphone theme', '例 A・ヘッドホン企画'), t('样例 B · 歌单主题', 'Example B · Playlist theme', '例 B・プレイリスト企画')];
    const groups = [t('氛围音乐', 'Ambient music', 'アンビエント音楽'), t('舞蹈短片', 'Dance clips', 'ダンス動画')];
    const periods = [t('前期', 'Earlier', '前期'), t('后期', 'Later', '後期')];
    const installed = t('已安装', 'Installed', 'インストール済み');
    const cold = t('未安装', 'Not installed', '未インストール');
    const activations = t('新用户激活', 'New activations', '新規アクティベーション');
    const viewers = t('去重观看者', 'Unique viewers', 'ユニーク視聴者');
    const rateLabel = t('未安装者激活率', 'Activation rate among non-installed viewers', '未インストール視聴者の新規アクティベーション率');
    let sample = 0;
    let period = 1;
    const active = () => samples[sample];
    const result = v => `<strong data-case-result>${e(v)}</strong>`;
    const part = (key, html) => `<div data-qishui-part="${key}">${html}</div>`;
    const figure = (key, label, html) => `<figure class="case-figure" aria-labelledby="qishui-${key}"><figcaption id="qishui-${key}">${e(label)}</figcaption>${html}</figure>`;
    const flow = nodes => `<div class="case-flow">${nodes.map(html => `<div class="case-node" data-case-motion>${html}</div>`).join('')}</div>`;
    const control = (key, label, options, selected) => `<div class="case-controls"><label style="display:grid;max-width:100%;gap:.25rem">${e(label)}<select style="min-width:0;max-width:100%" data-qishui-${key}>${options.map((v, i) => `<option value="${i}"${i === selected ? ' selected' : ''}>${e(v)}</option>`).join('')}</select></label></div>`;
    const readout = html => `<p class="case-readout">${html}</p>`;
    const table = (label, headers, rows) => `<div class="case-table-wrap" tabindex="0"><table class="case-table"><caption>${e(label)}</caption><thead><tr>${headers.map(v => `<th scope="col">${e(v)}</th>`).join('')}</tr></thead><tbody>${rows.map(([head, ...cells]) => `<tr><th scope="row">${e(head)}</th>${cells.map(v => `<td>${e(v)}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`;
    const scope = () => flow(active().map((verticals, i) => {
      const [a, b, c] = totals(verticals);
      return `<strong>${e(periods[i])}</strong><span>${e(viewers)} ${result(n(a + b))}</span><span>${e(activations)} ${result(n(c))}</span><span>${e(t('渠道总体率', 'Overall channel rate', 'チャネル全体の率'))} ${result(p(overall(a, b, c)))}</span>`;
    }));
    const mix = () => {
      const labels = [installed, cold];
      const key = (label, i) => `<svg width="23" height="12" aria-hidden="true"><rect x="1" y="2" width="21" height="8" rx="2" style="fill:${colors[i]}"/>${i ? '<path d="m3 10 6-8m2 8 6-8m2 8 3-4" stroke="currentColor" stroke-width="1"/>' : ''}</svg>${e(label)}`;
      return flow(labels.map(key)) + active().map((verticals, i) => {
        const [a, b] = totals(verticals);
        const split = 300 * (1 - share(a, b));
        const labelsForBar = [a, b].map((v, j) => `${labels[j]} ${n(v)} (${p(v / (a + b))})`);
        return `<div data-case-motion><strong>${e(periods[i])}</strong>
          <svg width="100%" height="30" viewBox="0 0 300 30" preserveAspectRatio="none" role="group" aria-label="${e(periods[i])}">
            <defs><pattern id="qishui-hatch-${i}" width="8" height="8" patternUnits="userSpaceOnUse"><path d="M-2 2L2-2M0 8L8 0M6 10L10 6" stroke="currentColor" stroke-width="1" opacity=".55"/></pattern></defs>
            ${[[0, split - 1], [split + 1, 299 - split]].map(([x, w], j) => `<g tabindex="0" role="img" aria-label="${e(labelsForBar[j])}"><title>${e(labelsForBar[j])}</title><rect x="${x}" y="2" width="${w}" height="26" fill="transparent"/><rect x="${x}" y="10" width="${w}" height="10" rx="4" style="fill:${colors[j]}"/>${j ? `<rect x="${x}" y="10" width="${w}" height="10" rx="4" fill="url(#qishui-hatch-${i})" aria-hidden="true"/>` : ''}</g>`).join('')}
          </svg>${readout(labelsForBar.map(e).join(' · '))}</div>`;
      }).join('');
    };
    const verticals = () => flow(active()[period].map(([a, b, c], i) => {
      const rate = coldRate(a, b, c);
      const label = `${groups[i]} · ${n(c)} / ${n(b)} = ${p(rate)}`;
      return `<strong>${e(groups[i])}</strong><small>${e(cold)} ${e(n(b))} · ${e(activations)} ${e(n(c))}</small>
        <svg width="100%" height="16" viewBox="0 0 100 16" preserveAspectRatio="none" tabindex="0" role="img" aria-label="${e(label)}"><title>${e(label)}</title><rect y="5" width="100" height="6" rx="1" fill="currentColor" opacity=".22"/><rect y="5" width="${rate * 1000}" height="6" rx="1" style="fill:${colors[0]}"/></svg>${result(p(rate))}`;
    }));
    const fixed = () => {
      const [first, last] = active().map(totals);
      const start = overall(...first), actual = overall(...last), adjusted = share(...first) * coldRate(...last);
      return { first, last, start, actual, adjusted, mixEffect: adjusted - actual, residual: start - adjusted };
    };
    const bridge = () => {
      const { start, actual, adjusted, mixEffect, residual } = fixed();
      return flow([
        `${e(t('前期实测', 'Earlier observed', '前期の観測値'))}${result(p(start))}`,
        `${e(t('后期 · 固定前期构成', 'Later · fixed earlier mix', '後期・前期の構成に固定'))}${result(p(adjusted))}`,
        `${e(t('后期实测', 'Later observed', '後期の観測値'))}${result(p(actual))}`,
      ]) + readout(e(t(`若后期触达的未安装占比与前期相同，降幅会少 ${pp(mixEffect)}，仍差 ${pp(residual)}。`, `With the earlier non-installed share, the drop would be ${pp(mixEffect)} smaller; ${pp(residual)} would remain.`, `未インストール者の比率を前期と同じにすると、下落幅は ${pp(mixEffect)} 縮まるが、${pp(residual)} は残る。`)));
    };
    const audit = () => {
      const { first, last, start, actual, adjusted } = fixed();
      const f = ([a, b, c]) => `${n(c)} / ${n(a + b)}`;
      return `<div class="case-terms"><dl style="margin:0;min-width:0">
        <dt>${e(t('观察总体率', 'Observed overall rates', '観測された全体率'))}</dt><dd>${e(`${f(first)} = ${p(start)} → ${f(last)} = ${p(actual)}`)}</dd>
        <dt>${e(t('以前期未安装占比重加权后期分层率', 'Reweight the later stratum rate with the earlier non-installed share', '後期の層別率に前期の未インストール比率を適用'))}</dt><dd>${e(`(${n(first[1])} / ${n(first[0] + first[1])}) × (${n(last[2])} / ${n(last[1])}) + (${n(first[0])} / ${n(first[0] + first[1])}) × 0 = `)}${result(p(adjusted))}</dd></dl></div>`;
    };
    const auditTable = () => table(campaigns[sample], [t('时期 · 垂类', 'Period · vertical', '期間・ジャンル'), installed, cold, activations, rateLabel], active().flatMap((verticals, i) => [...verticals, totals(verticals)].map(([a, b, c], j) => [`${periods[i]} · ${groups[j] || t('渠道合计', 'Channel total', 'チャネル合計')}`, n(a), n(b), n(c), p(coldRate(a, b, c))])));

    return {
      lede: t('关联新激活下滑时，我把问题从「视频表现如何」转到「视频触达了谁」，并为汽水音乐识别仍有拉新空间的内容垂类。', 'When promotion-linked new activations fell, I shifted the question from how videos performed to whom they reached, and identified content verticals with room to acquire new Qishui Music users.', '宣伝に紐づく新規アクティベーションが減ったとき、動画の成績ではなく「誰に届いたか」を調べ、汽水音楽で新規獲得の余地がある動画ジャンルを見つけた。'),
      impact: {
        title: t('改变了试投方向', 'Changed what marketing tried next', '次の試験出稿先が変わった'),
        text: t('营销团队采用人群分层建议，减少对趋于饱和垂类的常规投放，并试投仍有潜力的垂类。我未参与最终复盘，无法确认获客提升。', 'Marketing adopted the segmentation, reducing routine spend in more saturated verticals and testing ones with room to reach new users. I did not take part in the final review, so I cannot confirm acquisition lift.', 'マーケティングチームは視聴者を層別した提案を採用し、飽和傾向にあるジャンルの通常出稿を減らし、新規獲得の余地があるジャンルを試した。最終評価には参加しておらず、獲得増は確認していない。'),
      },
      example: { title: t('同一渠道，两段观察期', 'One channel, two observation windows', '同じチャネルを 2 期間で観測'), html: figure('example', t('完全虚构的渠道样例；计数与规则都不来自企业记录。', 'Fully fictional channel example: neither the counts nor the rules come from company records.', '完全に架空のチャネル例。件数や集計ルールは企業記録に基づかない。'), part('scope', scope())) },
      steps: [
        { title: t('谁在渠道分母里？', 'Who is in the channel denominator?', 'チャネルの分母に入るのは誰？'), text: t('只比较一个推广视频渠道。示例中同一人在同一期只算一次，不把播放量、商店访客或注册用户当分母。', 'Keep the promotion-video channel fixed. The example counts each viewer once per period, not video plays, store visitors or registered users.', '宣伝動画のチャネルを固定する。例では同じ視聴者を期間ごとに一度だけ数え、再生数・ストア訪問者・登録者を分母にしない。'),
          html: control('campaign', t('切换虚构样例', 'Choose fictional example', '架空例を選ぶ'), campaigns, sample) + figure('denom', t('渠道 → 观看者去重 → 关联新激活', 'Channel → deduplicated viewers → linked new activations', 'チャネル → 重複を除いた視聴者 → 紐づく新規利用'), flow([t('同一推广视频渠道', 'Same promotion-video channel', '同じ宣伝動画チャネル'), t('每期按人去重', 'Deduplicate viewers within each period', '期間内で視聴者を重複除外'), t('统计渠道关联的新激活', 'Count channel-linked new activations', 'チャネルに紐づく新規利用を集計')].map(e))) },
        { title: t('触达的人变了吗？', 'Did the audience change?', '届いた相手は変わった？'), text: t('同样多的观看者，后期却有更多人早已安装。他们不计入新激活，因此潜在新增人群缩小。', 'The same number of viewers includes more people who already have the app in the later period. They cannot count as new activations, so the pool of possible new users is smaller.', '視聴者数は同じだが、後期はすでにアプリを入れている人が多い。その人たちは新規に数えないため、新規獲得の対象が少なくなる。'),
          html: figure('mix', t('每根条形表示当期全部去重观看者（100%）', 'Each bar represents all unique viewers in that period (100%)', '各バーは期間内の全ユニーク視聴者（100%）'), part('mix', mix())) },
        { title: t('哪个垂类还有拉新空间？', 'Which vertical still has room to acquire users?', '新規獲得の余地があるジャンルは？'), text: t('只在未安装观看者中算激活率，再对照未安装触达人数。后期舞蹈短片两项都更高，可以优先小量试投，但不能承诺增量。', 'Calculate activation rates among non-installed viewers, then compare how many such viewers each vertical reached. Dance clips lead on both in the later window, making them a candidate for a small trial, not a guaranteed lift.', '未インストール視聴者に限った新規率と、その視聴者数を比べる。後期のダンス動画は両方で上回り、試験出稿の候補になるが、増分は約束できない。'),
          html: control('period', t('观察期', 'Observation period', '観測期間'), periods, period) + figure('verticals', t('新激活 ÷ 未安装观看者 · 条形刻度 0–10%', 'New activations ÷ non-installed viewers · bars on a 0–10% scale', '新規利用 ÷ 未インストール視聴者・バーの範囲 0～10%'), part('verticals', verticals())) },
        { title: t('固定构成后，还会下降多少？', 'What remains if we hold the mix fixed?', '視聴者構成を固定しても、どれだけ下がる？'), text: t('保留后期分层激活率，把已安装／未安装占比换回前期，重算总体率。这是教学延伸，不是项目中验证过的反事实。', 'Keep the later activation rates and substitute the earlier installed/non-installed shares. This is a teaching extension, not a counterfactual validated in the project.', '後期の層別率を保ったまま、インストール済み／未インストールの比率を前期に戻す。これは学習用の追加分析であり、実案件で検証した反事実ではない。'),
          html: figure('bridge', t('每个数都是按全部去重观看者计的总体率', 'Each number is an overall rate per unique viewer', '各数値の分母は全ユニーク視聴者'), part('bridge', bridge())) },
      ],
      evidence: [
        { title: t('先看触达，还能拉新吗？', 'Look for room to reach new users', 'まだ新規に届く余地はあるか'), text: t('我比较了推广视频观看者的已安装占比，并按创作者或内容垂类结合未安装触达与关联激活，向营销团队提出调整方向。已安装占比抬升支持受众趋于饱和，但不排除素材、定向或归因等其他原因。', 'I compared the installed share of promotion-video viewers, then used non-installed reach and linked activations by content vertical to recommend where marketing should shift its attention. Rising penetration supports saturation as an explanation without ruling out creative, targeting or attribution changes.', '宣伝動画の視聴者に占めるインストール済み比率を比較し、ジャンル別の未インストール層への到達と紐づく新規利用から、出稿の見直しを提案した。既存ユーザー比率の上昇は飽和を示唆するが、素材・配信先・帰属ルールなど他の要因を排除しない。') },
        { title: t('只对可观测事件下结论', 'Stick to observable events', '観測できるイベントに限って判断する'), text: t('这里测的是推广视频锚点链路关联的新激活，不是应用商店下载完成或注册。分层帮助营销挑试投方向，不能证明策略的增量效果。', 'The outcome is new activation linked to the promotion-video anchor, not completed app-store downloads or registration. Segmentation informed what marketing tried; it did not prove incremental impact.', '測ったのは宣伝動画のリンクに紐づく新規利用で、ストアでのダウンロード完了や登録ではない。層別分析は試験出稿先の判断材料で、増分効果の証明ではない。') },
      ],
      notes: [
        { title: t('同一批人，两个分母', 'Same audience, two denominators', '同じ視聴者、2 種類の分母'), text: t('示例用等长、不重叠的观察期；每期按首次观看的安装状态切分，并归到首次观看的视频垂类，因此分组可相加。只统计从首次观看到本期截止之间关联的新激活，每人至多一次。这不是实际去重或归因规则。渠道总体率用全部去重观看者作分母，分层率用未安装观看者。', 'The example uses equal, non-overlapping windows. A viewer is assigned by install status at first view and to the first video’s vertical, so groups add up. Count at most one linked activation per viewer between their first view and that window’s end. This is not production deduplication or attribution. Use all unique viewers for the overall rate and only non-installed viewers for the stratum rate.', '例では長さが等しく重ならない期間を使う。初回視聴時のインストール状態と最初に見た動画のジャンルで分類するため、グループは合算できる。初回視聴から期末までの紐づく新規利用は 1 人 1 回まで。本番の重複除外・帰属ルールではない。全体率の分母は全視聴者、層別率の分母は未インストール視聴者。'), html: part('table', auditTable()) },
        { title: t('总体率是分层率的加权和', 'Overall rate is a weighted sum of stratum rates', '全体率は層別率の加重和'), text: t('每层用占全部去重观看者的份额作为权重；按新激活定义，已安装层的新激活率为零。固定构成只固定安装状态占比，不同时固定垂类、素材或归因。差额是描述性拆分，不是因果效应。', 'Weight each stratum by its share of all unique viewers. The already-installed group has zero new activations by definition. This standardization only holds install-status shares fixed, not vertical, creative or attribution. The difference is descriptive, not causal.', '各層が全ユニーク視聴者に占める割合で加重する。インストール済み層の新規アクティベーション率は定義上ゼロ。固定するのはインストール状態の比率だけで、ジャンル・素材・帰属は固定しない。差は記述的な内訳であり、因果効果ではない。'), html: part('audit', audit()) },
      ],
      mount({ root, signal, restart, refreshMotion }) {
        const render = parts => Object.entries(parts).forEach(([key, template]) => {
          const target = root.querySelector(`[data-qishui-part="${key}"]`);
          if (target) target.innerHTML = template();
        });
        root.addEventListener('change', event => {
          const control = event.target;
          const next = Number(control.value);
          if (control.matches('[data-qishui-campaign]') && samples[next] && next !== sample) {
            sample = next;
            render({ scope, mix, verticals, bridge, table: auditTable, audit });
            restart(control);
          } else if (control.matches('[data-qishui-period]') && periods[next] && next !== period) {
            period = next;
            render({ verticals });
            refreshMotion();
          }
        }, { signal });
      },
    };
  };
})();
