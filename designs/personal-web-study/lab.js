'use strict';

const sets = {
  palette: {label:'主题色', values:{pine:['松针绿','建议。偏冷的松针绿衬托暖纸和红路线，作为首页、项目和导航的底色。','#142d25'], olive:['橄榄绿','更接近旧纸和布面；适合观察记录，但封面也偏黄时需要拉开明度。','#292d19'], spruce:['冷杉绿','更深、更蓝，明信片的橙色跳得更明显；可能把个人站推向工具界面的气质。','#102c30']}},
  radius: {label:'圆角层级', values:{layered:['分层圆角','建议。按钮 12 px，封面 22 px，外框 28 px；圆形只给图标或小徽标。'], soft:['更柔和','按钮 18 px、封面 30 px，像更柔的设备界面；窄卡片会损失一些画面边缘。'], crisp:['轻圆角','按钮 6 px、封面 10 px，像一套图录；地图的纸张感更强，控件没那么柔和。']}},
  hero: {label:'首页首屏', values:{split:['左介绍 / 右近期作品','建议。左边先认人，右边一件近期作品；手机按同样的阅读顺序单列。'], spotlight:['大封面 / 短介绍','仍保留左文右图，但把更多宽度给封面；仅当确实有一张好图时用。']}},
  lower: {label:'首页下方', values:{rail:['横向作品轨','当前样站的建议。下一件露出一点，有上一件和下一件按钮；不把页面的上下滚动变成横向滚动。'], scroll:['纵向滚读','顺着阅读方向遇到下一件，不用额外理解左右切换；但作品一多，首页就会很长。此处嵌套框仅为演示。'], hub:['去哪里 / 导航','适合快速找页面。Projects、Notes、About 直接列在首屏下；但有些人会掠过作品。'], desk:['创意 / 桌上物件','把两件作品做成可打开的物件，探索性更强。每个物件仍有标题与详情链接，不采用拖拽。']}},
  nav: {label:'导航样式', values:{bar:['桌面链接','建议。主导航用文字和位置提示，不做五颗并列胶囊；Career 留在页脚作独立入口。'], menu:['手机折叠菜单','页面变窄时收成一个有文字的菜单按钮；打开后菜单在原处展开，不遮挡内容。']}},
  button: {label:'主按钮样式', values:{solid:['实底主按钮','建议。一屏只让一个主行动突出；次操作描边，跳转链接仍像链接。'], outlined:['描边主按钮','主行动也用描边，减少封面旁的色块。文案和边线必须仍能区分优先级。']}},
  floating: {label:'浮动入口', values:{inline:['行内入口','建议。读完再给下一步，不盖住图注。封面 hover / focus 只加强边界，不藏重要信息。'], corner:['角落入口','在工作区角落保留一个「回顶」，仅在长内容中考虑；视口不足时退回行内。']}},
  cards: {label:'项目目录', values:{cover:['封面卡片','建议。作品少而视觉性强，用同图幅的封面卡片。标题、状态和去哪里始终可见。'], index:['标题索引','条目变多时更快扫读；仍保持标题、状态与摘要。封面图可以进详情看。']}},
  toc: {label:'项目详情目录', values:{none:['无侧栏','短案例直接读，建议先这样做。开头交代场景，演示在前，取舍说明在后。'], side:['带侧目录','等详情真的变长再加。有三个原生跳转，窄屏折为正文前的行内目录。']}},
  notes: {label:'随记入口', values:{calendar:['Calendar / 日期','建议。按发生时间浏览。月历只让有内容的日期可打开，也始终保留日期列表。'], topics:['Topics / 主题','适合沿同一兴趣追读。每条仍标日期；标签用少数稳定的词，不为每篇发明分类。']}},
  about: {label:'关于版式', values:{story:['本人叙述','建议。一段带细节的第一人称开场，再给能继续看的兴趣线索。'], inventory:['兴趣索引','给回访者更快的入口；若没有一段本人的话，就容易读成第二份简历。']}},
  career: {label:'职业版式', values:{resume:['简历顺序','建议。近期经历、职责和证据用一列阅读顺序，先看可核对的工作。'], evidence:['证据先行','适合有足够案例时：先看工作样例，再回到经历。证据太少时会和 Projects 重复。']}}
};
const storageKey = 'personal-web-study.lab.shortlist.v1';
const recommended = Object.fromEntries(Object.entries(sets).map(([key, opts]) => [key, Object.keys(opts.values)[0]]));
let storageOK = true;
let shortlist = {};
try {
  const saved = JSON.parse(localStorage.getItem(storageKey) || '{}');
  if (saved && typeof saved === 'object') {
    for (const key of Object.keys(sets)) {
      if (typeof saved[key] === 'string' && Object.hasOwn(sets[key].values, saved[key])) shortlist[key] = saved[key];
    }
  }
} catch { storageOK = false; }

