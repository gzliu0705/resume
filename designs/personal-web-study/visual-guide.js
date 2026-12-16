'use strict';

// Sample content is authored locally. Rendered option values come from these fixed presets.
const pages = {
  home: ['首页', ['双栏项目封面', '单列图文'], '双栏让标题与项目同时被看见。单列先讲一句自己，再放一张宽图。对照时留意作品入口在手机上要不要多滚一次。'],
  projects: ['Projects', ['封面卡片', '紧凑索引'], '作品不多、能靠图像区分时，用封面。条目变多或主要是文字时，用状态、标题和日期排成可扫读的索引。'],
  project: ['项目详情', ['可操作的演示', '两张静态工序图'], '同一个折叠取舍，有两种讲法。想让人自己试一下，用互动。想快速读懂，用并排图。两版都先说明为什么折。'],
  notes: ['Notes', ['日期列表', '一则展开与旧条目'], '短记不必每条都有图。列表方便找旧内容，展开最新一则能让第一次来的人直接读到正文。'],
  note: ['随记详情', ['单栏正文', '正文加图注'], '随记不必像项目详情一样展示成果。照片或速写能补充观察时再放进来。'],
  about: ['About', ['一段自述', '自述加兴趣旁栏'], '先让读者听到你的声音。旁栏只放能点进去的兴趣和内容，不排一面技能墙。'],
  career: ['Career', ['单列简历', '摘要加事实侧栏'], '这页从独立链接进入。角色、证据和联系路径优先。两栏只在侧栏确实有便于扫读的信息时成立。']
};
const variants = { paper:'暖白纸面', night:'深梅工作室', index:'冷灰索引' };
const types = { sans:'系统黑体', serif:'宋体标题' };
const baseLooks = {
  home:['night','paper'], projects:['night','index'], project:['night','paper'],
  notes:['paper','index'], note:['paper','index'], about:['paper','index'], career:['index','paper']
};
const picker = document.getElementById('page-picker');
const advice = document.getElementById('page-advice');
const bench = document.getElementById('bench');
const widthSelect = document.getElementById('view-width');
const paneElements = [...bench.querySelectorAll('.pane')];
let current = 'home';
let settings = [];

function control(label, name, entries, value) {
  const options = entries.map(([key, text]) => `<option value="${key}"${key === value ? ' selected' : ''}>${text}</option>`).join('');
  return `<label>${label}<select data-setting="${name}">${options}</select></label>`;
}
function go(page, copy, klass = '') {
  return `<a data-go="${page}" href="#sample-${page}"${klass ? ` class="${klass}"` : ''}${current === page ? ' aria-current="page"' : ''}>${copy}</a>`;
}
function row(page, title, summary, date, iso) {
  return `<li>${go(page, `<span class="s-list-copy"><strong>${title}</strong><small>${summary}</small></span><time datetime="${iso}">${date}</time>`)}</li>`;
}
function mapArt(mode = 'full') {
  const first = '<g><path d="M20 55l82-23v98L20 153Z" fill="#fff6dc" stroke="currentColor"/><path d="M36 112q16-23 34-16t32 2" class="s-map-route"/><circle cx="36" cy="112" r="4" fill="currentColor"/><text x="31" y="82">起点</text></g>';
  const inner = '<path d="M102 32l77 20 81-28v98l-81 28-77-20z" fill="#fff6dc" stroke="currentColor"/><path d="M179 52v98" stroke="currentColor" opacity=".55"/><path d="M102 98q23-16 42 8t55-5q23-20 44-20" class="s-map-route"/><circle cx="144" cy="106" r="4" fill="currentColor"/><circle cx="243" cy="81" r="4" fill="currentColor"/><text x="127" y="122">长椅</text><text x="221" y="64">终点</text>';
  return `<svg viewBox="${mode === 'closed' ? '-38 0 200 176' : '0 0 280 176'}" aria-hidden="true">${first}${mode === 'closed' ? '' : `<g${mode === 'demo' ? ' data-extra' : ''}>${inner}</g>`}</svg>`;
}
function benchArt() {
  return '<svg viewBox="0 0 280 176" aria-hidden="true"><rect width="280" height="176" fill="#dfe3cc"/><circle cx="208" cy="48" r="19" fill="#faf0c9"/><path d="M0 98q57-13 113 0t167-3v81H0Z" fill="#acbe9c"/><path d="M0 151q80-15 142-3t138-5v33H0Z" fill="#ebdbc1"/><path d="M92 111h91v-16H92zM89 119h98l-7 8H83zM97 128v14m76-14v14M221 114V82m0 19 12-9" fill="none" stroke="#35483d" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></svg>';
}
const synopsis = '把一条短短的路线画在能折进外套口袋的纸上。';
const noteTitle = '雨停后的长椅';
const noteLead = '擦干一小块座位，留下一个能坐的角落。';
const noteStart = '四点多，雨停了。长椅一半积着水，一半落了榕树叶。我拿纸把右边擦了擦，坐下来等红灯。';
const mapLead = '前两次都把起点折进了里面。第三次，我先决定哪一面要露在外头。';

