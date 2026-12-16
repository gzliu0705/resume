"use strict";
const main=document.getElementById("main"), head=document.getElementById("site-head"), foot=document.getElementById("foot"), corner=document.getElementById("corner-top");
const langs=["简体中文","English","日本語"], languageShort=["中文","EN","日本語"];
const svgIcon=(paths)=>`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${paths}</svg>`;
const brand=svgIcon('<path d="M5 19c0-8 4-13 13-14 0 8-4 13-11 13M4 21l9-10"/><path d="M5 15C3 11 4 8 5 6c3 2 4 4 4 6"/>');
const globe=svgIcon('<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c5 5 5 13 0 18-5-5-5-13 0-18Z"/>');
const profiles=[
  ["GitHub",'<path fill="currentColor" stroke="none" d="M12 2.4a9.6 9.6 0 0 0-3 18.7c.5.1.7-.2.7-.5v-1.8c-2.8.6-3.4-1.2-3.4-1.2-.5-1.1-1.2-1.4-1.2-1.4-.9-.7.1-.7.1-.7 1 .1 1.5 1 1.5 1 .9 1.5 2.3 1 2.9.8.1-.7.4-1 .6-1.2-2.3-.3-4.7-1.2-4.7-4.8 0-1.1.4-1.9 1-2.6-.1-.3-.4-1.3.1-2.6 0 0 .8-.3 2.6 1a9.2 9.2 0 0 1 4.8 0c1.8-1.3 2.6-1 2.6-1 .5 1.3.2 2.3.1 2.6.7.7 1 1.5 1 2.6 0 3.6-2.4 4.5-4.7 4.8.4.3.7.9.7 1.8v2.7c0 .3.2.6.7.5a9.6 9.6 0 0 0-3-18.7Z"/>'],
  ["LinkedIn",'<rect x="3" y="3" width="18" height="18" rx="3"/><path d="M7.5 10.4v6.4m4-6.4v6.4m0-3.7c0-3.6 5-3.9 5-.1v3.8"/><circle cx="7.5" cy="7.5" r=".7" fill="currentColor" stroke="none"/>'],
  ["Instagram",'<rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="3.7"/><circle cx="17.4" cy="6.8" r=".9" fill="currentColor" stroke="none"/>']
];
const orderedNotes=[...notes].sort((a,b)=>b.date.localeCompare(a.date));
const noteMonths=[...new Set(orderedNotes.map(n=>n.date.slice(0,7)))];
const indexDate=noteMonths[0], monthStyle={year:"numeric",month:"long"};
const otherWorks=projects.slice(1);
let state, foldOpen=false, lastHash="", pendingFocus, lastNotes={}, lastFilter="all", workIndex=0, workRail, notesReader, activeTransition;
const reduced=matchMedia("(prefers-reduced-motion:reduce)");
const smooth=()=>reduced.matches?"instant":"smooth";
const pick=values=>values[state.locale] || values[0];
const t=key=>pick(copy[key]);
const arrow=(direction="↗")=>`<span class="arrow" aria-hidden="true">${direction}</span>`;
const niceDate=(s, opt={dateStyle:"medium"})=>new Intl.DateTimeFormat(locales[state.locale],{timeZone:"UTC",...opt}).format(new Date(`${s.length===7?s+"-01":s}T12:00:00Z`));
function route(){
  const [rawPath,query=""]=(location.hash.slice(1)||"home").split("?");
  const simple=["home","projects","notes","about","career"].includes(rawPath);
  const detail=[...projects.map(p=>"project/"+p.id),...notes.map(n=>"note/"+n.id)].includes(rawPath);
  const path=simple||detail?rawPath:"not-found";
  const [page,id]=path.split("/"); const q=new URLSearchParams(query);
  const l=locales.indexOf(q.get("lang")); const mode=q.get("view")==="topics"?"topics":"notebook";
  const requestedDay=notes.some(n=>n.date===q.get("day"))?q.get("day"):"";
  const requestedMonth=/^[0-9]{4}-(0[1-9]|1[0-2])$/.test(q.get("month"))?q.get("month"):"";
  const month=requestedMonth||requestedDay.slice(0,7)||indexDate;
  const day=requestedDay.startsWith(month)?requestedDay:"";
  const topic=Object.hasOwn(topics,q.get("topic"))?q.get("topic"):"all";
  const filter=["all","active","finished","sketch"].includes(q.get("filter"))?q.get("filter"):"all";
  return {path,page,id,locale:Math.max(0,l),mode,month,requestedMonth,day,topic,filter};
}
function url(path, opts={}, l=state.locale){
  const q=new URLSearchParams(); if(l)q.set("lang",locales[l]);
  Object.entries(opts).forEach(([k,v])=>{if(v)q.set(k,v);});
  return `#${path}${q.size?"?"+q:""}`;
}
function noteParams({mode,month,day,topic}=state){return {view:mode==="topics"?"topics":"",month:month!==indexDate?month:"",day,topic:topic==="all"?"":topic};}
function params(){return state.page==="notes"?noteParams():state.page==="projects"&&state.filter!=="all"?{filter:state.filter}:{};}
function navMarkup(){
  const current=state.page==="project"?"projects":state.page==="note"?"notes":state.page;
  const nav=["projects","notes","about"].map(k=>`<a class="nav-link" href="${url(k)}"${k===current?' aria-current="page"':""}>${t(k)}</a>`).join("");
  head.innerHTML=`<a class="brand" href="${url("home")}">${brand}${t("name")}</a><nav class="desktop-nav" aria-label="${t("menu")}">${nav}</nav><div class="site-tools"><details class="pop mobile-nav"><summary class="toggle">${t("menu")}</summary><nav class="pop-panel" aria-label="${t("menu")}">${nav}</nav></details><details class="pop" id="language"><summary class="toggle" aria-label="${t("language")} · ${langs[state.locale]}">${globe}<span>${languageShort[state.locale]}</span></summary><div class="pop-panel">${langs.map((s,i)=>`<a class="language-link" lang="${locales[i]}" hreflang="${locales[i]}" href="${url(state.path,params(),i)}"${i===state.locale?' aria-current="true"':""}>${s}</a>`).join("")}</div></details></div>`;
  foot.innerHTML=`<span>${t("fiction")}</span><div><a href="lab.html#choices">${t("lab")}</a><a href="${url("career")}">${t("career")}</a><button type="button" class="foot-top" data-top>${t("backTop")}${arrow("↑")}</button></div>`;
  corner.setAttribute("aria-label",t("backTop"));
  document.getElementById("skip").textContent=t("skip");
}
function mapArt({demo=false}={}){
  const front=`<g data-front><path d="M38 62l80-24v98l-80 24Z" fill="#fcf5d8" stroke="currentColor"/><path d="M56 120q18-24 36-15t26 0"/><circle cx="56" cy="120" r="4" fill="currentColor"/><text x="52" y="90">${t("start")}</text></g>`;
  const inside=`<g data-panel><path d="M118 38l73 18 84-24v98l-84 24-73-18Z" fill="#fcf5d8" stroke="currentColor"/><path d="M191 56v98" opacity=".45"/><path d="M118 105q24-9 44 9t42-6q24-25 51-20"/><circle cx="160" cy="113" r="4" fill="currentColor"/><circle cx="255" cy="88" r="4" fill="currentColor"/><text x="141" y="133">${t("bench")}</text><text x="217" y="73">${t("end")}</text></g>`;
  const extras=demo?"":'<g fill="none" stroke="#395b41" opacity=".46"><circle cx="272" cy="151" r="15"/><path d="M272 141v20m-10-10h20M38 37h18m-9-9v18M84 154h13m-6-6v12"/></g>';
  return `<svg viewBox="0 0 310 193" fill="none" stroke="currentColor" stroke-width="1.35" aria-hidden="true" style="--label:currentColor">${extras}<g class="map-lines">${front}${inside}</g></svg>`;
}
function art(p){
 const pictures={
  postcard:'<rect x="68" y="30" width="175" height="127" rx="7" fill="#f8eed1" transform="rotate(-7 155 96)"/><rect x="77" y="38" width="158" height="110" rx="5" fill="#cdd7ac"/><circle cx="199" cy="67" r="15" fill="#fef1c2"/><path d="M77 108q44-15 79 1t79-6v45H77Z" fill="#879d77"/><path d="M130 116h50v-13h-50zm-4 7h58m-53 0v13m47-13v13" fill="none" stroke="#344b3a" stroke-width="2"/>',
  signs:'<path d="M50 155V39h210v116Z" fill="#334b3e"/><path d="M65 144V54h180v90Z" fill="#a9bab0"/><rect x="81" y="67" width="66" height="63" rx="3" fill="#f4e8c6"/><rect x="161" y="69" width="66" height="58" rx="3" fill="#e4dcbf"/><path d="M93 83h42m-40 9h35m-36 10h41m-38 9h29m47-25q11-12 21 0t18 0m-39 14q10-10 21 0t18 0m-39 12q10-8 20 0t19 0" stroke="#4c6650" stroke-width="2" fill="none"/>',
  light:'<rect x="61" y="28" width="188" height="137" rx="7" fill="#eee3c8"/><path d="M80 28v137m137-137v137M61 78h188" stroke="#816451" stroke-width="5"/><path d="m82 31 40 30 98 103h-58L85 81Z" fill="#db9d58" opacity=".7"/><path d="M217 80l31 32v38l-31-28Z" fill="#9f7c62"/>'
 };
 return `<div class="art" data-art="${p.id}">${p.id==="map"?mapArt():`<svg viewBox="0 0 310 193" aria-hidden="true">${pictures[p.id]}</svg>`}</div>`;
}
function date(s){return `<time datetime="${s}">${niceDate(s)}</time>`;}
function card(p,feature=false){return `<a href="${url("project/"+p.id)}" class="cover-link${feature?" feature":""}" data-project-card="${p.id}">${art(p)}<div class="card-copy"><div>${feature?`<span class="micro">${t("recent")} / ${t(p.stage)}</span>`:`<span class="stage" data-stage="${p.stage}">${t(p.stage)}</span>`}<strong>${pick(p.title)}</strong><span class="desc">${pick(p.desc)}</span></div><span class="round-icon" aria-hidden="true">${arrow()}</span></div></a>`;}
function noteRows(items){return `<ul class="note-list">${items.map(n=>`<li><a class="note-row" href="${url("note/"+n.id)}"><span><b${n.text[state.locale]?"":' lang="zh-Hans"'}>${n.text[state.locale]?pick(n.title):n.title[0]}</b><small>${pick(topics[n.topic])}</small></span>${date(n.date)}</a></li>`).join("")}</ul>`;}
function quiet(path,label){return `<a class="quiet" href="${url(path)}">${label}${arrow("→")}</a>`;}
function title(name,desc="",meta=""){return `<header class="page-head">${meta?`<p class="micro">${meta}</p>`:""}<h1>${name}</h1>${desc?`<p>${desc}</p>`:""}</header>`;}
function socialRow(){return `<div class="profiles" role="group" aria-label="${t("socials")}">${profiles.map(([name, icon])=>`<button type="button" class="round-icon profile-icon" aria-label="${name}" title="${name}" data-profile="${name}" aria-controls="profile-status">${svgIcon(icon)}</button>`).join("")}</div><p id="profile-status" role="status"></p>`;}
function home(){return `<section class="hero"><div class="hero-copy"><p class="micro">${t("hello")}</p><h1>${t("title")}</h1><p class="intro">${t("intro")}</p><a class="button is-primary hero-about" href="${url("about")}">${t("about")}${arrow("→")}</a>${socialRow()}</div>${card(projects[0],true)}</section>
<section class="section things" id="more-works" aria-labelledby="more">
<div class="section-head"><div><p class="micro">${t("desk")}</p><h2 id="more">${t("more")}</h2></div>${quiet("projects",t("allProjects"))}</div>
<ul class="work-rail" id="work-rail" tabindex="0" aria-labelledby="more">${otherWorks.map(p=>`<li>${card(p)}</li>`).join("")}</ul>
<div class="work-controls"><button class="work-arrow" type="button" data-work-step="-1" aria-label="${t("prev")}" aria-controls="work-rail" aria-disabled="${workIndex===0}">${workArrow(-1)}</button><p class="work-index" id="work-index" role="status" aria-atomic="true">${workPosition()}</p><button class="work-arrow" type="button" data-work-step="1" aria-label="${t("next")}" aria-controls="work-rail" aria-disabled="${workIndex===otherWorks.length-1}">${workArrow(1)}</button></div></section>
<section class="section" aria-labelledby="latest"><div class="section-head"><h2 id="latest">${t("latest")}</h2>${quiet("notes",t("allNotes"))}</div>${noteRows(notes.slice(0,2))}</section>`;}
function projectsPage(){const shown=projects.filter(p=>state.filter==="all"||p.stage===state.filter);return `<div class="page">${title(t("projects"),t("projectLead"))}<div class="bar" role="group" aria-label="${t("projects")}">${["all","active","finished","sketch"].map(k=>`<button type="button" class="segment" data-filter="${k}" aria-pressed="${k===state.filter}">${t(k)}</button>`).join("")}</div><p class="micro" role="status">${shown.length} ${t("projectCount")}</p><ul class="project-grid">${shown.map(p=>`<li>${card(p)}</li>`).join("")}</ul></div>`;}
function workArrow(dir){return svgIcon(dir<0?'<path d="M20 12H4m7-7-7 7 7 7"/>':'<path d="M4 12h16m-7-7 7 7-7 7"/>');}
function workPosition(){return `<span class="sr">${pick(otherWorks[workIndex].title)} · </span>${String(workIndex+1).padStart(2,"0")} <span aria-hidden="true">/</span><span class="sr"> ${t("ofTotal")} </span> ${String(otherWorks.length).padStart(2,"0")}`;}
function mountWorkRail(rail){
 const tiles=[...rail.children], previous=main.querySelector('[data-work-step="-1"]'), next=main.querySelector('[data-work-step="1"]'), position=document.getElementById("work-index");
 let target=null;
 const limit=()=>rail.scrollWidth-rail.clientWidth;
 const leftOf=i=>Math.min(limit(),tiles[i].offsetLeft-tiles[0].offsetLeft);
 const closest=()=>rail.scrollLeft>=limit()-1?tiles.length-1:tiles.reduce((best,_,i)=>Math.abs(rail.scrollLeft-leftOf(i))<Math.abs(rail.scrollLeft-leftOf(best))?i:best,0);
 function sync(){
   const index=closest();
   if(workIndex!==index){workIndex=index;position.innerHTML=workPosition();}
   previous.setAttribute("aria-disabled",String(rail.scrollLeft<=1));
   next.setAttribute("aria-disabled",String(rail.scrollLeft>=limit()-1));
 }
 function go(i){
   const index=Math.min(tiles.length-1,Math.max(0,i));
   if(Math.abs(rail.scrollLeft-leftOf(index))<=1){target=null;sync();return;}
   target=index;
   rail.scrollTo({left:leftOf(index),behavior:smooth()});
   if(reduced.matches){target=null;sync();}
 }
 rail.scrollTo({left:leftOf(workIndex),behavior:"instant"});
 sync();
 rail.addEventListener("scroll",sync,{passive:true});
 rail.addEventListener("scrollend",()=>{target=null;sync();});
 rail.addEventListener("pointerdown",()=>{target=null;},{passive:true});
 rail.addEventListener("keydown",event=>{
   if(event.target!==rail||event.altKey||event.ctrlKey||event.metaKey)return;
   const keys={ArrowLeft:()=>step(-1),ArrowRight:()=>step(1),Home:()=>go(0),End:()=>go(tiles.length-1)};
   if(Object.hasOwn(keys,event.key)){event.preventDefault();keys[event.key]();}
 });
 function step(dir){
   const start=target??closest(), origin=leftOf(start);
   for(let i=start+dir;i>=0&&i<tiles.length;i+=dir){if(Math.abs(leftOf(i)-origin)>1){go(i);return;}}
   go(dir<0?0:tiles.length-1);
 }
 return {step,sync};
}
function notePreview(n,showTopic=false,dayTarget=false){
 const translated=Boolean(n.text[state.locale]), lang=translated?locales[state.locale]:locales[0];
 return `<article class="note-preview"${dayTarget?' tabindex="-1" data-reading-day':""}><div class="note-meta">${date(n.date)}${showTopic?`<span>${pick(topics[n.topic])}</span>`:""}</div><h3><a href="${url("note/"+n.id)}" lang="${lang}">${translated?pick(n.title):n.title[0]}${arrow("↗")}</a></h3><p lang="${lang}">${pick(n.text)}</p></article>`;
}
function monthChapters(){
 const {month}=state;
 return [...new Set([...noteMonths,month])].sort().reverse().map(key=>({key,label:niceDate(key,monthStyle),entries:orderedNotes.filter(n=>n.date.startsWith(key))}));
}
function topicChapters(){
 return Object.keys(topics).map(key=>({key,label:pick(topics[key]),intro:pick(topicIntros[key]),entries:orderedNotes.filter(n=>n.topic===key)})).filter(chapter=>chapter.entries.length);
}
function notesPage(){
 const {mode,month,topic,day}=state, byMonth=mode==="notebook";
 const chapters=byMonth?monthChapters():topicChapters();
 const current=(byMonth?chapters.find(c=>c.key===month):chapters.find(c=>c.key===topic))||chapters[0];
 const bookmark=chapter=>url("notes",byMonth?{month:chapter.key}:noteParams({...state,topic:chapter.key}));
 return `<div class="page notes-page">${title(t("notes"),t("noteLead"))}<div class="seg-wrap notes-mode" role="group" aria-label="${t("notes")}">${["notebook","topics"].map(k=>`<button type="button" class="segment" data-mode="${k}" aria-pressed="${mode===k}">${t(k)}</button>`).join("")}</div>
 <div class="notes-reader" data-reading-mode="${mode}">
 <div class="reading-bar"><div class="reading-current"><span class="micro">${t(byMonth?"currentMonth":"currentTopic")}</span><strong data-reading-current>${current.label}</strong></div>
 <nav class="reading-index" aria-label="${t(byMonth?"monthsWithNotes":"topics")}">${chapters.filter(c=>c.entries.length).map(c=>`<a class="reading-bookmark" href="${bookmark(c)}" data-reading-link="${c.key}"${c===current?' aria-current="location"':''}>${c.label}</a>`).join("")}</nav></div>
 <div class="reading-chapters">${chapters.map((chapter,i)=>`<section class="reading-chapter" data-reading-key="${chapter.key}" aria-labelledby="chapter-${chapter.key}"><header class="chapter-heading"><span class="micro">${String(i+1).padStart(2,"0")} <span aria-hidden="true">/</span> ${chapter.entries.length} ${t("count")}</span><h2 id="chapter-${chapter.key}" tabindex="-1">${chapter.label}</h2>${chapter.intro?`<p>${chapter.intro}</p>`:""}</header><div class="chapter-entries">${chapter.entries.length?chapter.entries.map((n,i)=>notePreview(n,byMonth,Boolean(byMonth&&day===n.date&&(i===0||chapter.entries[i-1].date!==day)))).join(""):`<p>${t("empty")}</p><a class="reading-bookmark" data-reading-link="${indexDate}" href="${url("notes",{month:indexDate})}">${t("latestMonth")}${arrow("↑")}</a>`}</div></section>`).join("")}</div></div></div>`;
}
function mountNotesReader(reader){
 const bar=reader.querySelector(".reading-bar"), label=reader.querySelector("[data-reading-current]"), bookmarks=[...reader.querySelectorAll(".reading-index [data-reading-link]")], chapters=[...reader.querySelectorAll("[data-reading-key]")];
 const byMonth=state.mode==="notebook";
 let current=byMonth?state.month:(state.topic==="all"?chapters[0]?.dataset.readingKey:state.topic), frame=0;
 const measure=()=>reader.style.setProperty("--reading-bar-height",`${bar.offsetHeight}px`);
 function update(chapter){
   const key=chapter.dataset.readingKey;
   if(key===current)return;
   current=key;
   label.textContent=chapter.querySelector("h2").textContent;
   bookmarks.forEach(link=>{if(link.dataset.readingLink===key)link.setAttribute("aria-current","location");else link.removeAttribute("aria-current");});
   if(byMonth){state.month=key;state.day="";}
   else state.topic=key;
   rememberReading();
 }
 function sync(){
   frame=0;
   // Read the last chapter whose heading has passed the bottom of the sticky index.
   if(location.hash!==lastHash)return;
   const line=bar.getBoundingClientRect().bottom+18;
   let active=chapters[0];
   for(const chapter of chapters){if(chapter.getBoundingClientRect().top>line)break;active=chapter;}
   if(active)update(active);
 }
 function queue(){if(!frame)frame=requestAnimationFrame(sync);}
 function go(key,{behavior="instant",focus=false,day=""}={}){
   const chapter=chapters.find(chapter=>chapter.dataset.readingKey===key);
   if(!chapter)return;
   const article=day&&chapter.querySelector("[data-reading-day]");
   if(focus)(article||chapter.querySelector("h2")).focus({preventScroll:true});
   (article||chapter).scrollIntoView({block:"start",behavior});
 }
 const observer=new ResizeObserver(()=>{measure();queue();});
 measure();observer.observe(bar);
 addEventListener("scroll",queue,{passive:true});
 return {go,stop(){removeEventListener("scroll",queue);observer.disconnect();cancelAnimationFrame(frame);}};
}
function rememberReading(){
 lastNotes=noteParams();
 const target=url("notes",lastNotes);
 if(target!==location.hash){history.replaceState(history.state,"",target);lastHash=target;}
 refreshLanguageLinks();
}
function projectPage(p){
 const map=p.id==="map", sections=["context","demo","process"];
 const toc=`<details class="toc" ${matchMedia("(min-width:721px)").matches?"open":""}><summary>${t("toc")}</summary><ol>${sections.map(key=>`<li><button type="button" data-jump="${key}">${t(key)}</button></li>`).join("")}</ol></details>`;
 const demo=`<section class="content-block" aria-labelledby="demo"><h2 id="demo" tabindex="-1">${t("demo")}</h2><div class="demo"><h3>${t("folding")}</h3><p>${t("task")}</p><div class="actions" role="group" aria-label="${t("folding")}">${["fold","unfold"].map((k,i)=>`<button type="button" class="button" aria-pressed="${Boolean(i)===foldOpen}" data-fold="${Boolean(i)}">${t(k)}</button>`).join("")}</div><div class="demo-art" data-open="${foldOpen}">${mapArt({demo:true})}</div><p id="fold-status" role="status">${t(foldOpen?"open":"folded")}</p></div></section>`;
 return `<article class="page">${backLink("projects","backProjects")}${title(pick(p.title),pick(p.desc),`${t(p.stage)} / ${date(p.date)}`)}<div class="${map?"detail-layout":""}">${map?toc:""}<div class="detail-main" data-project-hero="${p.id}">${art(p)}<section class="content-block" aria-labelledby="context"><h2 id="context" tabindex="-1">${t("context")}</h2><p class="prose">${pick(p.story)}</p></section>${map?`${demo}<section class="content-block" aria-labelledby="process"><h2 id="process" tabindex="-1">${t("process")}</h2><p class="prose">${pick(p.after)}</p></section>`:""}</div></div></article>`;
}
function urlBack(page){const hash=url(page,page==="notes"?lastNotes:lastFilter==="all"?{}:{filter:lastFilter});return hash.slice(1);}
function backLink(page,key){return `<a class="quiet" href="#${urlBack(page)}">${arrow("←")}${t(key)}</a>`;}
function notePage(n){const translated=Boolean(n.text[state.locale]); return `<article class="page">${backLink("notes","backNotes")}${title(translated?pick(n.title):`<span lang="zh-Hans">${n.title[0]}</span>`,"",`${date(n.date)} / ${pick(topics[n.topic])}`)}<div class="prose">${translated?"":`<div class="plain-notice"><p>${t("missing")}</p><a href="${url(state.path,{},0)}" hreflang="zh-Hans">${t("original")}</a></div>`}<p lang="${translated?locales[state.locale]:"zh-Hans"}">${pick(n.text)}</p>${n.related?quiet("project/"+n.related,`${t("related")} · ${pick(projects.find(p=>p.id===n.related).title)}`):""}</div></article>`;}
function about(){return `<div class="page">${title(t("about"),"",t("name"))}<div class="about-layout"><div class="prose"><p>${t("about1")}</p><p>${t("about2")}</p></div><aside><h2>${t("aboutPaths")}</h2>${quiet("note/bench",pick(notes[1].title))}${quiet("project/map",pick(projects[0].title))}</aside></div></div>`;}
function career(){return `<div class="page">${title(t("name"),t("careerLead"),t("career"))}<section class="career-card"><h2>${t("evidence")}</h2><p>${t("careerWork")}</p>${quiet("project/map",pick(projects[0].title))}</section><section class="career-card"><h2>${t("contact")}</h2><p>${t("demoOnly")}</p></section></div>`;}
function syncTop(){
 const hide=window.innerWidth<760||window.scrollY<400;
 if(hide&&document.activeElement===corner)main.focus({preventScroll:true});
 corner.hidden=hide;
}
function goTop(){main.focus({preventScroll:true});window.scrollTo({top:0,behavior:smooth()});}
function navigate(){
 if(location.hash===lastHash)return;
 const next=route(), different=next.path!==state.path;
 activeTransition?.skipTransition();
 if(!different||reduced.matches||typeof document.startViewTransition!=="function"){render(true);return;}
 const id=next.page==="project"?next.id:state.page==="project"?state.id:null;
 const artFor=()=>id&&main.querySelector(`[data-project-hero="${id}"]>.art, [data-project-card="${id}"]>.art`);
 const old=artFor();
 if(old)old.style.viewTransitionName="project-cover";
 activeTransition=document.startViewTransition(()=>{
   if(location.hash!==lastHash)render(true);
   const art=artFor();
   if(art)art.style.viewTransitionName="project-cover";
 });
 const transition=activeTransition;
 transition.finished.finally(()=>{
   if(activeTransition===transition){activeTransition=null;main.querySelectorAll('[style*="view-transition-name"]').forEach(art=>art.style.removeProperty("view-transition-name"));}
 }).catch(()=>{});
}
function refreshLanguageLinks(){head.querySelectorAll(".language-link").forEach((a,i)=>{a.href=url(state.path,params(),i);});}
function render(move=false){
 notesReader?.stop();notesReader=null;
 workRail=null;
 const next=route(), changed=!state||next.path!==state.path, localeChanged=state&&next.locale!==state.locale;
 if(changed)foldOpen=false;
 state=next; lastHash=location.hash; if(state.page==="notes")lastNotes=noteParams(); if(state.page==="projects")lastFilter=state.filter;
 document.documentElement.lang=locales[state.locale];document.documentElement.dataset.surface=state.page==="career"?"paper":"pine";
 if(changed||localeChanged)navMarkup();
 else refreshLanguageLinks();
 const p=projects.find(p=>p.id===state.id), n=notes.find(n=>n.id===state.id);
 const pages={home,projects:projectsPage,notes:notesPage,project:p?()=>projectPage(p):null,note:n?()=>notePage(n):null,about,career};
 main.innerHTML=Object.hasOwn(pages,state.page)&&pages[state.page]?pages[state.page]():`<div class="page">${title(t("unknown"))}${quiet("home",t("home"))}</div>`;
 document.title=`${main.querySelector("h1").innerText.replace(/\s+/g," ")} · ${t("name")}`;
 const works=main.querySelector(".work-rail"), reader=main.querySelector(".notes-reader");
 if(works)workRail=mountWorkRail(works);
 if(reader)notesReader=mountNotesReader(reader);
 if(pendingFocus){(document.querySelector(pendingFocus)||main).focus({preventScroll:true});pendingFocus=null;}
 else if(move&&changed){window.scrollTo({top:0,behavior:"instant"});main.focus({preventScroll:true});}
 else if(localeChanged){document.querySelector("#language summary").focus({preventScroll:true});}
 if(reader){
   const chapter=state.mode==="notebook"?(state.day||state.requestedMonth?state.month:""):(state.topic!=="all"?state.topic:"");
   if(chapter)notesReader.go(chapter,{day:state.day});
 }
 syncTop();
}
function selectState(path,opts,focus){pendingFocus=focus;const target=url(path,opts);if(target===location.hash){pendingFocus=null;return;}history.replaceState(null,"",target);render();}
document.addEventListener("click",e=>{
 const summary=e.target.closest("summary");
 const pop=e.target.closest(".pop");document.querySelectorAll(".pop[open]").forEach(d=>{if(d!==pop)d.open=false;});
 if(summary)return;
 const a=e.target.closest(".pop a");if(a&&!e.ctrlKey&&!e.metaKey&&!e.shiftKey&&!e.altKey){const owner=a.closest(".pop");owner.open=false;owner.querySelector("summary").focus({preventScroll:true});}
 const useHere=!e.defaultPrevented&&!e.ctrlKey&&!e.metaKey&&!e.altKey&&!e.shiftKey;
 const noteLink=e.target.closest(".notes-reader .note-preview a");
 if(noteLink&&useHere){
   // A link can be visible before its chapter reaches the sticky index.
   const key=noteLink.closest("[data-reading-key]").dataset.readingKey;
   lastNotes=state.mode==="topics"?{view:"topics",topic:key}:{month:key,day:key===state.month?state.day:""};
 }
 const bookmark=e.target.closest("a[data-reading-link]");
 if(bookmark&&useHere){
   e.preventDefault();
   if(state.day){state.day="";rememberReading();}
   notesReader?.go(bookmark.dataset.readingLink,{behavior:smooth(),focus:true});
   return;
 }
 const b=e.target.closest("button");if(!b)return;
 if(b.getAttribute("aria-disabled")==="true")return;
 const d=b.dataset;
 if(d.workStep)workRail?.step(Number(d.workStep));
 if(d.profile)document.getElementById("profile-status").textContent=`${d.profile} · ${t("socialSample")}`;
 if(d.top!==undefined||b===corner)goTop();
 if(d.filter)selectState("projects",{filter:d.filter==="all"?"":d.filter},`[data-filter="${d.filter}"]`);
 if(d.mode)selectState("notes",noteParams({...state,mode:d.mode}),`[data-mode="${d.mode}"]`);

 if(d.fold){foldOpen=d.fold==="true";document.querySelector(".demo-art").dataset.open=String(foldOpen);document.querySelectorAll("[data-fold]").forEach(x=>x.setAttribute("aria-pressed",String(x===b)));document.getElementById("fold-status").textContent=t(foldOpen?"open":"folded");}
 if(d.jump){const dest=document.getElementById(d.jump);dest.focus({preventScroll:true});dest.scrollIntoView({block:"start",behavior:smooth()});}
});
document.addEventListener("keydown",e=>{if(e.key!=="Escape")return;const open=document.querySelector(".pop[open]");if(open){open.open=false;open.querySelector("summary").focus();}});
document.getElementById("skip").addEventListener("click",e=>{e.preventDefault();main.focus({preventScroll:true});main.scrollIntoView();});
addEventListener("hashchange",navigate);
addEventListener("resize",()=>{workRail?.sync();syncTop();});
addEventListener("scroll",syncTop,{passive:true});render();