const get = (id) => document.getElementById(id);
const selected = (key) => shortlist[key] || recommended[key];
const useArt = (name) => `<svg class="cover-art" viewBox="0 0 400 236" aria-hidden="true" focusable="false"><use href="#${name}-art"/></svg>`;
const action = (name, label, extra = '') => `<button class="action" type="button" data-act="${name}" ${extra}>${label}</button>`;
const heading = (label, title, intro = '') => `<header class="sample-heading"><p class="mono sample-label">${label}</p><h4>${title}</h4>${intro ? `<p>${intro}</p>` : ''}</header>`;
const records = {
  map: {title:'口袋散步地图', serial:'01', kind:'纸面地图', state:'进行中', copy:'把一条散步路线折成能带走的纸。'},
  postcard: {title:'雨停之后的明信片', serial:'02', kind:'邮寄小样', state:'已完成', copy:'把等雨停的那几分钟，寄给另一个人。'}
};
const pages = {
  home:['首页','首页把最新作品留在右侧。'], projects:['Projects','封面是入口，详情里可以操作作品。'],
  notes:['Notes','试试从日期或主题找到一篇短记。'], about:['About','一段本人叙述，再往下看兴趣。']
};
const initialState = {navPage:'home', menuOpen:false, desk:'map', deskOpen:false, floated:false, project:'map', mapOpen:false, mapStop:0, postcardBack:false, month:1, topic:'全部', note:'bench', language:'zh'};
const state = {...initialState};

function renderChoices() {
  for (const [key, opts] of Object.entries(sets)) {
    const host = get(`${key}-choices`);
    host.setAttribute('role','group');
    host.setAttribute('aria-label',opts.label);
    host.innerHTML = Object.entries(opts.values).map(([value, [label, , color]]) =>
      `<button type="button" class="pick" data-choice="${key}" data-value="${value}" aria-pressed="false">${color ? `<i aria-hidden="true" style="--chip:${color}"></i>` : ''}${label}</button>`).join('');
    updateChoice(key);
  }
}
function updateChoice(key) {
  const choice = selected(key);
  get(`${key}-choices`).querySelectorAll('button').forEach(button => button.setAttribute('aria-pressed', String(button.dataset.value === choice)));
  get(`${key}-copy`).textContent = sets[key].values[choice][1];
}
function saveShortlist() {
  try { localStorage.setItem(storageKey, JSON.stringify(shortlist)); storageOK = true; }
  catch { storageOK = false; }
}
function renderShortlist(message = '') {
  const count = Object.keys(shortlist).length;
  get('saved-count').textContent = count;
  get('reset-all').disabled = !count;
  get('short-status').textContent = `${message ? `${message} · ` : ''}已选 ${count} / ${Object.keys(sets).length} 项。${storageOK ? '选型只在此浏览器保存。' : '此浏览器未开放本地保存，刷新可能清空。'}`;
  get('short-items').innerHTML = Object.entries(sets).map(([key, {label, values}]) => `<div><dt>${label}</dt><dd><span>${values[selected(key)][0]}</span><small>${Object.hasOwn(shortlist, key) ? '已选' : '建议'}</small></dd></div>`).join('');
}
function showTokens() {
  document.body.dataset.palette = selected('palette');
  document.body.dataset.radius = selected('radius');
  document.body.dataset.button = selected('button');
}