function home(editorial) {
  return `<div class="${editorial ? 's-editorial' : ''}">
    <div class="s-hero"><div class="s-stack"><p class="s-label">林小满 / 在路上做东西</p><h4 class="s-hero-title">边走，边做。</h4><p>我把路上看到的事，写成随记，或做成可以递给别人的一张纸。</p></div>${go('project', `<figure>${mapArt()}<figcaption><span class="s-label">试做中 / 11.24</span><br>口袋散步地图 ↗</figcaption></figure>`, 's-cover')}</div>
    <div class="s-block s-postcard"><div><div class="s-postcard-art">${benchArt()}</div><div class="s-postcard-back" hidden>我画这张长椅，是因为这里不用买杯咖啡，也能坐一会儿。</div></div><div class="s-postcard-copy"><p class="s-label">作品 / 已完成</p><h4>等人的地方</h4><p class="s-dim">三张小画记下三种等待。</p><div class="s-actions"><button type="button" class="s-button" data-flip>翻看明信片背面</button>${go('postcard','看完整项目','s-link')}</div><p class="sr" role="status"></p></div></div>
    <div class="s-block s-stack"><p class="s-label">最近一则随记</p>${go('note', noteTitle, 's-link')}</div></div>`;
}
function projectIndex(compact) {
  const items = [
    {stage:'active', name:'进行中', title:'口袋散步地图', desc:synopsis, art:mapArt(), date:'11.24', page:'project'},
    {stage:'finished', name:'已完成', title:'等人的地方', desc:'把车站屋檐、长椅和书店台阶画成明信片。', art:benchArt(), date:'09.26', page:'postcard'}
  ];
  const content = items.map(item => `<li data-stage="${item.stage}">${go(item.page, `${compact ? '' : item.art}<span class="s-list-copy"><span class="s-chip">${item.name}</span><strong>${item.title}</strong><small>${item.desc}</small></span>${compact ? `<span>${item.date}</span>` : ''}`)}</li>`).join('');
  return `<div class="s-stack"><h4 class="s-hero-title">项目</h4><p class="s-dim">做过的作品和还在手上的实验。</p><div class="s-actions" role="group" aria-label="项目状态"><button class="s-button" type="button" data-filter="all" aria-pressed="true">全部</button><button class="s-button" type="button" data-filter="active" aria-pressed="false">进行中</button><button class="s-button" type="button" data-filter="finished" aria-pressed="false">已完成</button></div><p class="sr" role="status"></p><ul class="${compact ? 's-rows' : 's-grid'}">${content}</ul></div>`;
}
function project(staticSteps) {
  const steps = `<div class="s-steps"><figure>${mapArt('closed')}<figcaption><b>折起。</b>露出起点和第一段。</figcaption></figure><figure>${mapArt()}<figcaption><b>展开。</b>再显示长椅和终点。</figcaption></figure></div>`;
  const interactive = `<div class="s-fold" data-open="false"><h4>折起来，还找得到起点吗？</h4><div class="s-actions" role="group" aria-label="地图状态"><button type="button" class="s-button" data-fold="false" aria-pressed="true">折起来</button><button type="button" class="s-button" data-fold="true" aria-pressed="false">展开地图</button></div>${mapArt('demo')}<p role="status">折起：站在路口，不必摊开纸就能看到起点。</p></div>`;
  return `<div class="s-stack"><p class="s-label">项目 / 试做中 / 11.24</p><h4 class="s-hero-title">口袋散步地图</h4><p>${synopsis}</p><p class="s-dim">${mapLead}</p>${staticSteps ? steps : interactive}<div class="s-block s-copy"><h4>下一次试什么</h4><p>带着纸走到第一个路口。只用一只手，看能不能顺手找到第一段指引。</p></div></div>`;
}
function noteIndex(expanded) {
  const lead = expanded ? `<article class="s-margin s-copy"><p class="s-label">11.18 / 城市观察</p><h4>${noteTitle}</h4><p>${noteStart}</p>${go('note', '继续读', 's-link')}</article>` : '';
  const first = expanded ? '' : row('note', noteTitle, noteLead, '11.18', '2026-11-18');
  const old = '<li><details><summary>10.31 / 手写招牌的两种字</summary><p>五金店门上，两个人分别写下营业时间和取钥匙的地点。</p></details></li><li><details><summary>10.12 / 一张纸的第三次折叠</summary><p>先决定哪一面朝外，再把起点留在那一面。</p></details></li>';
  return `<div class="s-stack"><h4 class="s-hero-title">日常随记</h4><p class="s-dim">路上看到的、顺手拍的，还有没想完的事。</p>${lead}<ul class="s-rows">${first}${old}</ul></div>`;
}
function note(illustrated) {
  return `<div class="s-copy"><p class="s-label">2026.11.18 / 城市观察</p><h4 class="s-hero-title">${noteTitle}</h4><p class="s-dim">${noteLead}</p><p>${noteStart}</p>${illustrated ? `<figure class="s-figure">${benchArt()}<figcaption>示意：那天只擦了长椅右半边。</figcaption></figure>` : ''}<p>起身时，有人没停下来检查木板，径直坐到那一小块干的地方。下次画散步地图，我想把这种能歇脚的地方也标上。</p>${go('project','相关项目：口袋散步地图','s-link')}</div>`;
}
function about(sidebar) {
  const intro = '<div class="s-copy"><p>我叫林小满。下班后，我喜欢走没走过的路。回家先在废纸上画几笔，有时会发现一件值得继续做的事。</p><p>这里放的是那些没想完的试验，也放我想了很久才写下来的几句话。</p></div>';
  const interests = `<aside class="s-stack"><h4>可以从这里读起</h4>${go('note','街角有能坐的地方','s-link')}${go('project','试折一张纸地图','s-link')}</aside>`;
  return `<div class="s-stack"><p class="s-label">关于我 / ABOUT</p><h4 class="s-hero-title">林小满</h4><div class="${sidebar ? 's-about-grid' : 's-stack'}">${intro}${interests}</div></div>`;
}
function career(sidebar) {
  const evidence = `<div class="s-copy"><p>我做过纸质路线设计和公共空间观察，擅长把零散的信息整理成可带走的指南。</p><h4>代表作品</h4>${go('project','口袋散步地图','s-link')}<p class="s-dim">负责路线信息、折页顺序与纸样测试。状态：试做。</p></div>`;
  const facts = '<aside><dl class="s-dl"><div><dt>关注方向</dt><dd>纸质指南、信息设计</dd></div><div><dt>联系与履历</dt><dd>这是虚构样页，不放真实邮箱或简历。</dd></div></dl></aside>';
  return `<div class="s-stack"><p class="s-label">职业资料 / 独立入口</p><h4 class="s-hero-title">林小满</h4><div class="${sidebar ? 's-career-grid' : 's-stack'}">${evidence}${facts}</div></div>`;
}
function postcard() {
  return `<div class="s-copy"><p class="s-label">项目 / 已完成 / 09.26</p><h4 class="s-hero-title">等人的地方</h4><figure class="s-figure">${benchArt()}<figcaption>第一张：街角长椅。</figcaption></figure><p>车站屋檐、街角长椅、书店门口的台阶，都是不用消费也可以待一会儿的地方。</p>${go('projects','回到项目目录','s-link')}</div>`;
}
const renders = { home, projects:projectIndex, project, notes:noteIndex, note, about, career, postcard };
const pageSettings = {};

