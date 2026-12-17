"use strict";
const main=document.getElementById("main"), head=document.getElementById("site-head"), foot=document.getElementById("foot");
let topSlot;
const languageNames=[["简体中文","英语","日语"],["Simplified Chinese","English","Japanese"],["簡体字中国語","英語","日本語"]];
const languageShort=["中文","EN","日本語"];
const svgIcon=(paths)=>`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${paths}</svg>`;
const catMark=svgIcon('<path d="M5.5 14c-1.2-2.1-.7-5.1-.3-7.9.1-.7.6-.8 1.1-.3l2.6 2.5a8.9 8.9 0 0 1 5.5-.1l2.6-2.4c.5-.5 1-.4 1.1.3.4 2.7.9 5.6-.2 7.9-1 2.1-3.2 3.6-6.3 3.6-2.7 0-5.1-1.3-6.1-3.6Z"/><path d="m7.5 14.1-4.6-.5m4.8 2.2-4.4 1.3m13.1-3 4.4-.5m-4.6 2.2 4.4 1.3m-9.8-2.5.9.7.9-.7"/><path d="M9.15 12.15h.1m5-.1h.1" stroke-width="2.3"/>');
const globe=svgIcon('<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c5 5 5 13 0 18-5-5-5-13 0-18Z"/>');
const linkedInMark=svgIcon('<rect x="3" y="3" width="18" height="18" rx="3"/><path d="M7.5 10.4v6.4m4-6.4v6.4m0-3.7c0-3.6 5-3.9 5-.1v3.8"/><circle cx="7.5" cy="7.5" r="1" fill="currentColor" stroke="none"/>');
const googleMark=`<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M21.6 12.23c0-.71-.06-1.39-.18-2.05H12v3.88h5.38a4.6 4.6 0 0 1-1.99 3.02A5.94 5.94 0 0 1 6.47 14a6 6 0 0 1 0-4A5.94 5.94 0 0 1 16.55 7.7l2.82-2.82A9.94 9.94 0 0 0 3.04 7.51a10 10 0 0 0 0 8.98A9.99 9.99 0 0 0 12 22c2.7 0 4.97-.9 6.63-2.44 1.9-1.75 2.97-4.33 2.97-7.33Z"/></svg>`;
const upMark=svgIcon('<path d="M12 20V4m-6 6 6-6 6 6"/>');
const learningById=new Map((typeof studyNotes==="undefined"?[]:studyNotes).map(n=>[n.id,n]));
const studyKinds={lesson:"studyLesson",guide:"studyGuide",scenario:"studyScenario"};
const noteById=new Map([...notes.map(n=>[n.id,n]),...learningById]);
const sortNotes=entries=>[...entries].sort((a,b)=>b.date.localeCompare(a.date));
const orderedNotes=sortNotes(notes), archiveNotes=sortNotes(noteById.values());
const noteMonths=[...new Set(archiveNotes.map(n=>n.date.slice(0,7)))];
const indexDate=noteMonths[0], monthStyle={year:"numeric",month:"long",calendar:"gregory"};
const projectById=id=>projects.find(p=>p.id===id);
const featured=projectById(featuredProject), riskProject="risk-ranking";