function renderHero() {
  const type = selected('hero');
  get('hero-stage').innerHTML = `<div class="sample-top"><b>林小满</b><div class="sample-nav-links"><a href="./studio.html#projects">Projects</a><a href="./studio.html#notes">Notes</a><a href="./studio.html#about">About</a></div></div>
    <div class="hero-demo ${type === 'spotlight' ? 'spotlight' : ''}"><div class="hero-demo-copy"><p class="mono sample-label">HELLO, I’M XIAOMAN</p><h4>你好，我是<br>林小满。</h4><p>${type === 'split' ? '我做地图、记下散步时看到的东西，也把小问题做成可以拿在手上的作品。' : '做地图、写随记，把散步变成小作品。'}</p><a class="action sample-primary" href="./studio.html#about">关于我 <span aria-hidden="true">↗</span></a></div>
    <a class="work-card" href="./studio.html#project/map">${useArt('map')}<span class="work-meta"><span><small class="mono">RECENT / 进行中</small><b>口袋散步地图</b></span><span class="work-arrow" aria-hidden="true">↗</span></span></a></div>`;
}
function lowerItem(name) {
  const item = records[name];
  return `<article class="lower-work">${useArt(name)}<div><p class="mono sample-label">${item.serial} / ${item.kind}</p><h5>${item.title}</h5><p>${item.copy}</p><a href="#project-detail" data-open-project="${name}">看项目 <span aria-hidden="true">↗</span></a></div></article>`;
}
function renderLower() {
  const host = get('lower-stage');
  switch (selected('lower')) {
    case 'rail':
      host.innerHTML = `${heading('ON THE WORKBENCH','最近做的东西','触屏可左右滑，键盘和鼠标也可以用前后按钮。')}
        <div class="rail-controls sample-controls" role="group" aria-label="横向作品导航">${action('rail-step','← 上一件','data-delta="-1" aria-disabled="true" aria-controls="work-rail"')}${action('rail-step','下一件 →','data-delta="1" aria-disabled="false" aria-controls="work-rail"')}<span class="hint mono" id="rail-status" role="status">01 / 02</span></div>
        <div class="work-rail" id="work-rail" tabindex="0" role="region" aria-label="可横向滚动的近期作品">${Object.keys(records).map(name => `<div class="rail-item">${lowerItem(name)}</div>`).join('')}</div>`;
      get('work-rail').addEventListener('scroll',updateRail,{passive:true});
      break;
    case 'scroll':
      host.innerHTML = `${heading('ON THE WORKBENCH','最近做的东西','样例框内向下滚，或用下面两个按钮跳到指定作品。')}
        <div class="sample-controls" role="group" aria-label="滚动到作品">${action('scroll-work','01 地图','data-name="map"')}${action('scroll-work','02 明信片','data-name="postcard"')}</div>
        <div class="work-scroll" tabindex="0" role="region" aria-label="可滚动的近期作品">${Object.keys(records).map(name => `<div class="work-snap" data-work="${name}">${lowerItem(name)}</div>`).join('')}</div>`;
      break;
    case 'hub':
      host.innerHTML = `${heading('SITE INDEX','往哪里走？','首屏下的短导航直接带你去不同内容。')}
        <nav class="hub-list" aria-label="首页下方导航">${[['projects','作品','看纸面地图和明信片'],['notes','随记','从时间或主题找一篇短记'],['about','关于','见见这个做东西的人']].map(([page,title,copy],i)=>`<a href="./studio.html#${page}"><span class="mono">0${i+1}</span><span><b>${title}</b><small>${copy}</small></span><span aria-hidden="true">↗</span></a>`).join('')}</nav>`;
      break;
    case 'desk': {
      const item = records[state.desk];
      host.innerHTML = `${heading('TWO THINGS ON THE TABLE','桌上这两件','点物件换一件，打开纸面才能看到背后的一句话。')}
        <div class="desk-objects" role="group" aria-label="选择桌上作品">${Object.entries(records).map(([name, record]) => `<button type="button" data-act="desk-item" data-name="${name}" aria-pressed="${state.desk === name}">${useArt(name)}<span>${record.title}</span></button>`).join('')}</div>
        <div class="desk-note"><p id="desk-note"><b>${item.title}</b> · ${state.deskOpen ? (state.desk === 'map' ? '折线避开起点，走路的时候不用把整张纸摊开。' : '雨停后长椅左边先干了。') : item.copy}</p>
        <div class="sample-controls">${action('desk-flip',state.deskOpen ? '合上物件' : '打开物件',`aria-expanded="${state.deskOpen}" aria-controls="desk-note"`)}<a href="#project-detail" data-open-project="${state.desk}">看项目详情 ↗</a></div></div>`;
      break;
    }
  }
}