function settingsFor(page) {
  const key = page === 'postcard' ? 'project' : page;
  return baseLooks[key].map((look, i) => ({look, type:i === 1 && ['home','notes','note','about'].includes(key) ? 'serif' : 'sans', layout:page === 'postcard' ? '0' : String(i)}));
}
function renderPane(i, { controls = false, content = false } = {}) {
  const pane = paneElements[i];
  const specimen = pane.querySelector('.specimen');
  const { look, type, layout } = settings[i];
  if (controls) {
    const layouts = current === 'postcard' ? [['0','成品与图注']] : pages[current][1].map((label, j) => [String(j), label]);
    pane.querySelector('.pane-controls').innerHTML = control('视觉','look',Object.entries(variants),look) + control('字体','type',Object.entries(types),type) + control('布局','layout',layouts,layout);
  }
  specimen.dataset.look = look;
  specimen.dataset.type = type;
  if (!content) return;
  specimen.innerHTML = `<div class="s-top">${go('home','林小满','s-brand')}<nav aria-label="样页主导航">${go('projects','Projects')}${go('notes','Notes')}${go('about','About')}</nav></div>${renders[current](layout === '1')}<div class="s-foot"><span>林小满 · 虚构样例</span>${go('career','Career')}</div>`;
  specimen.querySelector('.s-hero-title').tabIndex = -1;
}
function show(page, focusIndex) {
  if (!Object.hasOwn(renders, page)) return;
  current = page;
  settings = pageSettings[page] ??= settingsFor(page);
  const key = current === 'postcard' ? 'project' : current;
  picker.querySelectorAll('button').forEach(button => button.setAttribute('aria-pressed', String(button.dataset.page === key)));
  advice.textContent = current === 'postcard' ? '这是第二件作品的详情。从封面或索引打开，仍能看到同样的说明。' : pages[key][2];
  paneElements.forEach((_, i) => renderPane(i, {controls:true, content:true}));
  if (focusIndex !== undefined) paneElements[focusIndex].querySelector('.s-hero-title').focus();
}

