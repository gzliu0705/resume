/* The shell owns navigation and motion; case modules own evidence and examples. */
const studioCases=Object.create(null);
const studioCaseCopy=[
 {eyebrow:'项目案例',impact:'项目成效',synthetic:'虚构示例',open:'看它怎么做',close:'收起演示',prev:'上一步',next:'下一步',notes:'查看技术细节',back:'返回',progress:(i,n)=>`第 ${i} 步 / 共 ${n} 步`},
 {eyebrow:'Case study',impact:'Project outcome',synthetic:'Fictional example',open:'See how it works',close:'Close walkthrough',prev:'Previous',next:'Next',notes:'Explore the technical details',back:'Back',progress:(i,n)=>`Step ${i} of ${n}`},
 {eyebrow:'事例紹介',impact:'プロジェクトの成果',synthetic:'架空の例',open:'手順を見る',close:'手順を閉じる',prev:'前へ',next:'次へ',notes:'技術の詳細を見る',back:'戻る',progress:(i,n)=>`ステップ ${i} / ${n}`},
];

function studioCaseRecord(id){
 const formatters=new Map();
 const number=(value,options)=>{
   const key=JSON.stringify(options)||'';
   if(!formatters.has(key))formatters.set(key,new Intl.NumberFormat(locales[state.locale],options));
   return formatters.get(key).format(value);
 };
 const lang=locales[state.locale], dates=new Map();
 const date=(iso,short=false)=>{
   // Keep the English technical walkthrough’s date keys in ISO form.
   if(lang==='en')return short?iso.slice(5):iso;
   if(!dates.has(short))dates.set(short,new Intl.DateTimeFormat(lang,{timeZone:'UTC',month:'long',day:'numeric',...(!short&&{year:'numeric'})}));
   return dates.get(short).format(new Date(iso));
 };
 return studioCases[id]({locale:state.locale,e:escapeHTML,number,date});
}

function studioCasePage(project,data){
 const e=escapeHTML, c=studioCaseCopy[state.locale];
 const sections=(entries,prefix,heading)=>entries.map(({title,text,html},i)=>`<section class="case-section" aria-labelledby="${prefix}-${i}"><${heading} id="${prefix}-${i}">${e(title)}</${heading}>${text?`<p>${e(text)}</p>`:''}${html||''}</section>`).join('');
 const action=(attrs,label,dir=1,secondary=false)=>`<button type="button" class="case-action${secondary?' case-action-secondary':''}" ${attrs}><span>${e(label)}</span><span class="case-action-arrow" aria-hidden="true">${workArrow(dir)}</span></button>`;
 const noteTrigger='aria-haspopup="dialog" aria-controls="studio-case-sheet"';
 const related=(project.related||[]).map(projectById).filter(Boolean);
 return `<article class="page studio-case" data-studio-case="${e(project.id)}">
   ${backProjects()}
   <div class="case-overview">
     <div class="case-cover" data-project-hero="${e(project.id)}" aria-hidden="true">${art(project)}</div>
     <div class="case-intro">${title(localized(project.title),'',c.eyebrow)}<p>${e(data.lede)}</p></div>
     <aside class="case-impact" aria-labelledby="case-impact-title"><p class="case-kicker">${c.impact}</p><h2 id="case-impact-title">${e(data.impact.title)}</h2><p>${e(data.impact.text)}</p></aside>
   </div>
   <div class="case-demo">
     <section class="case-example" aria-labelledby="case-example-title"><p class="case-kicker">${c.synthetic}</p><h2 id="case-example-title">${e(data.example.title)}</h2>${data.example.html||''}${action('data-case-open aria-expanded="false" aria-controls="case-guide"',c.open)}</section>
     <div class="case-guide-shell"><div class="case-guide-clip">
       <section class="case-guide" id="case-guide" aria-labelledby="case-step-title" inert>
         <header class="case-guide-head"><p class="case-kicker" id="case-step-progress" data-case-progress>${c.progress(1,data.steps.length)}</p><button class="case-text-button" type="button" data-case-close>${c.close}</button></header>
         <div class="case-guide-scroll"><h2 id="case-step-title" data-case-heading tabindex="-1" aria-describedby="case-step-progress">${e(data.steps[0].title)}</h2>
         ${data.steps.map(({text,html},i)=>`<div class="case-step" data-case-step="${i+1}"${i?' hidden':''}>${text?`<p>${e(text)}</p>`:''}${html||''}</div>`).join('')}
         </div>
         <div class="case-nav">${action('data-case-prev hidden',c.prev,-1,true)}${action('data-case-next',c.next)}${action(`data-case-details hidden ${noteTrigger}`,c.notes)}</div>
       </section>
     </div></div>
   </div>
   <div class="case-body">
     ${sections(data.evidence,'case-evidence','h2')}
     ${action(`data-case-sheet-open ${noteTrigger}`,c.notes)}
     ${project.links?.length?`<section class="case-section"><h2>${t('sources')}</h2>${project.links.map(externalLink).join('')}</section>`:''}
     ${related.length?`<section class="case-section"><h2>${t('related')}</h2>${related.map(projectLink).join('')}</section>`:''}
   </div>
   <dialog class="case-sheet" id="studio-case-sheet" data-case-sheet aria-labelledby="case-sheet-title">
     <div class="case-sheet-frame">
       <header class="case-sheet-head"><h2 id="case-sheet-title" tabindex="-1" data-case-sheet-heading>${c.notes}</h2>${action('data-case-sheet-close',c.back,-1,true)}</header>
       <div class="case-sheet-scroll" data-case-sheet-scroll>${sections(data.notes,'case-note','h3')}</div>
     </div>
   </dialog>
 </article>`;
}