function updateRail() {
  const rail = get('work-rail');
  if (!rail) return;
  const last = rail.scrollLeft >= (rail.scrollWidth - rail.clientWidth) / 2;
  const host = get('lower-stage');
  host.querySelector('[data-delta="-1"]').setAttribute('aria-disabled',String(!last));
  host.querySelector('[data-delta="1"]').setAttribute('aria-disabled',String(last));
  const label = last ? '02 / 02' : '01 / 02';
  if (get('rail-status').textContent !== label) get('rail-status').textContent = label;
}

function renderNav() {
  const mobile = selected('nav') === 'menu';
  get('nav-stage').innerHTML = `<div class="nav-window ${mobile ? 'nav-mobile' : 'nav-desktop'}"><div class="sample-top"><b>林小满</b>${mobile ? action('toggle-menu',state.menuOpen ? '收起菜单 ×' : '菜单 ☰',`aria-expanded="${state.menuOpen}" aria-controls="nav-demo-links"`) : ''}</div><nav class="sample-nav-links" id="nav-demo-links" aria-label="导航样例" ${mobile && !state.menuOpen ? 'hidden' : ''}>${Object.entries(pages).map(([key,[title]]) => `<a href="./studio.html#${key}" data-nav-page="${key}" ${state.navPage === key ? 'aria-current="page"' : ''}>${title}</a>`).join('')}</nav><div class="nav-result"><p class="mono sample-label">CURRENT PAGE</p><p id="nav-preview-status" role="status"><b>${pages[state.navPage][0]}</b> · ${pages[state.navPage][1]}</p><a href="./studio.html#${state.navPage}" id="nav-live-link">去完整样页 ↗</a></div><div class="sample-footer"><a href="./studio.html#career">Career · 页脚入口 ↗</a></div></div>`;
}
function renderButtons() {
  get('button-stage').innerHTML = `<div class="button-spec"><p class="mono sample-label">MAP ACTIONS / 可操作样例</p><div class="sample-controls">${action('compare','比对路线','id="compare-route" aria-pressed="false"')}
    ${action('focus-example','查看焦点示意','aria-pressed="false"')}<button class="action" type="button" disabled>未有新版</button></div><p class="hint" id="button-result" role="status">主操作有实底；次操作有边界；禁用按钮不会响应。</p></div>`;
}
function renderFloating() {
  const corner = selected('floating') === 'corner';
  get('floating-stage').innerHTML = `<div class="float-spec ${corner ? 'float-corner' : ''}"><div class="float-scroll" tabindex="0" role="region" aria-label="回顶样例，可上下滚动"><p class="mono sample-label" id="float-top" tabindex="-1">SCROLL AREA / 01</p><a class="work-card" href="#project-detail" data-open-project="postcard">${useArt('postcard')}<span class="work-meta"><span><b>雨停之后的明信片</b><small>移入或 Tab 试试</small></span><span class="work-arrow" aria-hidden="true">↗</span></span></a><p>图注：长椅在雨停后的一刻。</p><p>文案和入口始终可见，桌面悬停只是提示。</p>${corner ? '' : action('float-top','回到样例开头 ↑')}</div>${corner ? action('float-top','回到样例开头 ↑') : ''}</div>`;
}
function renderProjects() {
  const cover = selected('cards') === 'cover';
  get('projects-stage').innerHTML = `${heading('PROJECT INDEX / 02','作品目录','点任意作品，在下方打开对应详情。')}<div class="project-list ${cover ? 'cover-list' : 'index-list'}">${Object.entries(records).map(([key, value]) => `<a class="work-card" href="#project-detail" data-open-project="${key}">${cover ? useArt(key) : `<span class="index-num mono">${value.serial}</span>`}<span class="work-meta"><span><small class="mono">${value.kind} / ${value.state}</small><b>${value.title}</b>${cover ? '' : `<small>${value.copy}</small>`}</span><span class="work-arrow" aria-hidden="true">↗</span></span></a>`).join('')}</div>`;
}
const stops = [['起点','起点放在折好后也看得见的位置。',51,83],['转弯','只在容易走错的地方保留一个转向。',179,71],['长椅','终点可以坐下，不必马上走回去。',350,104]];
function renderProjectDetail() {
  const item = records[state.project];
  const isMap = state.project === 'map';
  const side = selected('toc') === 'side';
  const mapView = `<div class="map-demo ${state.mapOpen ? 'map-open' : 'map-folded'}" id="map-sheet"><svg class="cover-art" viewBox="0 0 400 236" aria-hidden="true" focusable="false"><use href="#map-art"/><circle class="map-marker" cx="${stops[state.mapStop][2]}" cy="${stops[state.mapStop][3]}" r="10" ${state.mapOpen ? '' : 'hidden'}/></svg></div><div class="sample-controls">${action('fold-map',state.mapOpen ? '折回口袋大小' : '展开完整路线',`aria-expanded="${state.mapOpen}" aria-controls="map-sheet"`)}</div>${state.mapOpen ? `<div class="sample-controls map-stops" role="group" aria-label="路线站点">${stops.map(([stop],i) => action('map-stop',stop,`data-index="${i}" aria-pressed="${state.mapStop === i}"`)).join('')}</div>` : ''}<p class="hint" id="map-status" role="status">${state.mapOpen ? stops[state.mapStop][1] : '地图已折起：正面先露出起点。'}</p>`;
  const postcardView = `<div class="postcard-demo" id="postcard-face">${state.postcardBack ? '<div class="postcard-back"><span class="mono">TO / 给散步的你</span><p>雨停之后，长椅左边先干了。<br>我在那儿多坐了一分钟。</p><span class="mono">林小满 · NO. 02</span></div>' : useArt('postcard')}</div><div class="sample-controls">${action('flip-postcard',state.postcardBack ? '翻回正面' : '翻看背面','aria-controls="postcard-face"')}</div><p class="hint" aria-live="polite">${state.postcardBack ? '当前：背面 / 手写短句' : '当前：正面 / 雨后长椅'}</p>`;
  get('project-detail').innerHTML = `<div class="detail-layout ${side ? 'with-toc' : ''}">${side ? '<nav class="side-toc" aria-label="项目详情目录"><b>本页</b><a href="#detail-context">背景</a><a href="#detail-play">动手试</a><a href="#detail-reason">取舍</a></nav>' : ''}<div class="detail-content"><div id="detail-context">${heading(`PROJECT DETAIL / ${item.serial}`,item.title,item.copy)}</div><section class="play" id="detail-play" aria-label="项目演示">${isMap ? mapView : postcardView}</section><section class="reason" id="detail-reason"><h5>${isMap ? '为什么把起点留在外面？' : '为什么背面只写一句话？'}</h5><p>${isMap ? '第一版要把纸全摊开才能找起点。新版先露出第一步，到需要时再展开。' : '正面记录位置，背面写现场才知道的细节，不重复画面。'}</p>${isMap ? '<a href="./studio.html#project/map">打开完整地图案例 ↗</a>' : ''}</section></div></div>`;
}