picker.innerHTML = Object.entries(pages).map(([key, [name]]) => `<button type="button" data-page="${key}" aria-pressed="false">${name}</button>`).join('');
picker.addEventListener('click', event => {
  const button = event.target.closest('[data-page]');
  if (button && button.dataset.page !== current) show(button.dataset.page);
});
document.querySelectorAll('[data-try-look]').forEach(link => link.addEventListener('click', () => {
  settings[1].look = link.dataset.tryLook;
  paneElements[1].querySelector('[data-setting="look"]').value = link.dataset.tryLook;
  renderPane(1);
}));
widthSelect.addEventListener('change', () => { bench.dataset.width = widthSelect.value; });
document.getElementById('reset-view').addEventListener('click', () => {
  widthSelect.value = 'auto';
  bench.dataset.width = 'auto';
  delete pageSettings[current];
  show(current);
});
paneElements.forEach((pane, i) => {
  pane.addEventListener('change', event => {
    const key = event.target.dataset.setting;
    if (!key) return;
    settings[i][key] = event.target.value;
    renderPane(i, {content:key === 'layout'});
  });
  pane.addEventListener('click', event => {
    const anchor = event.target.closest('[data-go]');
    if (anchor) {
      if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      if (current !== anchor.dataset.go) show(anchor.dataset.go, i);
      return;
    }
    const button = event.target.closest('button');
    if (!button) return;
    if (button.hasAttribute('data-flip')) {
      const scene = button.closest('.s-postcard');
      const art = scene.querySelector('.s-postcard-art');
      const back = scene.querySelector('.s-postcard-back');
      back.hidden = !back.hidden;
      art.hidden = !back.hidden;
      button.textContent = back.hidden ? '翻看明信片背面' : '翻回明信片正面';
      scene.querySelector('[role="status"]').textContent = back.hidden ? '正面：街角长椅。' : back.textContent;
    } else if (button.hasAttribute('data-fold')) {
      const demo = button.closest('.s-fold');
      demo.dataset.open = button.dataset.fold;
      demo.querySelectorAll('[data-fold]').forEach(option => option.setAttribute('aria-pressed', String(option === button)));
      demo.querySelector('[role="status"]').textContent = button.dataset.fold === 'true' ? '展开：从起点走到长椅，再走到终点。' : '折起：站在路口，不必摊开纸就能看到起点。';
    } else if (button.hasAttribute('data-filter')) {
      const scope = button.closest('.s-stack');
      scope.querySelectorAll('[data-filter]').forEach(option => option.setAttribute('aria-pressed', String(option === button)));
      let shown = 0;
      scope.querySelectorAll('[data-stage]').forEach(item => {
        item.hidden = button.dataset.filter !== 'all' && button.dataset.filter !== item.dataset.stage;
        if (!item.hidden) shown += 1;
      });
      scope.querySelector('[role="status"]').textContent = `显示 ${shown} 个项目`;
    }
  });
});
function openHash() {
  const page = location.hash.slice('#sample-'.length);
  if (!location.hash.startsWith('#sample-') || !Object.hasOwn(renders, page)) return false;
  show(page);
  document.getElementById('compare').scrollIntoView();
  return true;
}
if (!openHash()) show('home');
window.addEventListener('hashchange', openHash);