function mountStudioCase(root,data){
 const c=studioCaseCopy[state.locale];
 const q=selector=>root.querySelector(selector), all=selector=>[...root.querySelectorAll(selector)];
 const controller=new AbortController(), {signal}=controller;
 const demo=q('.case-demo'), shell=q('.case-guide-shell'), stage=q('.case-guide'), body=q('.case-guide-scroll');
 const opener=q('[data-case-open]'), heading=q('[data-case-heading]'), progress=q('[data-case-progress]');
 const steps=all('[data-case-step]'), previous=q('[data-case-prev]'), next=q('[data-case-next]'), details=q('[data-case-details]');
 const dialog=q('[data-case-sheet]'), sheetHeading=q('[data-case-sheet-heading]'), sheetBody=q('[data-case-sheet-scroll]');
 const html=document.documentElement;
 const canAnimate=()=>!reduced.matches&&!routeForcedColors.matches&&typeof root.animate==='function';
 const listen=(target,type,fn)=>target.addEventListener(type,fn,{signal});
 let open=false,index=0,returnTo=opener,revision=0,stepMotion=[];
 let savedPage=null,sheetInvoker=null,sheetMotion=null;

 function cancelSteps(){
   ++revision;
   stepMotion.forEach(animation=>animation.cancel());
   stepMotion=[];
 }
 function playStep(direction=1){
   cancelSteps();
   if(!open||!canAnimate())return;
   const active=steps[index];
   const effect=(node,frames,duration,delay=0)=>node.animate(frames,{duration,delay,easing:'cubic-bezier(.22,.72,.28,1)',fill:'backwards'});
   stepMotion.push(effect(active,[{opacity:.55,transform:`translateX(${direction*5}px)`},{opacity:1,transform:'none'}],195));
   active.querySelectorAll('[data-case-motion], [data-case-result]').forEach((node,i)=>{
     // Keep any SVG geometry transform set by the figure.
     const shift=node.namespaceURI==='http://www.w3.org/2000/svg'?{}:{transform:'translateY(5px)'};
     stepMotion.push(effect(node,[{opacity:.32,...shift},{opacity:1}],260,38*Math.min(i,5)));
   });
 }
 function reveal(node,block='nearest'){
   const rect=node.getBoundingClientRect(), top=document.querySelector('.studio-header')?.getBoundingClientRect().bottom||0;
   if(rect.top<Math.max(8,top)||rect.bottom>innerHeight-16)node.scrollIntoView({block,behavior:smooth()});
 }
 function focusStep(){
   const token=++revision;
   heading.focus({preventScroll:true});
   const land=()=>{
     if(open&&token===revision&&root.isConnected&&document.activeElement===heading)reveal(heading,'start');
   };
   const moves=[...demo.getAnimations(),...shell.getAnimations()].filter(animation=>animation.transitionProperty?.startsWith('grid-template'));
   if(moves.length)Promise.allSettled(moves.map(animation=>animation.finished)).then(land);
   else land();
 }
 function selectStep(value){
   if(!open||value<0||value>=steps.length)return;
   const direction=Math.sign(value-index)||1;
   index=value;
   steps.forEach((step,i)=>{step.hidden=i!==index;});
   heading.textContent=data.steps[index].title;
   progress.textContent=c.progress(index+1,steps.length);
   previous.hidden=index===0;
   next.hidden=index===steps.length-1;
   details.hidden=!next.hidden;
   body.scrollTop=0;
   playStep(direction);
   focusStep();
 }
 function restart(trigger=opener){
   returnTo=trigger;
   open=true;
   stage.inert=false;
   demo.classList.add('is-explaining');
   opener.setAttribute('aria-expanded','true');
   opener.firstElementChild.textContent=c.close;
   selectStep(0);
 }
 function closeGuide(){
   if(!open)return;
   open=false;
   cancelSteps();
   stage.inert=true;
   demo.classList.remove('is-explaining');
   opener.setAttribute('aria-expanded','false');
   opener.firstElementChild.textContent=c.open;
   const target=returnTo?.isConnected&&!stage.contains(returnTo)?returnTo:opener;
   target.focus({preventScroll:true});
   reveal(target);
 }
 function cancelSheetMotion(){
   const old=sheetMotion;
   sheetMotion=null;
   old?.cancel();
 }
 function finishSheet(restoreFocus){
   const position=savedPage, invoker=sheetInvoker;
   savedPage=null;sheetInvoker=null;
   cancelSheetMotion();
   delete dialog.dataset.sheetPhase;
   if(dialog.open)dialog.close();
   if(position){
     html.classList.remove('studio-case-sheet-lock');
     if(position.gap)html.style.setProperty('--studio-case-scroll-gap',position.gap,position.priority);
     else html.style.removeProperty('--studio-case-scroll-gap');
     window.scrollTo({left:position.x,top:position.y,behavior:'instant'});
   }
   if(restoreFocus&&invoker?.isConnected)invoker.focus({preventScroll:true});
 }
 function glide(from,to,duration,complete){
   cancelSheetMotion();
   const animation=dialog.animate([{transform:from},{transform:to}],{duration,fill:'both',easing:'cubic-bezier(.22,.72,.28,1)'});
   sheetMotion=animation;
   animation.finished.then(()=>{
     if(sheetMotion!==animation)return;
     cancelSheetMotion();
     complete();
   },()=>{});
 }
 function openSheet(trigger){
   if(dialog.open||!root.isConnected)return;
   cancelSteps();
   sheetInvoker=trigger;
   savedPage={x:scrollX,y:scrollY,gap:html.style.getPropertyValue('--studio-case-scroll-gap'),priority:html.style.getPropertyPriority('--studio-case-scroll-gap')};
   html.style.setProperty('--studio-case-scroll-gap',`${Math.max(0,innerWidth-html.clientWidth)}px`);
   html.classList.add('studio-case-sheet-lock');
   dialog.showModal();
   sheetHeading.focus({preventScroll:true});
   sheetBody.scrollTop=0;
   if(canAnimate()){
     dialog.dataset.sheetPhase='opening';
     glide('translateY(100%)','translateY(0)',310,()=>{delete dialog.dataset.sheetPhase;});
   }
 }
 function closeSheet(){
   if(!dialog.open||dialog.dataset.sheetPhase==='closing')return;
   if(!canAnimate()){finishSheet(true);return;}
   const from=getComputedStyle(dialog).transform;
   dialog.dataset.sheetPhase='closing';
   glide(from,'translateY(100%)',240,()=>finishSheet(true));
 }
 function settleMotion(){
   if(canAnimate())return;
   cancelSteps();
   if(dialog.dataset.sheetPhase==='closing')finishSheet(true);
   else if(dialog.dataset.sheetPhase==='opening'){
     cancelSheetMotion();delete dialog.dataset.sheetPhase;
   }
 }
 function releaseSheet(){
   cancelSteps();
   if(dialog.open||savedPage)finishSheet(false);
 }
 listen(opener,'click',()=>open?closeGuide():restart());
 listen(q('[data-case-close]'),'click',closeGuide);
 listen(previous,'click',()=>selectStep(index-1));
 listen(next,'click',()=>selectStep(index+1));
 for(const trigger of [details,q('[data-case-sheet-open]')])listen(trigger,'click',()=>openSheet(trigger));
 listen(q('[data-case-sheet-close]'),'click',closeSheet);
 listen(dialog,'cancel',event=>{event.preventDefault();closeSheet();});
 listen(dialog,'close',()=>{if(!dialog.open&&savedPage)finishSheet(true);});
 listen(demo,'keydown',event=>{
   if(event.key==='Escape'&&open&&!event.defaultPrevented){event.preventDefault();closeGuide();}
 });
 listen(reduced,'change',settleMotion);
 listen(routeForcedColors,'change',settleMotion);
 const cleanup=data.mount?.({root,signal,restart,refreshMotion:()=>playStep()});
 return {releaseSheet,dispose(){releaseSheet();controller.abort();if(typeof cleanup==='function')cleanup();}};
}