const months = [[2026,11],[2026,12],[2027,1]];
const notes = {
  bench:{month:1, day:12, topic:'散步', zh:['长椅左边先干','雨停后绕了一圈，看见长椅左边先干了。坐下才发现，日光刚好从两棵树之间照到那一块。'], en:['The left side dried first','After the rain I took another lap. The left side of the bench was already dry: sunlight fell on just that spot between two trees.'], ja:null},
  fold:{month:1, day:4, topic:'纸面', zh:['第三次折地图','把起点移到封面那一格以后，终于不用每次都摊开整张纸。'], en:['Folding the map a third time','Moving the starting point to the cover meant I no longer needed to unfold the whole sheet.'], ja:['地図を三度目に折る','出発点を表紙に移したら、地図を全部広げなくてもよくなった。']},
  route:{month:0, day:24, topic:'散步', zh:['不用跟着最短路线','回家时多走了一条小街，那里新开了一扇面向人行道的窗。'], en:['Not taking the shortest route','I walked down an extra side street and noticed a new window opening onto the pavement.'], ja:['最短ルートを外れて','帰りに一本違う道を通ったら、歩道に面した新しい窓を見つけた。']}
};
const langs = {zh:['中文','zh-CN'],en:['English','en'],ja:['日本語','ja']};
const dateOf = (item) => `${months[item.month][0]}-${String(months[item.month][1]).padStart(2,'0')}-${String(item.day).padStart(2,'0')}`;
function renderNotes() {
  const calendar = selected('notes') === 'calendar';
  const entries = Object.entries(notes);
  const filtered = entries.filter(([,item]) => calendar ? item.month === state.month : state.topic === '全部' || item.topic === state.topic);
  let nav;
  if (calendar) {
    const [year, month] = months[state.month];
    const offset = (new Date(year,month-1,1).getDay() + 6) % 7;
    const days = new Date(year,month,0).getDate();
    nav = `<div class="calendar-nav">${action('month','← 上月',`data-delta="-1" ${state.month === 0 ? 'disabled' : ''}`)}<b aria-live="polite">${year} 年 ${month} 月</b>${action('month','下月 →',`data-delta="1" ${state.month === months.length - 1 ? 'disabled' : ''}`)}</div>
      <div class="calendar-grid" aria-label="${year} 年 ${month} 月月历">${[...'一二三四五六日'].map(day => `<span class="weekday">${day}</span>`).join('')}${'<span aria-hidden="true"></span>'.repeat(offset)}${Array.from({length:days},(_,i) => {
        const day = i+1;
        const [key, item] = filtered.find(([, entry]) => entry.day === day) || [];
        return item ? action('read-note',String(day),`data-id="${key}" aria-label="${month}月${day}日：${item.zh[0]}" aria-pressed="${state.note === key}"`) : `<span>${day}</span>`;
      }).join('')}</div>`;
  } else {
    nav = `<div class="sample-controls" role="group" aria-label="主题筛选">${['全部','散步','纸面'].map(topic => action('topic',topic,`data-topic="${topic}" aria-pressed="${state.topic === topic}"`)).join('')}</div>`;
  }
  get('notes-stage').innerHTML = `${heading(calendar ? 'NOTES BY DATE' : 'NOTES BY TOPIC',calendar ? '日期归档' : '主题索引')}${nav}<ul class="note-list">${filtered.map(([key,item]) => `<li><button class="note-item" type="button" data-act="read-note" data-id="${key}" aria-pressed="${state.note === key}"><time datetime="${dateOf(item)}">${dateOf(item).slice(5)}</time><span>${item.zh[0]}</span><small>${item.topic}</small></button></li>`).join('') || '<li class="hint">这个月没有随记。试试上一个月。</li>'}</ul>`;
}
function renderLanguageControls() {
  get('language-choices').innerHTML = Object.entries(langs).map(([key,[label,lang]]) => action('language',label,`lang="${lang}" data-lang="${key}" aria-pressed="${state.language === key}"`)).join('');
}
function renderNote() {
  const item = notes[state.note];
  const missing = !item[state.language];
  const lang = missing ? 'zh' : state.language;
  const [title, body] = item[lang];
  get('language-choices').querySelectorAll('button').forEach(button => button.setAttribute('aria-pressed',String(button.dataset.lang === state.language)));
  get('note-preview').innerHTML = `<div class="note-reading"><p class="mono sample-label">READING VIEW / <time datetime="${dateOf(item)}">${dateOf(item)}</time></p>${missing ? `<div class="translation-missing"><p lang="ja">日本語訳はまだありません。</p><p>日语版还未完成，下面显示中文原文。</p>${action('language','Read in English','lang="en" data-lang="en"')}</div>` : ''}<article lang="${langs[lang][1]}"><h4 id="note-reading-title" tabindex="-1">${title}</h4><p>${body}</p></article>${state.note === 'bench' ? '<a href="./studio.html#note/bench">打开完整随记样页 ↗</a>' : ''}</div>`;
}
function renderAbout() {
  const story = selected('about') === 'story';
  const interests = `<div class="interest-links"><a href="./studio.html#project/map">纸面地图 ↗</a><a href="./studio.html#notes">走路随记 ↗</a></div>`;
  get('about-stage').innerHTML = `${heading('ABOUT / 林小满',story ? '我用走路想事情。' : '平时在做什么？')}${story ? `<p>发现一段好走的路，我会给它画一张图；走累了，会找个地方坐下，记一句话。</p>${interests}` : `${interests}<p>我常带一支笔出门，也会把这些记录做成小作品。</p>`}`;
}
function renderCareer() {
  const resume = selected('career') === 'resume';
  const experience = `<div class="experience"><p class="mono sample-label">2025–26 / 虚构经历</p><h5>街角记录小组 · 编辑协作</h5><p>把散步访谈整理成路线记录，负责文字核对和小样迭代。</p></div>`;
  const evidence = `<details><summary>查看工作样例</summary><p>小样改版：把「从哪里开始」从内页挪到封面。</p><a href="#project-detail" data-open-project="map">读地图样例 ↗</a></details>`;
  get('career-stage').innerHTML = `${heading('CAREER / DEMO ONLY',resume ? '经历与职责' : '做过的工作样例')}${resume ? experience + evidence : evidence + experience}`;
}