let state, lastHash="", pendingFocus, lastNotes={}, lastFilter="all", workIndex=0, notebookIndex=0, workRail, notesReader, notesModeMotion, activeTransition, homeMotion, stopNotebook, stopWorkCovers, stopCareer, riskMount, caseMount;
const reduced=matchMedia("(prefers-reduced-motion:reduce)");
const routeForcedColors=matchMedia("(forced-colors:active)");
const smooth=()=>reduced.matches?"instant":"smooth";
const hasTranslation=values=>typeof values?.[state.locale]==="string"&&!!values[state.locale].trim();
const pick=values=>hasTranslation(values)?values[state.locale]:copy.translationUnavailable[state.locale];
const t=key=>pick(copy[key]);
const entities={"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"};
const escapeHTML=text=>String(text).replace(/[&<>"']/g,char=>entities[char]);
const localized=values=>escapeHTML(pick(values));
const translationNotice=()=>`<p class="plain-notice">${localized(copy.translationUnavailable)}</p>`;
function externalLink({href,label}){
 if(!href.startsWith("https://"))return "";
 return `<a class="quiet" href="${escapeHTML(href)}" target="_blank" rel="noopener noreferrer">${localized(label)}${arrow()}</a>`;
}
const arrow=(direction="↗")=>`<span class="arrow" aria-hidden="true">${direction}</span>`;
const niceDate=(s, opt={dateStyle:"medium"})=>new Intl.DateTimeFormat(locales[state.locale],{timeZone:"UTC",...opt}).format(new Date(`${s.length===7?s+"-01":s}T12:00:00Z`));
function route(){
  const [requestedPath,query=""]=(location.hash.slice(1)||"home").split("?");
  const legacyAbout=requestedPath==="about";
  const rawPath=legacyAbout?"career":requestedPath;
  const simple=["home","projects","notes","career"].includes(rawPath);
  const detail=[...projects.map(p=>"project/"+p.id),...[...noteById.keys()].map(id=>"note/"+id)].includes(rawPath);
  const path=simple||detail?rawPath:"not-found";
  const [page,id]=path.split("/"); const q=new URLSearchParams(query);
  const l=locales.indexOf(q.get("lang")); const mode=q.get("view")==="topics"?"topics":"notebook";
  // Old study-shelf bookmarks still resolve to the corresponding archive entry.
  const selected=page==="notes"?(learningById.get(q.get("study"))||noteById.get(q.get("entry"))):null;
  const requestedDay=archiveNotes.some(n=>n.date===q.get("day"))?q.get("day"):"";
  const requestedMonth=[selected?.date.slice(0,7),q.get("month"),requestedDay.slice(0,7),q.get("cal")].find(key=>noteMonths.includes(key))||"";
  const month=requestedMonth||indexDate||"";
  const day=requestedDay.startsWith(month)?requestedDay:"";
  const entry=selected?.id||"";
  const topic=selected?.topic||(Object.hasOwn(topics,q.get("topic"))?q.get("topic"):"all");
  const filter=projects.some(p=>p.stage===q.get("filter"))?q.get("filter"):"all";
  const careerSection=Object.hasOwn(careerSections,q.get("section"))?q.get("section"):"";
  return {path,page,id,legacyAbout,careerSection,locale:Math.max(0,l),mode,month,requestedMonth,day,topic,filter,entry};
}
function url(path, opts={}, l=state.locale){
  const q=new URLSearchParams(); if(l)q.set("lang",locales[l]);
  Object.entries(opts).forEach(([k,v])=>{if(v)q.set(k,v);});
  return `#${path}${q.size?"?"+q:""}`;
}
function noteParams({mode,month,requestedMonth,day,topic,entry}=state){return mode==="topics"?{view:"topics",topic:topic==="all"?"":topic,entry}:{month:month!==indexDate||requestedMonth===month?month:"",day,entry};}
function noteGroup(n){return state.mode==="topics"?{view:"topics",topic:n.topic}:{month:n.date.slice(0,7)};}
function params(){return state.page==="notes"?noteParams():state.page==="projects"&&state.filter!=="all"?{filter:state.filter}:state.page==="career"?{section:state.careerSection}:state.page==="note"&&learningById.has(state.id)?noteGroup(learningById.get(state.id)):{};}
function signature(animate){
  const drawing=inkSignature(t("name"));
  return drawing?`<span class="signature${animate?" ink-draw":""}"><span class="sr">${localized(copy.name)}</span>${drawing}</span>`:localized(copy.name);
}
// Keep the real label in place. Only the aria-hidden layer changes during the handoff.
function mixType(html){return `<span class="type-shift"><span class="type-readable">${html}</span><span class="type-glyphs" aria-hidden="true"></span></span>`;}
function typeKeys(values){
 const text=pick(values), language=locales[state.locale];
 const letters=typeof Intl.Segmenter==="function"?[...new Intl.Segmenter(language).segment(text)].map(({segment})=>segment):[...text];
 return `<span class="sr">${localized(values)}</span><span lang="${language}" aria-hidden="true">${letters.map(char=>`<span class="type-letter">${escapeHTML(char)}</span>`).join("")}</span>`;
}
function navMarkup(){
  const current=state.page==="project"?"projects":state.page==="note"?"notes":state.page;
  const nav=["projects","notes","career"].map(k=>`<a class="nav-link studio-tab" href="${url(k)}"${k===current?' aria-current="page"':""}>${t(k)}</a>`).join("");
  head.innerHTML=`<a class="brand studio-brand" href="${url("home")}"><span class="cat-mark">${catMark}</span>${signature(false)}</a><nav class="studio-nav" aria-label="${t("menu")}">${nav}<details class="pop" id="language"><summary class="toggle studio-tab" aria-label="${t("language")} · ${languageNames[state.locale][state.locale]}">${globe}${languageShort[state.locale]}</summary><div class="pop-panel">${languageNames[state.locale].map((s,i)=>`<a class="language-link" hreflang="${locales[i]}" href="${url(state.path,params(),i)}"${i===state.locale?' aria-current="true"':""}>${s}</a>`).join("")}</div></details></nav>`;
  const email=escapeHTML(contactEmail);
  foot.innerHTML=`<div class="foot-identity"><strong>${localized(copy.name)}</strong><span>${localized(copy.studioLabel)}</span></div>
    <div class="foot-contact" role="group" aria-label="${t("contact")}">
      <a class="foot-linkedin" href="${escapeHTML(linkedinProfile)}" target="_blank" rel="noopener noreferrer" aria-label="LinkedIn">${linkedInMark}</a>
      <a class="foot-email" href="mailto:${email}" aria-label="Gmail: ${email}">${googleMark}<span>${email}</span></a>
    </div>
    <div class="foot-top-slot"><button type="button" class="foot-top" data-top aria-label="${t("backTop")}">${upMark}</button></div>`;
  topSlot=foot.querySelector(".foot-top-slot");
  document.getElementById("skip").textContent=t("skip");
}
function date(s){return `<time datetime="${s}">${niceDate(s)}</time>`;}
function card(p,compact=false){
 const text=values=>compact?mixType(localized(values)):localized(values);
 return `<a href="${url("project/"+p.id)}" class="cover-link" data-project-card="${p.id}">${art(p)}<div class="card-copy"><div>${compact?"":`<span class="stage" data-stage="${p.stage}">${t(p.stage)}</span>`}<strong>${text(p.title)}</strong><span class="desc">${text(p.desc)}</span></div><span class="round-icon" aria-hidden="true">${arrow()}</span></div></a>`;
}
function featuredScene(p){return `<div class="hero-scene" data-project-card="${p.id}" aria-hidden="true">${art(p,true)}</div>`;}
function featuredLink(p){return `<a class="feature hero-project" href="${url("project/"+p.id)}"><span class="hero-project-label">${mixType(t("featured"))}</span><strong>${mixType(localized(p.title))}</strong><span class="desc">${mixType(localized(p.featuredDesc??p.desc))}</span>${arrow()}</a>`;}
function homeNotebook(){
 const published=orderedNotes.length>0;
 const entries=published?orderedNotes.slice(0,3):noteDrafts.slice(0,2);
 notebookIndex=Math.min(notebookIndex,Math.max(0,entries.length-1));
 const status=published?"homeNotesRecent":entries.length?"draftLabel":null;
 const cap=`<div class="home-notebook-cap"><span>${t("homeNotesLabel")}</span>${status?`<span class="home-notebook-status">${t(status)}</span>`:""}</div>`;
 const pages=entries.map((n,i)=>`<div class="home-note-sheet"${i<notebookIndex?" data-turned-sheet":""}${i===notebookIndex-1?" data-back-current":""}><article class="home-note-page" aria-labelledby="home-sheet-${i}"${i===notebookIndex?"":" inert"}>${cap}<div class="home-note-text">
 <div class="home-note-label">${published?date(n.date):""}<span>${localized(topics[n.topic])}</span></div>
 <h3 class="home-note-title" id="home-sheet-${i}">${localized(n.title)}</h3>
 ${published?`<a class="home-note-link" href="${url("note/"+n.id)}" data-note-month="${n.date.slice(0,7)}">${t("homeNoteRead")}${arrow()}</a>`:`<p class="home-note-fragment">${localized(n.text)}</p>`}</div></article><div class="home-note-verso" aria-hidden="true"><div class="home-note-impression"><b>${localized(n.title)}</b>${published?"":`<p>${localized(n.text)}</p>`}</div></div></div>`);
 const turn=(dir,label,disabled)=>`<button type="button" class="home-note-turn" data-note-turn="${dir}" aria-label="${t(label)}" aria-controls="home-notebook-pages" aria-disabled="${disabled}">${workArrow(dir)}</button>`;
 return `<section class="home-notes" id="home-notes" aria-labelledby="home-notes-title"><div class="home-notes-surface" aria-hidden="true"></div>
 <div class="home-notes-copy"><h2 id="home-notes-title">${typeKeys(copy.notes)}</h2><p>${typeKeys(copy.homeNotesLead)}</p><a class="button home-notes-all" href="${url("notes")}">${typeKeys(copy.allNotes)}${arrow("→")}</a></div>
 <div class="home-notebook-entry"><div class="home-notebook" data-turned="${notebookIndex}"><div class="home-notebook-pages" id="home-notebook-pages">
 ${pages.length?pages.join(""):`<div class="home-note-page">${cap}<p class="home-note-fragment">${t("noNotes")}</p></div>`}</div>
 <div class="home-note-controls"${pages.length>1?"":" hidden"}><span class="home-note-count" aria-hidden="true">${notebookIndex+1} / ${pages.length}</span><span class="sr" role="status"></span><div class="home-note-buttons">${turn(-1,"notePrevPage",notebookIndex===0)}${turn(1,"noteNextPage",notebookIndex>=pages.length-1)}</div></div></div></div></section>`;
}
function mountHomeNotebook(section){
 const sheets=[...section.querySelectorAll(".home-note-sheet")], pages=sheets.map(sheet=>sheet.querySelector("article"));
 const controls=section.querySelector(".home-note-controls");
 if(pages.length<2)return;
 const entry=section.querySelector(".home-notebook-entry"), book=entry.querySelector(".home-notebook");
 const current=controls.querySelector(".home-note-count"), status=controls.querySelector("[role=status]");
 const [prev,next]=controls.querySelectorAll(".home-note-turn"), forced=matchMedia("(forced-colors:active)");
 let inFlight, finish;
 const number=new Intl.NumberFormat(locales[state.locale]);
 function sync(){
   book.dataset.turned=notebookIndex;
   sheets.forEach((sheet,i)=>{
     sheet.toggleAttribute("data-turned-sheet",i<notebookIndex);
     sheet.toggleAttribute("data-back-current",i===notebookIndex-1);
     pages[i].inert=i!==notebookIndex;
   });
   const page=number.format(notebookIndex+1), total=number.format(pages.length);
   current.textContent=`${page} / ${total}`;
   status.textContent=t("notePagePosition").replace("{page}",page).replace("{total}",total);
   prev.setAttribute("aria-disabled",notebookIndex===0);
   next.setAttribute("aria-disabled",notebookIndex===pages.length-1);
 }
 sync();
 controls.addEventListener("click",e=>{
   const button=e.target.closest("[data-note-turn]");
   if(!button||button.getAttribute("aria-disabled")==="true")return;
   const dir=Number(button.dataset.noteTurn), previous=notebookIndex;
   notebookIndex+=dir;
   if(pages[previous].contains(document.activeElement))button.focus({preventScroll:true});
   const leaf=sheets[Math.min(previous,notebookIndex)], under=sheets[Math.max(previous,notebookIndex)];
   if(inFlight?.leaf===leaf){
     sync();inFlight.animation.reverse();return;
   }
   finish?.();sync();
   if(reduced.matches||forced.matches||typeof leaf.animate!=="function")return;
   const backWidth=getComputedStyle(leaf).getPropertyValue("--verso-width").trim();
   entry.setAttribute("data-manual-turn", "");
   leaf.setAttribute("data-turn-layer", "");under.setAttribute("data-turn-under", "");
   const duration=580, animation=leaf.animate([
     {transform:"rotateY(0deg) scaleX(1)"},
     {transform:`rotateY(-180deg) scaleX(${backWidth})`}
   ],{duration,easing:"cubic-bezier(.48,.04,.23,1)",fill:"both"});
   if(dir<0){animation.reverse();animation.currentTime=duration;}
   inFlight={leaf,animation};
   function clear(){
     if(finish!==clear)return;
     finish=null;inFlight=null;animation.cancel();
     leaf.removeAttribute("data-turn-layer");under.removeAttribute("data-turn-under");entry.removeAttribute("data-manual-turn");
     reduced.removeEventListener("change",clear);forced.removeEventListener("change",clear);
   }
   finish=clear;
   animation.addEventListener("finish",clear,{once:true});
   reduced.addEventListener("change",clear);forced.addEventListener("change",clear);
 });
 return ()=>finish?.();
}
function quiet(path,label){return `<a class="quiet" href="${url(path)}">${label}${arrow("→")}</a>`;}
function title(name,desc="",meta=""){return `<header class="page-head">${meta?`<p class="micro">${meta}</p>`:""}<h1>${name}</h1>${desc?`<p>${desc}</p>`:""}</header>`;}
function linkedInLink(){
 return `<a class="hero-profile" href="${escapeHTML(linkedinProfile)}" target="_blank" rel="noopener noreferrer" aria-label="LinkedIn">${linkedInMark}</a>`;
}
function home(){return `<section class="hero" aria-labelledby="hero-name">${featured?featuredScene(featured):""}<div class="hero-copy"><p class="hero-hello">${mixType(t("hello"))}</p><h1 id="hero-name">${mixType(signature(true))}</h1><h2 class="hero-title">${mixType(localized(copy.title))}</h2><p class="intro">${mixType(localized(copy.intro))}</p><div class="hero-actions"><a class="button is-primary hero-career" href="${url("career")}">${mixType(t("career"))}${arrow("→")}</a>${linkedInLink()}</div></div>${featured?featuredLink(featured):""}</section>
${projects.length?`<section class="section things work-theme" id="more-works" aria-labelledby="more">
<div class="work-surface" aria-hidden="true"></div>
<div class="section-head"><h2 id="more">${mixType(typeKeys(copy.more))}</h2><a class="button work-all" href="${url("projects")}">${mixType(typeKeys(copy.allProjects))}${arrow("→")}</a></div>
<div class="work-body"><div class="work-entry"><ul class="work-rail work-cards" id="work-rail" tabindex="0" aria-labelledby="more">${projects.map(p=>`<li>${card(p,true)}</li>`).join("")}</ul></div>
<div class="work-controls"><button class="work-arrow" type="button" data-work-step="-1" aria-label="${t("prev")}" aria-controls="work-rail" aria-disabled="${workIndex===0}">${workArrow(-1)}</button><button class="work-arrow" type="button" data-work-step="1" aria-label="${t("next")}" aria-controls="work-rail" aria-disabled="${workIndex===projects.length-1}">${workArrow(1)}</button></div></div></section>`:""}
${homeNotebook()}`;}
const showsProject=stage=>state.filter==="all"||stage===state.filter;
const projectCountLabel=count=>`${count} ${t(count===1?"projectCountOne":"projectCount")}`;
function projectsPage(){
 const count=projects.filter(p=>showsProject(p.stage)).length;
 return `<div class="work-surface" aria-hidden="true"></div>
 <div class="wrap page projects-page">${title(t("projects"),t("projectLead"))}
 <div class="project-tools"><div class="bar" role="group" aria-label="${t("projects")}">${["all",...new Set(projects.map(p=>p.stage))].map(k=>`<button type="button" class="segment" data-filter="${k}" aria-pressed="${k===state.filter}">${t(k)}</button>`).join("")}</div><p class="micro" role="status">${projectCountLabel(count)}</p></div>
 <ul class="project-grid work-cards">${projects.map(p=>`<li data-project-stage="${p.stage}"${showsProject(p.stage)?"":" hidden"}>${card(p)}</li>`).join("")}</ul></div>`;
}
function updateProjectFilter(){
 const grid=main.querySelector(".project-grid");
 const buttons=main.querySelectorAll(".project-tools [data-filter]");
 const status=main.querySelector(".project-tools [role=status]");
 for(const button of buttons)button.setAttribute("aria-pressed",String(button.dataset.filter===state.filter));
 let count=0;
 for(const tile of grid.children){
   tile.hidden=!showsProject(tile.dataset.projectStage);
   if(!tile.hidden)count++;
 }
 status.textContent=projectCountLabel(count);
 grid.getAnimations?.().find(animation=>animation.id==="project-filter")?.cancel();
 if(!reduced.matches)grid.animate?.([
   {opacity:.58,transform:"translateY(5px)"},
   {opacity:1,transform:"none"}
 ],{id:"project-filter",duration:240,easing:"cubic-bezier(.2,.72,.25,1)"});
}
function workArrow(dir){return svgIcon(dir<0?'<path d="M19 12H5m5-5-5 5 5 5"/>':'<path d="M5 12h14m-5-5 5 5-5 5"/>');}
function mountWorkRail(rail){
 const tiles=[...rail.children];
 const previous=main.querySelector('[data-work-step="-1"]'), next=main.querySelector('[data-work-step="1"]');
 let target=null, frame=0;
 const limit=()=>Math.max(0,rail.scrollWidth-rail.clientWidth);
 const leftOf=i=>Math.min(limit(),tiles[i].offsetLeft-tiles[0].offsetLeft);
 function stops(){
   const last=limit();
   return last<=1?[0]:[...tiles.map((_,i)=>leftOf(i)).filter(x=>x<last-1),last];
 }
 function closest(positions,left){
   return positions.reduce((best,x,i)=>Math.abs(left-x)<Math.abs(left-positions[best])?i:best,0);
 }
 function sync(){
   const positions=stops(), last=positions.at(-1), left=rail.scrollLeft;
   workIndex=last>1&&left>=last-1?tiles.length-1:closest(positions,left);
   previous.parentElement.hidden=last<=1;
   previous.setAttribute("aria-disabled",String((target??left)<=1));
   next.setAttribute("aria-disabled",String((target??left)>=last-1));
 }
 function cancel(){
   cancelAnimationFrame(frame);frame=0;target=null;
   rail.removeAttribute("data-stepping");
 }
 function go(left){
   if(target===left)return;
   const from=rail.scrollLeft, distance=left-from;
   cancelAnimationFrame(frame);
   rail.setAttribute("data-stepping", "");
   if(Math.abs(distance)<=1||reduced.matches){rail.scrollLeft=left;cancel();sync();return;}
   target=left;sync();
   const start=performance.now(), duration=Math.min(630,340+Math.abs(distance)*.44);
   function advance(now){
     const t=Math.min(1,(now-start)/duration), easing=t*t*t*(t*(6*t-15)+10);
     rail.scrollLeft=from+distance*easing;
     if(t<1)frame=requestAnimationFrame(advance);
     else{cancel();sync();}
   }
   frame=requestAnimationFrame(advance);
 }
 function step(dir){
   const positions=stops(), start=closest(positions,target??rail.scrollLeft);
   const index=Math.min(positions.length-1,Math.max(0,start+2*dir));
   go(positions[index]);
 }
 rail.scrollTo({left:leftOf(workIndex),behavior:"instant"});
 sync();
 rail.addEventListener("scroll",sync,{passive:true});
 rail.addEventListener("pointerdown",cancel,{passive:true});
 rail.addEventListener("wheel",e=>{if(e.deltaX||e.shiftKey&&e.deltaY)cancel();},{passive:true});
 rail.addEventListener("keydown",event=>{
   if(event.target!==rail||event.altKey||event.ctrlKey||event.metaKey)return;
   const keys={ArrowLeft:()=>step(-1),ArrowRight:()=>step(1),Home:()=>go(0),End:()=>go(limit())};
   if(Object.hasOwn(keys,event.key)){event.preventDefault();keys[event.key]();}
 });
 const followMotionPreference=()=>{
   if(reduced.matches&&target!==null){const left=target;cancel();go(left);}
 };
 reduced.addEventListener("change",followMotionPreference);
 const sizes=typeof ResizeObserver==="function"?new ResizeObserver(()=>{
   if(target!==null&&target>limit())go(limit());
   sync();
 }):null;
 sizes?.observe(rail);
 return {step,sync,stop(){cancel();sizes?.disconnect();reduced.removeEventListener("change",followMotionPreference);}};
}
function mountWorkCovers(list){
 if(typeof IntersectionObserver!=="function")return;
 const covers=list.querySelectorAll(".art");
 // The viewport and any scrolling container clip the cover's visible area.
 const observer=new IntersectionObserver(entries=>{
   for(const {target,isIntersecting,intersectionRatio} of entries){
     if(!isIntersecting||intersectionRatio<.55||reduced.matches)continue;
     target.closest("li").setAttribute("data-work-visible", "");
     observer.unobserve(target);
   }
 },{threshold:.55});
 function sync(){
   observer.disconnect();
   if(!reduced.matches)for(const cover of covers){
     if(!cover.closest("li").hasAttribute("data-work-visible"))observer.observe(cover);
   }
 }
 sync();
 reduced.addEventListener("change",sync);
 return ()=>{observer.disconnect();reduced.removeEventListener("change",sync);};
}
const noteCount=n=>`${new Intl.NumberFormat(locales[state.locale]).format(n)}${state.locale===1?" ":""}${t(n===1?"countOne":"count")}`;
const noteSymbols={method:"ring",thinking:"diamond",everyday:"sun","data-foundations":"ring","statistical-inference":"diamond","applied-data-science":"sun"};
const noteSymbol=key=>`<span class="note-symbol" data-symbol="${noteSymbols[key]}" aria-hidden="true"></span>`;
function notePreview(n,{showTopic=false,timeline=false}={}){
 const topic=showTopic?`<span class="notes-entry-topic">${noteSymbol(n.topic)}${localized(topics[n.topic])}</span>`:"";
 const status=n.date?(timeline?"":date(n.date)):`<span class="note-draft-label">${t("draftLabel")}</span>`;
 const study=learningById.has(n.id);
 const kind=study?`<span class="notes-entry-kind">${t(studyKinds[n.kind])}</span>`:"";
 const meta=status+topic+kind;
 const shortDate=timeline?`<time class="notes-entry-day" datetime="${n.date}">${niceDate(n.date,{month:"short",day:"numeric",calendar:"gregory"})}</time>`:"";
 const heading=localized(n.title);
 return `<article class="note-preview${timeline?' note-timeline-entry':''}" data-note-entry="${escapeHTML(n.id)}"${n.date?` data-reading-day="${n.date}"`:""}${study?` data-study-kind="${n.kind}"`:""} tabindex="-1">
 ${shortDate}<div class="notes-entry-copy"><h3>${n.date?`<a href="${url("note/"+n.id,study?noteGroup(n):{})}">${heading}${arrow()}</a>`:heading}</h3><p>${localized(study?n.summary:n.text)}</p>${meta?`<div class="note-meta">${meta}</div>`:""}</div></article>`;
}
function monthChapters(){
 const months=new Map(noteMonths.map(key=>[key,[]]));
 archiveNotes.forEach(n=>months.get(n.date.slice(0,7)).push(n));
 return [...months].map(([key,entries])=>({key,label:niceDate(key,monthStyle),entries}));
}
function topicChapters(){
 const entries=[...archiveNotes,...noteDrafts];
 return Object.keys(topics).map(key=>({key,label:localized(topics[key]),intro:localized(topicIntros[key]),entries:entries.filter(n=>n.topic===key)})).filter(chapter=>chapter.entries.length);
}
function notesChapter({key,label,intro,entries},byMonth){
 const preview=n=>notePreview(n,{showTopic:byMonth,timeline:byMonth});
 const visible=entries.slice(0,3), rest=entries.slice(visible.length);
 const restOpen=rest.some(n=>n.id===state.entry||(!state.entry&&n.date===state.day&&!visible.some(n=>n.date===state.day)));
 const restId=`chapter-${key}-rest`;
 const toggle=rest.length?`<button type="button" class="notes-chapter-toggle" aria-label="${escapeHTML(t("notesChapterToggle"))}" aria-expanded="${restOpen}" aria-controls="${restId}"><span class="notes-chapter-chevron" aria-hidden="true"></span></button>`:"";
 const more=rest.length?`<div class="notes-chapter-rest" id="${restId}"${restOpen?"":" inert"}><div>${rest.map(preview).join("")}</div></div>`:"";
 return `<section class="reading-chapter notes-paper ${byMonth?"notes-month":"notes-shelf"}" data-reading-key="${key}" aria-labelledby="chapter-${key}">
 <header class="notes-chapter-label"><div class="notes-chapter-heading">${byMonth?"":noteSymbol(key)}<h2 id="chapter-${key}" tabindex="-1">${label}</h2><span class="notes-count">${noteCount(entries.length)}</span></div>${toggle}${intro?`<p>${intro}</p>`:""}</header>
 <div class="notes-chapter-body">${visible.map(preview).join("")}${more}</div></section>`;
}
function draftNotes(){
 if(!noteDrafts.length)return "";
 return `<section class="notes-paper notes-month notes-drafts" aria-labelledby="draft-notes-heading"><header class="notes-chapter-label"><h2 id="draft-notes-heading">${t("draftHeading")}</h2><span class="notes-count">${noteCount(noteDrafts.length)}</span></header><div class="notes-chapter-body">${noteDrafts.map(n=>notePreview(n,{showTopic:true})).join("")}</div></section>`;
}
function readingBookmarks(chapters,current,byMonth){
 const bookmark=(chapter,label)=>`<a class="reading-bookmark" href="${url("notes",byMonth?{month:chapter.key}:{view:"topics",topic:chapter.key})}" data-reading-link="${chapter.key}"${chapter===current?' aria-current="location"':''}><span>${label}</span>${byMonth?`<span class="notes-bookmark-count" aria-label="${noteCount(chapter.entries.length)}">${chapter.entries.length}</span>`:""}</a>`;
 if(!byMonth)return chapters.map(c=>bookmark(c,c.label)).join("");
 const years=new Map();
 for(const chapter of chapters){
   const year=chapter.key.slice(0,4);
   if(!years.has(year))years.set(year,[]);
   years.get(year).push(chapter);
 }
 return [...years].map(([year,months])=>{
   const active=current.key.startsWith(year);
   return `<details class="reading-year" data-reading-year="${year}"${active?" open data-current-year":""}><summary><span>${year}</span><span class="reading-year-chevron" aria-hidden="true"></span></summary><div class="reading-months">${months.map(c=>bookmark(c,niceDate(c.key,{month:"long",calendar:"gregory"}))).join("")}</div></details>`;
 }).join("");
}
function notesPage(){
 const {mode,month,topic}=state, byMonth=mode==="notebook";
 const chapters=byMonth?monthChapters():topicChapters();
 const current=chapters.find(c=>c.key===(byMonth?month:topic))||chapters[0];
 const drafts=byMonth?draftNotes():"";
 const reader=current?`<div class="notes-reader" data-reading-mode="${mode}">
 <div class="reading-bar" tabindex="-1">${byMonth?"":`<div class="reading-current"><span class="micro">${t("currentTopic")}</span><strong data-reading-current>${current.label}</strong></div>`}
 <nav class="reading-index" aria-label="${t(byMonth?"yearsWithNotes":"topics")}">${readingBookmarks(chapters,current,byMonth)}</nav></div>
 <div class="reading-chapters">${chapters.map(c=>notesChapter(c,byMonth)).join("")}${drafts}</div></div>`:"";
 return `<div class="page notes-page"><header class="page-head notes-mast"><h1>${t("notes")}</h1><p>${t("noteLead")}</p><div class="notes-mode" role="group" aria-label="${t("notes")}"><button type="button" class="segment" data-mode="notebook" aria-pressed="${byMonth}">${t("notebook")}</button><button type="button" class="segment" data-mode="topics" aria-pressed="${!byMonth}">${t("topics")}</button></div></header>
 ${reader||drafts||`<p class="notes-empty">${t("noNotes")}</p>`}</div>`;
}
function mountNotesReader(reader){
 const bar=reader.querySelector(".reading-bar"), label=reader.querySelector("[data-reading-current]"), rail=reader.querySelector(".reading-index");
 const bookmarks=[...rail.querySelectorAll("[data-reading-link]")], chapters=[...reader.querySelectorAll("[data-reading-key]")];
 const yearGroups=[...rail.querySelectorAll("[data-reading-year]")];
 const header=head.parentElement, byMonth=state.mode==="notebook", sidebar=matchMedia("(min-width:801px)");
 let current=bar.querySelector('[aria-current="location"]')?.dataset.readingLink, frame=0, pinnedEnd=null;
 const offset=()=>header.getBoundingClientRect().height+(sidebar.matches?0:bar.getBoundingClientRect().height)+14;
 const bottom=()=>Math.max(0,document.documentElement.scrollHeight-document.documentElement.clientHeight);
 function reveal(link){
   const year=link.closest(".reading-year");
   if(year)year.open=true;
   const a=link.getBoundingClientRect(), b=rail.getBoundingClientRect();
   if(a.left<b.left||a.right>b.right)rail.scrollLeft+=(a.left+a.right-b.left-b.right)/2;
   if(a.top<b.top||a.bottom>b.bottom)rail.scrollTop+=(a.top+a.bottom-b.top-b.bottom)/2;
 }
 function update(chapter){
   const key=chapter.dataset.readingKey;
   if(key===current)return;
   current=key;
   if(label)label.textContent=chapter.querySelector("h2").textContent;
   if(byMonth)yearGroups.forEach(year=>year.toggleAttribute("data-current-year",year.dataset.readingYear===key.slice(0,4)));
   bookmarks.forEach(link=>{
     if(link.dataset.readingLink!==key){link.removeAttribute("aria-current");return;}
     link.setAttribute("aria-current","location");reveal(link);
   });
   if(byMonth){state.month=key;state.day="";}
   else state.topic=key;
   state.entry="";
   rememberReading();
 }
 function sync(){
   frame=0;
   // Use resting coordinates, not the bounds of the panes in motion.
   if(notesModeMotion||location.hash!==lastHash)return;
   const limit=bottom();
   // A short chapter cannot always reach the sticky index. Keep an explicit
   // jump selected at the scroll limit, without padding out the last page.
   if(pinnedEnd!==null){if(Math.abs(scrollY-pinnedEnd)<=2)return;pinnedEnd=null;}
   const line=offset()+6;
   if(reader.getBoundingClientRect().top>line)return;
   let active=chapters[0];
   for(const chapter of chapters){if(chapter.getBoundingClientRect().top>line)break;active=chapter;}
   if(limit>2&&scrollY>=limit-2&&chapters.at(-1).getBoundingClientRect().top<innerHeight-18)active=chapters.at(-1);
   update(active);
 }
 function queue(){if(!frame)frame=requestAnimationFrame(sync);}
 function go(key,{behavior="instant",focus=false,day="",entry=""}={}){
   const chapter=chapters.find(c=>c.dataset.readingKey===key);
   if(!chapter)return;
   const articles=[...chapter.querySelectorAll("[data-note-entry]")];
   const article=articles.find(n=>n.dataset.noteEntry===entry)||(day?articles.find(n=>n.dataset.readingDay===day):undefined);
   const link=bookmarks.find(a=>a.dataset.readingLink===key);
   if(link)reveal(link);
   if(focus)(article?.querySelector("h3 a")||article||chapter.querySelector("h2")).focus({preventScroll:true});
   const top=(article||chapter).getBoundingClientRect().top+scrollY-offset(), limit=bottom();
   pinnedEnd=top>=limit-2?limit:null;
   if(pinnedEnd!==null){update(chapter);behavior="instant";}
   window.scrollTo({top:Math.min(top,limit),behavior});
 }
 const measure=()=>reader.style.setProperty("--notes-header-height",`${header.getBoundingClientRect().height}px`);
 const observer=new ResizeObserver(()=>{measure();queue();});
 measure();observer.observe(header);observer.observe(bar);observer.observe(reader);
 addEventListener("scroll",queue,{passive:true});
 return {go,queue,stop(){removeEventListener("scroll",queue);observer.disconnect();cancelAnimationFrame(frame);}};
}
const notesModePanes=()=>[
 main.querySelector(".notes-reader > .reading-chapters, .notes-page > :is(.notes-drafts,.notes-empty)"),
 main.querySelector(".notes-reader > .reading-bar")
];
function stopNotesModeMotion(){
 const job=notesModeMotion;
 if(!job)return;
 notesModeMotion=null;
 job.events.abort();
 job.stage.remove();
 job.live.forEach(pane=>pane?.classList.remove("notes-mode-covered"));
 job.animations.forEach(animation=>animation.cancel());
 notesReader?.queue();
}
function snapshotNotesPane(pane){
 if(!pane)return null;
 const copy=pane.cloneNode(true);
 copy.classList.add("notes-mode-face");
 copy.querySelectorAll("[id]").forEach(node=>node.removeAttribute("id"));
 return {copy,rect:pane.getBoundingClientRect(),indexScroll:pane.querySelector(".reading-index")?.scrollTop};
}
function mountNotesStack(job,layers,direction){
 const bounds=layers.filter(Boolean).map(layer=>layer.rect);
 if(!bounds.length)return;
 const top=Math.max(head.parentElement.getBoundingClientRect().bottom,Math.min(...bounds.map(r=>r.top))-18);
 const bottom=Math.min(innerHeight,Math.max(...bounds.map(r=>r.bottom))+18);
 if(bottom<=top)return;
 const anchor=layers[1]?.rect||layers[0].rect;
 const windowEl=document.createElement("div"), depthEl=document.createElement("div");
 windowEl.className="notes-mode-window";
 Object.assign(windowEl.style,{top:`${top}px`,height:`${bottom-top}px`});
 depthEl.className="notes-mode-depth";
 const perspective=Math.max(560,anchor.width*1.05);
 Object.assign(depthEl.style,{perspective:`${perspective}px`,perspectiveOrigin:`${anchor.left+anchor.width/2}px 50%`});
 windowEl.append(depthEl);
 job.stage.append(windowEl);
 layers.forEach((layer,i)=>{
   if(!layer)return;
   const entering=i===1,{copy,rect,indexScroll}=layer;
   Object.assign(copy.style,{left:`${rect.left}px`,top:`${rect.top-top}px`,width:`${rect.width}px`,
     transformOrigin:`50% ${(top+bottom)/2-rect.top}px`});
   depthEl.append(copy);
   if(indexScroll)copy.querySelector(".reading-index").scrollTop=indexScroll;
   const travel=Math.min(innerWidth<=800?20:76,Math.max(18,rect.width*.10));
   const frames=Array.from({length:13},(_,step)=>{
     const p=step/12, side=direction*(entering?-1:1);
     const arc=Math.sin(Math.PI*p), back=(1-Math.cos(Math.PI*(entering?1-p:p)))/2;
     // Follow opposite arcs, but paint each sheet whole as their depth order
     // changes. Intersecting 3D planes would cut a line through the text.
     const front=entering?p>=.5:p<.5;
     return {transform:`translate3d(${side*travel*arc}px,0,${-perspective*.24*back}px) rotateY(${direction*10*arc}deg)`,
       zIndex:front?2:1,filter:`brightness(${1-.28*back})`,opacity:Math.min(1,(entering?p:1-p)*7)};
   });
   job.animations.push(copy.animate(frames,{duration:620,easing:"cubic-bezier(.30,.08,.26,1)",fill:"both"}));
 });
}
function switchNotesMode(mode){
 if(state.page!=="notes"||mode===state.mode||location.hash!==lastHash)return;
 stopNotesModeMotion();
 const animated=!reduced.matches&&!routeForcedColors.matches&&typeof main.animate==="function";
 const outgoing=animated?notesModePanes().map(snapshotNotesPane):null;
 const focusMode=document.activeElement.closest(".notes-mode [data-mode]")?.dataset.mode;
 const forward=mode==="topics";
 selectState("notes",{view:forward?"topics":""},focusMode?`[data-mode="${focusMode}"]`:undefined);
 if(!outgoing)return;
 const stage=document.createElement("div"), live=notesModePanes();
 stage.className="notes-mode-stage";
 stage.setAttribute("aria-hidden","true");stage.inert=true;
 main.append(stage);
 const job=notesModeMotion={stage,live,animations:[],events:new AbortController()};
 live.forEach((pane,i)=>mountNotesStack(job,[outgoing[i],snapshotNotesPane(pane)],forward?1:-1));
 if(!job.animations.length){stopNotesModeMotion();return;}
 live.forEach(pane=>pane?.classList.add("notes-mode-covered"));
 const {signal}=job.events, startX=scrollX, startY=scrollY;
 addEventListener("scroll",()=>{if(scrollX!==startX||scrollY!==startY)stopNotesModeMotion();},{passive:true,signal});
 addEventListener("resize",stopNotesModeMotion,{signal});
 main.addEventListener("focusin",event=>{if(live.some(pane=>pane?.contains(event.target)))stopNotesModeMotion();},{signal});
 Promise.allSettled(job.animations.map(animation=>animation.finished)).then(()=>{
   if(notesModeMotion===job)stopNotesModeMotion();
 });
}
function rememberReading(){
 lastNotes=noteParams();
 const target=url("notes",lastNotes);
 if(target!==location.hash){history.replaceState(history.state,"",target);lastHash=target;}
 refreshLanguageLinks();
}
function projectLink(p){return quiet("project/"+p.id,localized(p.title));}
function projectPage(p,scene=false){
 if(p.id===riskProject)return riskCasePage(p,scene);
 const sections=[["context",p.story],["role",p.role],["method",p.method],["limits",p.limits]].filter(([,text])=>!!text);
 const toc=p.long?`<details class="toc" ${matchMedia("(min-width:721px)").matches?"open":""}><summary>${t("toc")}</summary><ol>${sections.map(([key])=>`<li><button type="button" data-jump="${key}">${t(key)}</button></li>`).join("")}</ol></details>`:"";
 const body=sections.map(([key,text])=>`<section class="content-block" aria-labelledby="${key}"><h2 id="${key}" tabindex="-1">${t(key)}</h2><p class="prose">${localized(text)}</p></section>`).join("");
 const related=(p.related||[]).map(projectById).filter(Boolean);
 const links=(p.links||[]).map(externalLink).join("");
 const supplements=`${links?`<section class="content-block case-links"><h2>${t("sources")}</h2>${links}</section>`:""}${related.length?`<section class="content-block case-links"><h2>${t("related")}</h2>${related.map(projectLink).join("")}</section>`:""}`;
 return `<article class="page">${backProjects()}${title(localized(p.title),localized(p.desc),t(p.stage))}<div class="${p.long?"detail-layout":""}">${toc}<div class="detail-main" data-project-hero="${p.id}">${art(p)}${sections.every(([,text])=>hasTranslation(text))?body:translationNotice()}${supplements}</div></div></article>`;
}
function urlBack(page){const hash=url(page,page==="notes"?lastNotes:lastFilter==="all"?{}:{filter:lastFilter});return hash.slice(1);}
function backProjects(){return `<a class="project-back" href="#${urlBack("projects")}" aria-label="${escapeHTML(t("backProjects"))}">${workArrow(-1)}</a>`;}
function backLink(page,key){return `<a class="quiet" href="#${urlBack(page)}">${arrow("←")}${t(key)}</a>`;}
function studyArticle(n){
 const texts=([type,value,rows])=>{
   if(type==="h"||type==="p")return [value];
   if(type==="list")return value;
   if(type==="table")return [...value,...rows.flat()];
   if(type==="link")return [rows];
   return [];
 };
 const renderBlock=([type,value,rows])=>{
   if(type==="h")return `<h2>${localized(value)}</h2>`;
   if(type==="p")return `<p>${localized(value)}</p>`;
   if(type==="list")return `<ul>${value.map(item=>`<li>${localized(item)}</li>`).join("")}</ul>`;
   if(type==="formula"||type==="code")return `<pre class="study-example" tabindex="0"><code>${escapeHTML(value)}</code></pre>`;
   if(type==="table")return `<div class="study-table" tabindex="0"><table><thead><tr>${value.map(item=>`<th scope="col">${localized(item)}</th>`).join("")}</tr></thead><tbody>${rows.map(row=>`<tr>${row.map((cell,i)=>i===0?`<th scope="row">${localized(cell)}</th>`:`<td>${localized(cell)}</td>`).join("")}</tr>`).join("")}</tbody></table></div>`;
   if(type==="link"&&learningById.has(value))return `<p><a href="${url("note/"+value,noteGroup(learningById.get(value)))}">${localized(rows)}${arrow("→")}</a></p>`;
   return "";
 };
 const complete=[n.title,n.summary,...n.blocks.flatMap(texts)].every(hasTranslation);
 const back=url("notes",{...noteGroup(n),entry:n.id});
 return `<article class="page note-detail study-article" data-study-kind="${n.kind}"><a class="quiet" href="${back}">${arrow("←")}${t("backNotes")}</a>${title(localized(n.title),localized(n.summary),t(studyKinds[n.kind]))}<div class="notes-paper study-body">${complete?n.blocks.map(renderBlock).join(""):translationNotice()}</div></article>`;
}
function notePage(n){
 if(learningById.has(n.id))return studyArticle(n);
 const related=projectById(n.related);
 return `<article class="page note-detail">${backLink("notes","backNotes")}${title(localized(n.title),"",`${date(n.date)} / ${localized(topics[n.topic])}`)}<div class="prose">${hasTranslation(n.text)?`<p>${localized(n.text)}</p>`:translationNotice()}${related?projectLink(related):""}</div></article>`;
}
function careerTags(items){
 return `<ul class="career-tags" role="list">${items.map(item=>`<li>${Array.isArray(item)?localized(item):`<span lang="en">${escapeHTML(item)}</span>`}</li>`).join("")}</ul>`;
}
function careerProject(id){
 const project=projectById(id), item=careerProjects[id];
 return project&&item?`<a class="career-link" href="${url("project/"+id)}"><span>${localized(item.title)}</span>${arrow("→")}</a>`:"";
}
// Parts alternate between plain text and emphasis, with spacing in the locale copy.
function careerEmphasis(parts){
 return parts.map((part,i)=>i%2?`<strong>${localized(part)}</strong>`:localized(part)).join("");
}
const careerDisclosureMark=svgIcon('<path d="M5 12h14"/><path class="career-plus-stroke" d="M12 5v14"/>');
const careerDisclosureIcon=`<span class="career-disclosure-icon" aria-hidden="true">${careerDisclosureMark}</span>`;
function careerCase(id){
 const project=projectById(id), item=careerProjects[id];
 if(!project||!item)return "";
 const name=localized(item.title);
 return `<div class="career-case-slot"><div class="career-case" data-career-case="${id}"><div class="career-case-cover" aria-hidden="true">${art(project)}</div><details class="career-disclosure">
  <summary class="career-disclosure-toggle career-case-toggle"><span class="career-case-scan"><span class="career-case-heading"><span class="career-case-title">${name}</span><span class="career-case-role">${localized(item.role)}</span></span><strong class="career-case-impact">${localized(item.impact)}</strong></span>${careerDisclosureIcon}</summary>
  <div class="career-case-copy"><p class="career-case-summary">${careerEmphasis(item.summary)}</p>${careerTags(item.methods)}<a class="career-link" href="${url("project/"+id)}">${localized(careerCopy.caseLink)}<span class="sr"> · ${name}</span>${arrow("→")}</a></div></details></div></div>`;
}
function careerPaper({role,title,journal,doi}){
 return `<li><a class="career-paper" href="https://doi.org/${escapeHTML(doi)}" target="_blank" rel="noopener noreferrer"><span class="career-label">${localized(careerCopy[role])}</span><strong>${localized(title)}</strong><span class="career-citation" lang="en">${escapeHTML(journal)}</span>${arrow()}</a></li>`;
}
function career(){
 const labels=Object.entries(careerSections);
 const sectionNumber=i=>String(i+1).padStart(2,"0");
 const number=i=>`<span class="career-section-number" aria-hidden="true">${sectionNumber(i)}</span>`;
 const sectionNav=`<nav class="career-index" aria-label="${localized(careerCopy.sectionIndex)}"><ol role="list">${labels.map(([key,label],i)=>`<li><a href="${url("career",{section:key})}" data-career-section="${key}">${number(i)}<span>${localized(label)}</span></a></li>`).join("")}</ol></nav>`;
 const employers=`<ul class="career-employers" role="list" aria-label="${escapeHTML(pick(careerCopy.employers))}">${careerExperience.map(({org,site,logo})=>`<li><a href="${escapeHTML(site)}" target="_blank" rel="noopener noreferrer"><img src="career-marks/${escapeHTML(logo)}" alt="" width="20" height="20">${localized(org)}${arrow()}</a></li>`).join("")}</ul>`;
 const experience=`<ol class="career-timeline" role="list">${careerExperience.map(entry=>`<li><details class="career-entry career-disclosure career-employer" data-career-employer="${entry.key}">
  <summary class="career-disclosure-toggle career-employer-toggle"><span class="career-entry-head"><span class="career-employer-identity"><strong class="career-employer-name">${localized(entry.org)}</strong><span class="career-entry-role">${localized(entry.title)}</span></span><span class="career-period">${localized(entry.period)}</span></span>${careerDisclosureIcon}</summary>
  <ul class="career-projects" role="list">${entry.projects.map(id=>`<li>${careerCase(id)}</li>`).join("")}</ul></details></li>`).join("")}</ol>`;
 const education=`<ol class="career-timeline career-education" role="list">${careerEducation.map(entry=>`<li><article class="career-entry"><header class="career-entry-head"><div><h3>${localized(entry.degree)}</h3><p class="career-entry-role">${localized(careerUniversity)}</p></div><p class="career-period">${localized(entry.period)}</p></header>
  ${entry.project?careerCase(entry.project):`<div><p class="career-label">${localized(careerCopy.honours)}</p>${careerTags(entry.honours)}</div>`}</article></li>`).join("")}</ol>`;
 const research=`<div class="career-research-group"><h3>${localized(careerCopy.publications)}</h3><ul class="career-papers" role="list">${careerPapers.map(careerPaper).join("")}</ul></div>
  <div class="career-research-group"><h3>${localized(careerCopy.patents)}</h3><article class="career-patent"><p class="career-label">${localized(careerCopy.granted)} · <span lang="en">CN115795266B</span></p><h4>${localized(careerCopy.patent)}</h4><p>${localized(careerCopy.patentText)}</p><div>${careerProject("fermi-surface")}</div></article></div>`;
 const skills=`<div class="career-skills">${careerSkills.map(group=>`<article class="career-skill"><h3>${localized(group.title)}</h3>${careerTags(group.items)}${group.project?`<div>${careerProject(group.project)}</div>`:""}</article>`).join("")}</div>`;
 const content={experience,education,research,skills};
 const email=escapeHTML(contactEmail);
 const contact=`<div class="career-contact" role="group" aria-label="${t("contact")}"><a href="mailto:${email}">${googleMark}<span>${email}</span></a><a class="career-linkedin" href="${escapeHTML(linkedinProfile)}" target="_blank" rel="noopener noreferrer" aria-label="LinkedIn">${linkedInMark}</a></div>`;
 return `<article class="career-page"><header class="career-lead"><div class="wrap"><div class="career-hero-top"><div class="career-identity"><h1>${localized(copy.name)}</h1><p class="career-role">${t("careerRole")}</p>${contact}</div><div class="career-profile-meta"><p class="career-disciplines">${localized(careerCopy.disciplines)}</p><ul class="career-status" role="list"><li>${localized(careerCopy.open)}</li><li>${localized(careerCopy.visa)}</li></ul>${employers}</div></div><div class="career-summary"><p class="career-label">${localized(careerCopy.summary)}</p><p class="career-overview">${careerEmphasis(careerCopy.overview)}</p></div></div></header>
  <div class="wrap career-body">${sectionNav}<div class="career-sections">${labels.map(([key,label],i)=>`<section class="career-section" aria-labelledby="career-${key}"><div class="career-section-head">${number(i)}<h2 id="career-${key}" tabindex="-1">${localized(label)}</h2></div>${content[key]}</section>`).join("")}</div></div></article>`;
}
let stopCareerJump;
function goCareerSection(key,animate=false){
 stopCareerJump?.();
 const target=key&&document.getElementById(`career-${key}`);
 if(!target)return;
 if(!animate||reduced.matches||routeForcedColors.matches){
   target.scrollIntoView({block:"start",behavior:"instant"});
   return;
 }
 const root=document.documentElement;
 const gap=parseFloat(getComputedStyle(root).scrollPaddingTop)||0;
 const destination=()=>Math.max(0,Math.min(scrollY+target.getBoundingClientRect().top-gap,root.scrollHeight-root.clientHeight));
 const from=scrollY, distance=Math.abs(destination()-from);
 if(distance<2)return;
 // Short hops still ease in and out; long jumps pick up speed without lingering.
 const duration=Math.min(640,Math.max(340,270+Math.sqrt(distance)*6));
 const input=new AbortController(), {signal}=input;
 let frame, start;
 function stop(){cancelAnimationFrame(frame);input.abort();stopCareerJump=null;}
 function tick(now){
   start??=now;
   const progress=Math.min(1,(now-start)/duration);
   const eased=progress*progress*(3-2*progress);
   window.scrollTo({top:from+(destination()-from)*eased,behavior:"instant"});
   if(progress<1)frame=requestAnimationFrame(tick);
   else stop();
 }
 stopCareerJump=stop;
 for(const name of ["wheel","touchstart","pointerdown","keydown","resize"])window.addEventListener(name,stop,{passive:true,signal});
 for(const mode of [reduced,routeForcedColors])mode.addEventListener("change",stop,{signal});
 frame=requestAnimationFrame(tick);
}
function mountCareerMotion(){
 const page=main.querySelector(".career-page"), root=document.documentElement;
 const selector=".career-entry,.career-case,.career-papers li,.career-skill,.career-patent";
 const cards=new Map();
 for(const node of page.querySelectorAll(selector)){
   cards.set(node,{
     node, anchor:node.closest(".career-case-slot")||node,
     parent:cards.get(node.parentElement.closest(selector)), owner:node.parentElement.closest(".career-employer"),
     cover:node.querySelector(":scope > .career-case-cover"), edge:null, progress:0, shift:0, opacity:1
   });
 }
 const items=[...cards.values()];
 const links=[...page.querySelectorAll("[data-career-section]")];
 const headings=links.map(link=>document.getElementById(`career-${link.dataset.careerSection}`));
 const events=new AbortController(), {signal}=events;
 // A bookmark starts at readable content, but a normal landing still reveals the cards below the hero.
 let frame=0,current,finishVisible=scrollY>0;
 const canMove=()=>!reduced.matches&&!routeForcedColors.matches;
 const clamp=value=>Math.min(1,Math.max(0,value));
 function paint(item,progress,lift){
   item.progress=progress;
   const ease=1-Math.pow(1-progress,1.22);
   item.shift=Math.round(lift*(1-ease)*10)/10;
   item.opacity=0.12+0.88*ease;
   // Nested cards already move and fade with their parent. Apply only the remainder.
   const y=`${(item.shift-(item.parent?.shift??0)).toFixed(1)}px`;
   const alpha=clamp(item.opacity/(item.parent?.opacity??1)).toFixed(3);
   const style=item.node.style;
   if(style.getPropertyValue("--career-card-y")!==y)style.setProperty("--career-card-y",y);
   if(style.getPropertyValue("--career-card-opacity")!==alpha)style.setProperty("--career-card-opacity",alpha);
 }
 function update(){
   frame=0;
   const safeTop=parseFloat(getComputedStyle(root).scrollPaddingTop)||0;
   const view=Math.max(1,root.clientHeight-safeTop);
   const readingLine=safeTop+Math.min(72,view*.14);
   let index=0;
   for(let i=1;i<headings.length&&headings[i].getBoundingClientRect().top<=readingLine;i++)index=i;
   const atBottom=scrollY>0&&scrollY+root.clientHeight>=root.scrollHeight-1;
   // On tall viewports the footer can stop the last heading short of the reading line.
   if(atBottom)index=headings.length-1;
   if(index!==current){
     links[current]?.removeAttribute("aria-current");
     links[index].setAttribute("aria-current","location");
     current=index;
   }
   if(!canMove())return;
   // Measure the unshifted layout; neither the reveal nor the hover may feed back into it.
   const positions=items.map(item=>item.owner&&!item.owner.open?null:
     item.anchor.getBoundingClientRect().top-(item.anchor===item.node?item.shift:(item.parent?.shift??0)));
   const start=safeTop+view*.98, distance=view*.44, lift=Math.min(80,view*.14);
   positions.forEach((y,i)=>{
     if(y===null)return;
     const item=items[i];
     const progress=(finishVisible||atBottom)&&y<root.clientHeight?1:Math.max(item.progress,clamp((start-y)/distance));
     // Once revealed, keep the card legible when the reader scrolls back up.
     paint(item,progress,lift);
     if(!item.cover)return;
     const edge=Math.round(113*clamp((y-safeTop-view*.36)/(view*.51)));
     if(edge!==item.edge){item.cover.style.setProperty("--career-art-edge",`${edge}%`);item.edge=edge;}
   });
   finishVisible=false;
 }
 function schedule(){if(!frame)frame=requestAnimationFrame(update);}
 function changeMotion(){
   if(!canMove())for(const item of items){
     item.node.style.removeProperty("--career-card-y");
     item.node.style.removeProperty("--career-card-opacity");
     item.progress=item.shift=0;
     item.opacity=1;
   }
   // Leave already readable content unchanged when motion is re-enabled.
   finishVisible=true;
   schedule();
 }
 window.addEventListener("scroll",schedule,{passive:true,signal});
 window.addEventListener("resize",schedule,{signal});
 reduced.addEventListener("change",changeMotion,{signal});
 routeForcedColors.addEventListener("change",changeMotion,{signal});
 page.addEventListener("toggle",schedule,{capture:true,signal});
 page.addEventListener("focusin",event=>{
   const item=cards.get(event.target.closest(selector));
   if(!item||!canMove())return;
   if(item.parent)paint(item.parent,1,0);
   paint(item,1,0);
   schedule();
 },{signal});
 const size=typeof ResizeObserver==="function"?new ResizeObserver(schedule):null;
 size?.observe(page);
 update();
 return ()=>{events.abort();cancelAnimationFrame(frame);size?.disconnect();};
}
function syncTop(){
 if(!topSlot)return;
 const {clientWidth:width,clientHeight:height}=document.documentElement;
 const slot=topSlot.getBoundingClientRect();
 const footerBottom=foot.parentElement.getBoundingClientRect().bottom;
 // Stop floating at the slot's exact height, even when the footer is short.
 const bottom=Math.min(Math.max(16,width*.03),34,footerBottom-slot.bottom-2);
 const distance=slot.bottom-(height-bottom);
 const floating=window.innerWidth>=760&&window.scrollY>=400&&distance>0;
 if(floating){
   const edge=Math.min(Math.max(16,width*.03),40);
   const dock=width-slot.right;
   const near=reduced.matches?1:Math.max(0,1-distance/144);
   const progress=near*near*(3-2*near);
   topSlot.style.setProperty("--float-right",`${edge+(dock-edge)*progress}px`);
   topSlot.style.setProperty("--float-bottom",`${bottom}px`);
 }else if(topSlot.hasAttribute("data-floating")&&slot.bottom>height&&document.activeElement===topSlot.firstElementChild){
   main.focus({preventScroll:true});
 }
 topSlot.toggleAttribute("data-floating",floating);
}
// One controller lets the nearest entrance finish a gesture without taking over native scrolling.
function mountHomeAlignment(sections,header,still){
 const events=new AbortController(), {signal}=events, passive={passive:true,signal};
 const nativeEnd="onscrollend" in document, root=document.documentElement;
 let lastY=scrollY, origin=null, inputTime=0, moved=false, touching=false, timer=0, frame=0;
 function arm(){
   if(!still()){
     if(!moved)origin=lastY;
     inputTime=performance.now();
   }
 }
 function reset(){origin=null;moved=false;clearTimeout(timer);}
 function interrupt(){cancelAnimationFrame(frame);frame=0;}
 function defer(delay){clearTimeout(timer);timer=setTimeout(settle,delay);}
 function glide(from,to,distance){
   const start=performance.now(), duration=Math.min(490,235+1.45*distance);
   function tick(now){
     if(still()){interrupt();return;}
     const t=Math.min(1,(now-start)/duration);
     const ease=t*t*t*(10+t*(-15+6*t));
     window.scrollTo({top:t===1?to:from+(to-from)*ease,behavior:"instant"});
     frame=t<1?requestAnimationFrame(tick):0;
   }
   frame=requestAnimationFrame(tick);
 }
 function settle(){
   if(touching)return;
   const quietFor=performance.now()-inputTime;
   if(moved&&quietFor<80){defer(80-quietFor);return;}
   const from=origin, arrived=moved;
   reset();
   if(!arrived||still())return;
   const y=scrollY, last=root.scrollHeight-root.clientHeight;
   let nearest=null;
   for(const section of sections){
     const target=Math.round(y+section.getBoundingClientRect().top), distance=Math.abs(target-y);
     if(target<0||target>last||distance<=1||(nearest&&distance>=nearest.distance))continue;
     const range=Math.min(132,root.clientHeight*.17)+(y<target?Math.min(48,header.offsetHeight*.6):0);
     // Do not noticeably reverse a gesture that has already passed the entrance.
     if((target-from)*(target-y)<0&&distance>42)continue;
     if(distance<=range&&distance+1<Math.abs(target-from))nearest={target,distance};
   }
   if(nearest)glide(y,nearest.target,nearest.distance);
 }
 addEventListener("wheel",event=>{
   interrupt();
   if(!event.ctrlKey&&!event.shiftKey&&Math.abs(event.deltaY)>Math.abs(event.deltaX))arm();
   else reset();
 },passive);
 addEventListener("keydown",event=>{
   if(event.defaultPrevented||event.ctrlKey||event.altKey||event.metaKey)return;
   if(event.target.closest?.('input,textarea,select,[contenteditable]'))return;
   interrupt();
   if(["ArrowUp","ArrowDown","PageUp","PageDown"].includes(event.key)||
     event.key===" "&&!event.target.closest?.('button,summary'))arm();
   else reset();
 },{signal});
 addEventListener("pointerdown",()=>{interrupt();reset();},passive);
 for(const kind of ["touchstart","touchmove"]){
   addEventListener(kind,event=>{
     touching=event.touches.length>0;
     if(event.touches.length===1)arm();
     else reset();
   },passive);
 }
 for(const kind of ["touchend","touchcancel"]){
   addEventListener(kind,event=>{
     touching=event.touches.length>0;
     if(!touching&&moved)defer(170);
   },passive);
 }
 addEventListener("scroll",()=>{
   // A compositor scroll can update scrollY before the wheel event reaches this listener.
   lastY=scrollY;
   if(origin===null)return;
   if(!moved&&performance.now()-inputTime>350){reset();return;}
   moved=true;
   // An event after scrollend means the gesture has resumed; wait for the new end.
   if(nativeEnd)clearTimeout(timer);
   else defer(170);
 },passive);
 addEventListener("resize",()=>{interrupt();reset();},passive);
 if(nativeEnd)document.addEventListener("scrollend",settle,{signal});
 return ()=>{events.abort();reset();interrupt();};
}
function mountHomeMotion(hero, works, notebook){
 const root=document.documentElement, header=head.parentElement;
 const typing=node=>({node,letters:[...node.querySelectorAll(".type-letter")]});
 const workHead=works.querySelector(".section-head");
 const title=typing(works.querySelector("#more")), button=typing(works.querySelector(".work-all"));
 const toBlock=node=>({node,ink:node.querySelector(".type-glyphs"),last:-1});
 const blocks=[...hero.querySelectorAll(".type-shift")].map(toBlock);
 const workBlocks=[...workHead.querySelectorAll(".type-shift")].map(toBlock);
 const rail=works.querySelector(".work-rail"), cardBlocks=[...rail.querySelectorAll(".card-copy .type-shift")].map(toBlock);
 const allBlocks=[...blocks,...workBlocks,...cardBlocks];
 let railWidth=0;
 const noteType=[...notebook.querySelector(".home-notes-copy").children].map(typing);
 const bookEntry=notebook.querySelector(".home-notebook-entry");
 const forced=matchMedia("(forced-colors:active)");
 const glyphs=["痕 迹 岔 路 光 影", "tr ac es cr os s", "あ と み ち ひ か り"][state.locale].split(" ");
 const glyphWidth=state.locale===1 ? .6 : 1;
 const clamp=(n,min,max)=>Math.min(max,Math.max(min,n));
 let frame=0, viewport=0, split=0, worksEnd=0, workHeadTop=0, workHeadHeight=0, notesTop=0, notesStart=0, exitStart=0, bookStart=0, bookEnd=1, headerSize=0, streetTravel=0, slide=0, narrow=false;
 let start=0,end=1,entryStart=0,entryEnd=1,navEnd=1,scrollable=true;
 const still=()=>reduced.matches||forced.matches||!scrollable;
 function restore(block){
   if(block.last===-1)return;
   block.last=-1;block.node.removeAttribute("data-shuffling");block.ink.replaceChildren();
 }
 function type({node,letters},progress){
   const count=Math.floor(progress*letters.length);
   if(+node.dataset.typed===count)return;
   node.dataset.typed=count;
   node.toggleAttribute("data-keying",count<letters.length);
   letters.forEach((char,i)=>{
     char.toggleAttribute("data-pending",i>=count);
     char.toggleAttribute("data-type-cursor",i===count&&progress>0);
   });
 }
 function measure(block){
   const {node,ink}=block, box=node.getBoundingClientRect(), size=parseFloat(getComputedStyle(ink).fontSize);
   block.units=clamp(box.width/size,1,64);
   const line=parseFloat(getComputedStyle(node).lineHeight)||parseFloat(getComputedStyle(node).fontSize)*1.25;
   block.rows=clamp(Math.round(box.height/line),1,4);
 }
 function write(block,index,beat){
   if(block.last===beat)return;
   let seed=Math.imul(index+11,0x281e239b)^Math.imul(beat+3,0xf14316c3);
   const random=n=>{seed^=seed<<13;seed^=seed>>>17;seed^=seed<<5;return (seed>>>0)%n;};
   let out="";
   for(let row=0;row<block.rows;row++){
     let room=block.units-.06, color=random(5);
     out+='<span class="type-line">';
     while(room>=glyphWidth){
       const word=glyphs[random(glyphs.length)].slice(0,Math.floor(room/glyphWidth));
       out+=`<span data-ink="${color}">${word}</span>`;
       room-=word.length*glyphWidth;
       color=(color+1+random(4))%5;
       if(room>3&&random(5)===0){out+=" ";room-=.6;}
     }
     out+='</span>';
   }
   block.ink.innerHTML=out;
   block.node.setAttribute("data-shuffling", "");
   block.last=beat;
 }
 function queue(){if(!frame)frame=requestAnimationFrame(paint);}
 function paint(){
   frame=0;
   const y=Math.max(0,scrollY), railX=rail.scrollLeft;
   const entry=clamp((y-entryStart)/(entryEnd-entryStart),0,1);
   // On short sections the page cannot scroll far enough for the boundary to reach the header.
   // Blend as the works fill the viewport, and keep the same gradient fade below the navigation.
   const blend=clamp((y-entryStart)/(navEnd-entryStart),0,1);
   const belowWorks=clamp((y-worksEnd+headerSize)/Math.max(1,headerSize),0,1);
   const smoothstep=t=>t*t*(3-2*t);
   header.style.setProperty("--nav-work",`${(100*smoothstep(blend)*(1-belowWorks)).toFixed(2)}%`);
   const noteIn=smoothstep(clamp((y-notesTop+headerSize)/Math.max(1,headerSize),0,1));
   header.style.setProperty("--nav-notes",`${(100*noteIn).toFixed(2)}%`);
   // Let the actual work texture show through when it has reached the screen edge.
   // Bring the veil back if the work heading approaches the navigation on a short screen.
   const enters=clamp((y-split+headerSize)/Math.max(1,headerSize),0,1);
   const overlaps=clamp((y-workHeadTop+headerSize+8)/8,0,1);
   const veil=1-smoothstep(enters)*(1-smoothstep(overlaps))*(1-smoothstep(belowWorks));
   header.style.setProperty("--nav-veil",veil.toFixed(3));
   if(still())return;
   const mixed=y>start&&y<end;
   const beat=Math.floor(y/19);
   blocks.forEach((block,i)=>{
     if(mixed)write(block,i,beat);
     else restore(block);
   });
   hero.style.setProperty("--copy-drift",`${-y*(narrow?.37:.49)}px`);
   hero.style.setProperty("--street-drift",`${Math.min(y*(narrow?.36:.49),streetTravel)}px`);
   hero.style.setProperty("--feature-drift",`${-y*(narrow?.12:.18)}px`);
   // The outgoing rail lingers as the book lifts toward the shared boundary.
   const exit=clamp((y-exitStart)/Math.max(1,notesTop-exitStart),0,1);
   const headLag=Math.min(76,viewport*.13)*smoothstep(clamp(exit/.46,0,1));
   const railLag=Math.min(208,viewport*.30)*smoothstep(clamp(exit/.74,0,1));
   works.style.setProperty("--work-head-lag",`${headLag.toFixed(2)}px`);
   works.style.setProperty("--work-depart",`${railLag.toFixed(2)}px`);
   works.style.setProperty("--work-drift",`${clamp((y-split+viewport*.63)*.68,-240,240)-195*exit}px`);
   works.style.setProperty("--work-slide",`${slide*(1-entry)**2}px`);
   type(title,clamp((entry-.04)/.69,0,1));
   type(button,clamp((entry-.22)/.75,0,1));
   const mixingWorks=exit>.025&&exit<1;
   const workMixed=mixingWorks&&workHeadTop+workHeadHeight+headLag-y>headerSize;
   workBlocks.forEach((block,i)=>{
     if(workMixed)write(block,blocks.length+i,beat);
     else restore(block);
   });
   cardBlocks.forEach((block,i)=>{
     // Skip clipped rail text and copy that has already passed the sticky header.
     const {left,right,top,bottom}=block;
     if(mixingWorks&&right>railX&&left<railX+railWidth&&bottom+railLag-y>headerSize&&top+railLag-y<viewport){
       write(block,blocks.length+workBlocks.length+i,beat);
     }else restore(block);
   });
   const noteProgress=clamp((y-notesStart)/Math.max(1,Math.round(notesTop)-notesStart),0,1);
   notebook.style.setProperty("--notes-drift",`${-105+210*exit}px`);
   noteType.forEach((block,i)=>{
     const begin=.085+i*.19, end=[.51,.81,1][i];
     const progress=clamp((noteProgress-begin)/(end-begin),0,1);
     type(block,progress>0?Math.max(progress,1/block.letters.length):0);
     if(i===2)notebook.style.setProperty("--notes-action-in",smoothstep(clamp(progress*3,0,1)).toFixed(3));
   });
   const bookProgress=clamp((y-bookStart)/(bookEnd-bookStart),0,1);
   const unfold=1-smoothstep(bookProgress);
   notebook.style.setProperty("--book-angle",`${(74*unfold).toFixed(2)}deg`);
   notebook.style.setProperty("--book-x",`${((narrow?22:74)*unfold).toFixed(2)}px`);
   notebook.style.setProperty("--book-y",`${(-Math.min(narrow?92:155,viewport*.24)*unfold).toFixed(2)}px`);
   notebook.style.setProperty("--book-opacity",smoothstep(clamp(bookProgress*2.5,0,1)).toFixed(3));
 }
 function layout(){
   cancelAnimationFrame(frame);frame=0;
   headerSize=header.offsetHeight;
   const value=`${headerSize}px`;
   if(root.style.getPropertyValue("--home-head")!==value)root.style.setProperty("--home-head",value);
   viewport=root.clientHeight;
   const reach=Math.max(0,root.scrollHeight-viewport);
   scrollable=reach>1;
   const workBox=works.getBoundingClientRect();
   split=workBox.top+scrollY;
   worksEnd=split+workBox.height;
   const headBox=workHead.getBoundingClientRect();
   workHeadTop=headBox.top+scrollY-(parseFloat(works.style.getPropertyValue("--work-head-lag"))||0);
   workHeadHeight=headBox.height;
   notesTop=notebook.getBoundingClientRect().top+scrollY;
   exitStart=Math.max(split,notesTop-viewport);
   notesStart=notesTop-clamp(viewport*.74,175,800);
   const bookTop=bookEntry.getBoundingClientRect().top+scrollY;
   bookStart=bookTop-viewport*1.1;
   bookEnd=Math.max(Math.round(notesTop),bookTop-viewport*.54,bookStart+95);
   entryStart=clamp(split-viewport,0,Math.max(0,reach-1));
   entryEnd=Math.max(entryStart+1,Math.min(reach,Math.max(entryStart+145,Math.round(split))));
   navEnd=Math.max(entryStart+1,Math.min(reach,entryStart+Math.max(150,(entryEnd-entryStart)*.62)));
   slide=clamp(root.clientWidth*.23,104,385);
   narrow=root.clientWidth<=720;
   streetTravel=(split-headerSize)*(narrow?.31:.48);
   start=clamp(Math.min(viewport*.09,split-viewport*.9),16,Math.max(16,reach*.14));
   end=Math.max(start+1,Math.min(reach*.88,Math.max(start+145,split-viewport*.42)));
   allBlocks.forEach(restore);
   if(still()){
     ["--copy-drift","--street-drift","--feature-drift"].forEach(name=>hero.style.removeProperty(name));
     ["--work-drift","--work-slide","--work-head-lag","--work-depart"].forEach(name=>works.style.removeProperty(name));
     ["--notes-drift","--notes-action-in","--book-angle","--book-x","--book-y","--book-opacity"].forEach(name=>notebook.style.removeProperty(name));
     type(title,1);type(button,1);noteType.forEach(block=>type(block,1));
   }else{
     const railBox=rail.getBoundingClientRect(), railX=rail.scrollLeft;
     const offsetY=scrollY-(parseFloat(works.style.getPropertyValue("--work-depart"))||0);
     railWidth=rail.clientWidth;
     allBlocks.forEach(measure);
     cardBlocks.forEach(block=>{
       const {left,right,top,bottom}=block.node.getBoundingClientRect();
       Object.assign(block,{left:left-railBox.left+railX,right:right-railBox.left+railX,top:top+offsetY,bottom:bottom+offsetY});
     });
   }
   paint();
 }
 const sizes=typeof ResizeObserver==="function"?new ResizeObserver(layout):null;
 [header,hero,works,rail,notebook,foot].filter(Boolean).forEach(node=>sizes?.observe(node));
 addEventListener("scroll",queue,{passive:true});
 rail.addEventListener("scroll",queue,{passive:true});
 addEventListener("resize",layout);
 reduced.addEventListener("change",layout);
 forced.addEventListener("change",layout);
 layout();
 const stopAlignment=mountHomeAlignment([works,notebook],header,still);
 return {stop(){
   stopAlignment();sizes?.disconnect();cancelAnimationFrame(frame);
   removeEventListener("scroll",queue);removeEventListener("resize",layout);
   reduced.removeEventListener("change",layout);forced.removeEventListener("change",layout);
   rail.removeEventListener("scroll",queue);
   allBlocks.forEach(restore);
   root.style.removeProperty("--home-head");
   ["--nav-work","--nav-notes","--nav-veil"].forEach(name=>header.style.removeProperty(name));
 }};
}
function goTop(){main.focus({preventScroll:true});window.scrollTo({top:0,behavior:smooth()});}
// A transition owns only the two elements it names. Clear them synchronously before
// another navigation can snapshot the same DOM, including a Back to the rendered hash.
function clearRouteTransition(job){
 if(activeTransition!==job)return;
 activeTransition=null;
 for(const art of job.covers)art.style.removeProperty("view-transition-name");
}
function stopRouteTransition(){
 const job=activeTransition;
 if(!job)return;
 clearRouteTransition(job);
 job.transition?.skipTransition();
}
function inViewport(art){
 if(!art?.isConnected||!art.getClientRects().length||getComputedStyle(art).visibility!=="visible")return false;
 const {top,right,bottom,left}=art.getBoundingClientRect(), viewport=document.documentElement;
 return bottom>0&&right>0&&top<viewport.clientHeight&&left<viewport.clientWidth;
}
function visibleCaseSource(origin,id){
 const art=origin?.art;
 if(!art||origin.scene||art.parentElement?.dataset.projectCard!==id||!inViewport(art))return false;
 const rail=art.closest(".work-rail");
 if(!rail)return true;
 const box=rail.getBoundingClientRect(), rect=art.getBoundingClientRect(), viewport=document.documentElement;
 const left=box.left+rail.clientLeft, top=box.top+rail.clientTop;
 return Math.min(viewport.clientWidth,left+rail.clientWidth,rect.right)>Math.max(0,left,rect.left)&&
   Math.min(viewport.clientHeight,top+rail.clientHeight,rect.bottom)>Math.max(0,top,rect.top);
}
function navigate(origin){
 const hash=location.hash;
 stopRouteTransition();
 stopNotesModeMotion();
 if(hash===lastHash)return;
 const next=route(), different=next.path!==state.path;
 // Close top-layer sheets before a route snapshot. Leave listeners mounted until replacement.
 riskMount?.releaseSheet();
 caseMount?.releaseSheet();
 const enteringRisk=next.page==="project"&&next.id===riskProject;
 const scene=enteringRisk&&origin?.scene===true;
 const enteringCase=next.page==="project"&&typeof studioCases[next.id]==="function";
 const leavingCase=state.page==="project"&&typeof studioCases[state.id]==="function";
 if(!different||reduced.matches||routeForcedColors.matches||typeof document.startViewTransition!=="function"){
   render(true,scene,origin?.careerJump);return;
 }
 const id=next.page==="project"?next.id:state.page==="project"?state.id:null;
 const standardArt=()=>id&&main.querySelector(`[data-project-hero="${id}"]>.art, [data-project-card="${id}"]:not(li[hidden] *)>.art`);
 // A risk cover never searches for a substitute, on entry or on return. The
 // projects grid/rail may not even show the same illustration or be on-screen.
 const old=enteringRisk?(inViewport(origin?.art)?origin.art:null):
   enteringCase?(visibleCaseSource(origin,id)?origin.art:null):
   leavingCase||id===riskProject?null:(origin?.art??standardArt());
 const job={covers:[],transition:null};
 const name=art=>{if(art){art.style.viewTransitionName="project-cover";job.covers.push(art);}};
 activeTransition=job;
 name(old);
 try{
   job.transition=document.startViewTransition(()=>{
     if(activeTransition!==job)return;
     if(location.hash!==hash){stopRouteTransition();return;}
     render(true,scene);
     if(enteringRisk){
       if(!old)return;
       const art=main.querySelector(`.risk-overview-art[data-project-hero="${riskProject}"][data-risk-art="${scene?"street":"card"}"]`);
       if(inViewport(art))name(art);
       else job.transition?.skipTransition();
     }else if(enteringCase){
       if(!old)return;
       const art=main.querySelector(`.case-cover[data-project-hero="${id}"]`);
       if(inViewport(art))name(art);
       else job.transition?.skipTransition();
     }else if(!leavingCase&&id!==riskProject)name(standardArt());
   });
 }catch{
   clearRouteTransition(job);
   if(location.hash===hash&&hash!==lastHash)render(true,scene);
   return;
 }
 job.transition.ready.catch(()=>{});
 job.transition.finished.then(()=>clearRouteTransition(job),()=>clearRouteTransition(job));
}
function refreshLanguageLinks(){head.querySelectorAll(".language-link").forEach((a,i)=>{a.href=url(state.path,params(),i);});}
function render(move=false,scene=false,careerJump=false){
 const next=route(), firstRender=!state, changed=firstRender||next.path!==state.path, localeChanged=state&&next.locale!==state.locale;
 if(next.legacyAbout)history.replaceState(history.state,"",url("career",{section:next.careerSection},next.locale));
 next.riskScene=next.page==="project"&&next.id===riskProject&&(changed?scene:state.riskScene);
 // Keep the filters, live status and cover observers mounted on same-page filter changes.
 if(!changed&&!localeChanged&&next.page==="projects"){
   const filterChanged=next.filter!==state.filter;
   state=next;lastHash=location.hash;lastFilter=state.filter;
   if(filterChanged){refreshLanguageLinks();updateProjectFilter();syncTop();}
   return;
 }
 if(!changed&&!localeChanged&&next.page==="career"){
   state=next;lastHash=location.hash;
   refreshLanguageLinks();
   if(next.careerSection)goCareerSection(next.careerSection,careerJump);
   else{stopCareerJump?.();window.scrollTo({top:0,behavior:"instant"});}
   syncTop();return;
 }
 stopNotesModeMotion();
 notesReader?.stop();notesReader=null;
 workRail?.stop();workRail=null;
 stopWorkCovers?.();stopWorkCovers=null;
 homeMotion?.stop();homeMotion=null;
 stopNotebook?.();stopNotebook=null;
 stopCareerJump?.();
 stopCareer?.();stopCareer=null;
 riskMount?.dispose();riskMount=null;
 caseMount?.dispose();caseMount=null;
 state=next; lastHash=location.hash; if(state.page==="notes")lastNotes=noteParams(); if(state.page==="projects")lastFilter=state.filter;
 document.documentElement.lang=locales[state.locale];document.documentElement.dataset.surface="pine";
 document.documentElement.classList.toggle("studio-home",state.page==="home");
 document.documentElement.classList.toggle("studio-projects",state.page==="projects");
 document.documentElement.classList.toggle("studio-career",state.page==="career");
 const onNotes=state.page==="notes"||state.page==="note";
 document.documentElement.classList.toggle("studio-notes",onNotes);
 const themeVar=onNotes?"--notebook-bg":state.page==="career"?"--career-paper":"";
 document.querySelector('meta[name="theme-color"]').content=themeVar?getComputedStyle(document.documentElement).getPropertyValue(themeVar).trim():"#142d25";
 if(changed||localeChanged)navMarkup();
 else refreshLanguageLinks();
 const p=projectById(state.id), n=noteById.get(state.id);
 const caseRecord=state.page==="project"&&typeof studioCases[p?.id]==="function"?studioCaseRecord(p.id):null;
 const pages={home,projects:projectsPage,notes:notesPage,project:p?()=>caseRecord?studioCasePage(p,caseRecord):projectPage(p,state.riskScene):null,note:n?()=>notePage(n):null,career};
 main.innerHTML=Object.hasOwn(pages,state.page)&&pages[state.page]?pages[state.page]():`<div class="page">${title(t("unknown"))}${quiet("home",t("home"))}</div>`;
 const pageTitle=({home:copy.title,projects:copy.projects,notes:copy.notes,project:p?.title,note:n?.title,career:copy.career})[state.page];
 const name=pick(copy.name);
 document.title=state.page==="career"?`${name} · ${pick(copy.career)}`:`${pick(pageTitle||copy.unknown)} · ${name}`;
 const works=main.querySelector(".work-rail"), reader=main.querySelector(".notes-reader"), notebook=main.querySelector(".home-notes");
 if(notebook)stopNotebook=mountHomeNotebook(notebook);
 if(works){homeMotion=mountHomeMotion(main.querySelector(".hero"),main.querySelector(".things"),notebook);workRail=mountWorkRail(works);}
 const workCards=main.querySelector(".work-cards");
 if(workCards)stopWorkCovers=mountWorkCovers(workCards);
 if(reader)notesReader=mountNotesReader(reader);
 const risk=main.querySelector(".risk-case");
 if(risk)riskMount=mountRiskCase(risk,riskCaseCopy[state.locale]);
 if(caseRecord)caseMount=mountStudioCase(main.querySelector("[data-studio-case]"),caseRecord);
 if(pendingFocus){(document.querySelector(pendingFocus)||main).focus({preventScroll:true});pendingFocus=null;}
 else if(move&&changed){window.scrollTo({top:0,behavior:"instant"});main.focus({preventScroll:true});}
 else if(localeChanged){document.querySelector("#language summary").focus({preventScroll:true});}
 if(state.page==="career"){
   if(state.careerSection)goCareerSection(state.careerSection);
   stopCareer=mountCareerMotion();
 }
 if(reader){
   const chapter=state.mode==="notebook"?(state.day||state.requestedMonth?state.month:""):(state.topic!=="all"?state.topic:"");
   if(chapter)notesReader.go(chapter,{day:state.day,entry:state.entry,focus:!!state.entry&&!localeChanged});
 }
 syncTop();
}
function selectState(path,opts,focus){pendingFocus=focus;const target=url(path,opts);if(target===location.hash){pendingFocus=null;return;}stopRouteTransition();history.replaceState(null,"",target);render();}
document.addEventListener("click",e=>{
 const summary=e.target.closest("summary");
 const pop=e.target.closest(".pop");document.querySelectorAll(".pop[open]").forEach(d=>{if(d!==pop)d.open=false;});
 if(summary)return;
 const a=e.target.closest(".pop a");if(a&&!e.ctrlKey&&!e.metaKey&&!e.shiftKey&&!e.altKey){const owner=a.closest(".pop");owner.open=false;owner.querySelector("summary").focus({preventScroll:true});}
 const useHere=!e.defaultPrevented&&!e.ctrlKey&&!e.metaKey&&!e.altKey&&!e.shiftKey;
 const careerLink=e.target.closest("a[data-career-section]");
 if(careerLink&&useHere&&e.button===0){
   e.preventDefault();
   const key=careerLink.dataset.careerSection;
   if(careerLink.hash!==location.hash){history.pushState(null,"",careerLink.hash);navigate({careerJump:true});}
   else goCareerSection(key,true);
   document.getElementById(`career-${key}`)?.focus({preventScroll:true});
   return;
 }
 const coverLink=e.target.closest("a[data-project-card], a.hero-project");
 if(coverLink&&useHere&&e.button===0&&main.contains(coverLink)&&
     (!coverLink.target||coverLink.target==="_self")&&!coverLink.hasAttribute("download")&&
     coverLink.getAttribute("href")?.startsWith("#project/")&&coverLink.hash!==location.hash){
   const scene=coverLink.matches(".hero-project");
   const art=scene?coverLink.closest(".hero")?.querySelector(".hero-scene>.art"):coverLink.querySelector(":scope > .art");
   // Carry this exact click into navigation rather than waiting on a hashchange
   // that could belong to a later history traversal or a different link.
   e.preventDefault();
   history.pushState(null,"",coverLink.hash);
   navigate({art,scene});
   return;
 }
 const homeNote=e.target.closest(".home-notes a[data-note-month]");
 if(homeNote&&useHere)lastNotes={month:homeNote.dataset.noteMonth};
 const noteLink=e.target.closest(".note-preview h3 a");
 if(noteLink&&useHere){
   const key=noteLink.closest("[data-reading-key]")?.dataset.readingKey, entry=noteLink.closest("[data-note-entry]").dataset.noteEntry;
   if(key)lastNotes=noteParams(state.mode==="topics"?{...state,topic:key,entry}:{...state,month:key,requestedMonth:key,day:key===state.month?state.day:"",entry});
 }
 const bookmark=e.target.closest("a[data-reading-link]");
 if(bookmark&&useHere&&e.button===0){
   e.preventDefault();
   stopNotesModeMotion();
   if(state.day||state.entry){state.day="";state.entry="";rememberReading();}
   notesReader?.go(bookmark.dataset.readingLink,{behavior:smooth(),focus:true});
   return;
 }
 const b=e.target.closest("button");if(!b)return;
 if(b.getAttribute("aria-disabled")==="true")return;
 const d=b.dataset;
 if(d.workStep)workRail?.step(Number(d.workStep));
 if(d.top!==undefined)goTop();
 if(d.filter)selectState("projects",{filter:d.filter==="all"?"":d.filter});
 if(d.mode)switchNotesMode(d.mode);
 if(b.matches(".notes-chapter-toggle")){
   const rest=document.getElementById(b.getAttribute("aria-controls"));
   if(rest){rest.inert=!rest.inert;b.setAttribute("aria-expanded",String(!rest.inert));}
 }
 if(d.jump){const dest=document.getElementById(d.jump);dest.focus({preventScroll:true});dest.scrollIntoView({block:"start",behavior:smooth()});}
});
document.addEventListener("keydown",e=>{if(e.key!=="Escape")return;const open=document.querySelector(".pop[open]");if(open){open.open=false;open.querySelector("summary").focus();}});
document.getElementById("skip").addEventListener("click",e=>{e.preventDefault();main.focus({preventScroll:true});main.scrollIntoView();});
addEventListener("hashchange",event=>{
 // A queued event can describe a hash that has already been replaced, e.g.
 // when Back is followed by another activation before its event is delivered.
 if(!event.newURL||new URL(event.newURL).hash===location.hash)navigate();
});
addEventListener("resize",()=>{workRail?.sync();syncTop();});
addEventListener("scroll",syncTop,{passive:true});
reduced.addEventListener("change",syncTop);
reduced.addEventListener("change",stopNotesModeMotion);
routeForcedColors.addEventListener("change",stopNotesModeMotion);
if(typeof ResizeObserver==="function")new ResizeObserver(syncTop).observe(document.body);
render();