const renderBy = {palette:showTokens, radius:showTokens, button:showTokens, hero:renderHero, lower:renderLower, nav:renderNav, floating:renderFloating, cards:renderProjects, toc:renderProjectDetail, notes:renderNotes, about:renderAbout, career:renderCareer};
function renderAll() {
  for (const render of new Set(Object.values(renderBy))) render();
  renderButtons();
  renderLanguageControls();
  renderNote();
}
function refocus(host, selector) {
  get(host).querySelector(selector)?.focus({preventScroll:true});
}

get('reset-all').addEventListener('click', () => {
  shortlist = {};
  Object.assign(state, initialState);
  saveShortlist();
  Object.keys(sets).forEach(updateChoice);
  renderAll();
  renderShortlist('已恢复全部建议');
  get('shortlist-title').setAttribute('tabindex','-1');
  get('shortlist-title').focus({preventScroll:true});
});

get('nav-stage').addEventListener('keydown', (event) => {
  if (event.key !== 'Escape' || selected('nav') !== 'menu' || !state.menuOpen) return;
  state.menuOpen = false;
  renderNav();
  refocus('nav-stage','[data-act="toggle-menu"]');
});

document.addEventListener('click', (event) => {
  const control = event.target.closest('button, a');
  if (!control) return;
  const {choice, value, navPage, openProject, act, name, index, delta, topic, id, lang} = control.dataset;
  const modified = event.metaKey || event.ctrlKey || event.shiftKey || event.altKey;
  if (choice) {
    const previous = selected(choice);
    shortlist[choice] = value;
    saveShortlist();
    updateChoice(choice);
    if (previous !== value) renderBy[choice]();
    renderShortlist(`已记下「${sets[choice].values[value][0]}」`);
    return;
  }
  if (navPage && !modified) {
    event.preventDefault();
    state.navPage = navPage;
    get('nav-demo-links').querySelectorAll('a').forEach(link => {
      if (link === control) link.setAttribute('aria-current','page');
      else link.removeAttribute('aria-current');
    });
    get('nav-preview-status').innerHTML = `<b>${pages[navPage][0]}</b> · ${pages[navPage][1]}`;
    get('nav-live-link').href = control.href;
    return;
  }
  if (openProject && !modified) {
    state.project = openProject;
    renderProjectDetail();
    const detail = get('project-detail');
    detail.setAttribute('tabindex','-1');
    detail.focus({preventScroll:true});
    return;
  }
  switch (act) {
    case 'rail-step': {
      if (control.getAttribute('aria-disabled') === 'true') break;
      const rail = get('work-rail');
      rail.scrollTo({left:Number(delta) > 0 ? rail.scrollWidth - rail.clientWidth : 0, behavior:matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth'});
      break;
    }
    case 'scroll-work': {
      const rail = get('lower-stage').querySelector('.work-scroll');
      const panel = rail.querySelector(`[data-work="${name}"]`);
      rail.scrollTop += panel.getBoundingClientRect().top - rail.getBoundingClientRect().top - rail.clientTop;
      break;
    }
    case 'desk-item':
      state.deskOpen = false; state.desk = name; renderLower(); refocus('lower-stage',`[data-name="${name}"]`); break;
    case 'desk-flip':
      state.deskOpen = !state.deskOpen; renderLower(); refocus('lower-stage','[data-act="desk-flip"]'); break;
    case 'toggle-menu':
      state.menuOpen = !state.menuOpen; renderNav(); refocus('nav-stage','[data-act="toggle-menu"]'); break;
    case 'compare': {
      const active = control.getAttribute('aria-pressed') === 'true';
      control.setAttribute('aria-pressed',String(!active));
      get('button-result').textContent = active ? '已退出比对。' : '正在比对：新版把起点移到了封面。';
      break;
    }
    case 'focus-example': {
      const active = get('compare-route').classList.toggle('sim-focus');
      control.setAttribute('aria-pressed',String(active));
      break;
    }
    case 'float-top':
      get('floating-stage').querySelector('.float-scroll').scrollTop = 0;
      get('float-top').focus({preventScroll:true}); break;
    case 'fold-map':
      state.mapOpen = !state.mapOpen; renderProjectDetail(); refocus('project-detail','[data-act="fold-map"]'); break;
    case 'map-stop':
      state.mapStop = Number(index);
      get('project-detail').querySelectorAll('[data-act="map-stop"]').forEach(button => button.setAttribute('aria-pressed',String(button === control)));
      const [,description,x,y] = stops[state.mapStop];
      const marker = get('map-sheet').querySelector('.map-marker');
      marker.setAttribute('cx',x);
      marker.setAttribute('cy',y);
      get('map-status').textContent = description;
      break;
    case 'flip-postcard':
      state.postcardBack = !state.postcardBack; renderProjectDetail(); refocus('project-detail','[data-act="flip-postcard"]'); break;
    case 'month':
      state.month += Number(delta); renderNotes();
      (get('notes-stage').querySelector(`[data-delta="${delta}"]:not(:disabled)`) || get('notes-stage').querySelector('[data-delta]:not(:disabled)'))?.focus({preventScroll:true});
      break;
    case 'topic':
      state.topic = topic; renderNotes(); refocus('notes-stage',`[data-topic="${topic}"]`); break;
    case 'read-note':
      state.note = id;
      get('notes-stage').querySelectorAll('[data-act="read-note"]').forEach(button => button.setAttribute('aria-pressed',String(button.dataset.id === id)));
      renderNote();
      get('note-reading-title').focus();
      break;
    case 'language':
      state.language = lang; renderNote();
      if (!control.isConnected) refocus('language-choices',`[data-lang="${lang}"]`);
      break;
  }
});

renderChoices();
renderAll();
renderShortlist();
