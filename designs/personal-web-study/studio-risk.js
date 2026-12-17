"use strict";
// Fictional pack snapshots and a teaching curve, not the production model.
const riskPacks=[[86,24],[74,29],[70,33],[61,27],[53,33],[65,41],[49,34],[45,42]];
const riskRules=[{min:30,max:100,mean:60,scale:15,centre:.4,width:1.75,weight:.6,sign:1},{min:15,max:45,mean:32,scale:5,centre:-.3,width:1.6,weight:.4,sign:-1}];
const riskDefaultSlots=3, riskExamplePack=3;
// Standard normal CDF, A&S 26.2.17 (absolute error < 8e−8).
function riskF(x){
 if(x===0)return .5;
 const t=1/(1+.2316419*Math.abs(x));
 const tail=Math.exp(-x*x/2)/Math.sqrt(2*Math.PI)*t*(.319381530+t*(-.356563782+t*(1.781477937+t*(-1.821255978+t*1.330274429))));
 return x<0?tail:1-tail;
}
const riskEach=(xs,fn)=>xs.map(fn).join("");
const riskName=id=>`V-${String(id+1).padStart(2,"0")}`;
const riskFill=(s,data)=>s.replace(/\{(\w+)\}/g,(m,k)=>data[k]??m);
function riskPoints(raw,i){
 const r=riskRules[i], z=(raw-r.mean)/r.scale, x=(z-r.centre)/r.width, pct=riskF(x);
 const share=r.sign>0?pct:1-pct, maximum=100*r.weight;
 return {z,pct,share,maximum,points:maximum*share};
}
function riskOrder(packs){
 return packs.map((values,id)=>({id,score:values.reduce((sum,x,i)=>sum+riskPoints(x,i).points,0)})).sort((a,b)=>b.score-a.score||a.id-b.id);
}
const riskFrozen=riskOrder(riskPacks), riskCases=new Set([0,3,5]);
const riskCurve=({centre,width})=>riskEach(Array.from({length:57},(_,i)=>i/56),(x,i)=>`${i?"L":"M"}${(36+x*252).toFixed(2)},${(104-riskF((x*8-4-centre)/width)*82).toFixed(2)} `);
const riskExtra=[
 {axis:"归一化值", pct:"曲线读数", known:"没有已知个案标记"},
 {axis:"Normalised value", pct:"Curve reading", known:"No known case marked"},
 {axis:"正規化した値", pct:"曲線の読み取り値", known:"既知の事例としての印なし"},
];
function riskAction(attr,label,dir=1,secondary=false){
 return `<button type="button" class="risk-action${secondary?' risk-action-secondary':''}" ${attr}><span>${escapeHTML(label)}</span><span class="risk-action-arrow" aria-hidden="true">${workArrow(dir)}</span></button>`;
}
function riskCasePage(p,scene=false){
 const c=riskCaseCopy[state.locale], a=riskExtra[state.locale], e=escapeHTML;
 const slots=(key,label)=>`<div class="risk-cap"><label for="${key}">${e(label)}</label><output for="${key}" data-${key}-output>${riskDefaultSlots}</output><input type="range" id="${key}" data-${key} min="1" max="${riskFrozen.length}" value="${riskDefaultSlots}"></div>`;
 const open=riskAction('data-risk-open aria-expanded="false" aria-controls="risk-stage"',c.why);
 const measures=attr=>riskEach(c.features,({name},i)=>`<div><dt>${e(name)}</dt><dd data-risk-${attr}="${i}"></dd></div>`);
 const scorecard=`<section class="risk-scorecard" aria-labelledby="risk-queue-title"><header class="risk-queue-head"><div><p class="risk-kicker">${e(c.synthetic)}</p><h2 id="risk-queue-title">${e(c.queueTitle)}</h2></div></header>
 <div class="risk-selected"><div class="risk-worked-overview"><p class="risk-kicker">${e(c.workedLabel)} <span data-risk-selected></span></p>
 <dl class="risk-worked-totals"><div><dt>${e(c.total)}</dt><dd data-risk-worked-total></dd></div><div><dt>${e(c.rank)}</dt><dd data-risk-worked-rank></dd></div></dl>
 <p class="risk-worked-membership" data-risk-worked-membership></p></div><dl class="risk-worked-points" data-risk-worked-points>${measures('worked-point')}</dl>${open}</div></section>`;
 const queue=`<section class="risk-queue" aria-label="${e(c.peerContext)}"><div class="risk-queue-caption"><p>${e(c.queueHelp)}</p><p>${e(riskFill(c.boundary,{slots:riskDefaultSlots}))}</p></div>
 <ol class="risk-rows">${riskEach(riskFrozen,({id})=>`<li data-risk-row="${id}"><button type="button" class="risk-row-button" data-risk-pack="${id}" aria-controls="risk-stage"><span class="risk-position"></span><span class="risk-pack">${riskName(id)}</span><span class="risk-score"><span class="sr">${e(c.total)} </span><span data-risk-row-score></span></span><span class="risk-membership"></span></button></li>`)}</ol></section>`;
 const featureButtons=key=>`<div class="risk-features" role="group" aria-label="${e(c.allSignals)}">${riskEach(c.features,(f,i)=>`<button type="button" data-risk-${key}="${i}">${e(f.name)}</button>`)}</div>`;
 const windowView=`<div class="risk-window"><div class="risk-window-outside"><span>${e(c.historyOutside)}</span><strong>${e(c.recordLabels[0])}</strong></div><div class="risk-window-inside"><span>${e(c.historyInside)}</span><ol>${riskEach(c.recordLabels.slice(1,6),label=>`<li>${e(label)}</li>`)}</ol><div class="risk-window-axis" aria-hidden="true"></div></div><div class="risk-window-outside"><span>${e(c.historyOutside)}</span><strong>${e(c.recordLabels[6])}</strong></div></div><p class="risk-mini-note" data-risk-history-example>${e(c.exampleContext)}</p>`;
 const aggregate=`<div class="risk-aggregate"><p>${e(c.recordLabels.slice(2,5).join(' · '))}</p><strong class="risk-aggregate-label">${e(c.aggregateLabel)}</strong><div class="risk-aggregate-flow"><p class="risk-aggregate-sum"><span>18 ${e(c.aggregateUnit)}</span> <b aria-hidden="true">+</b> <span>24 ${e(c.aggregateUnit)}</span> <b aria-hidden="true">=</b> <strong>42 ${e(c.aggregateUnit)}</strong><span class="sr"> (18 + 24 = 42)</span></p></div><p class="risk-mini-note" data-risk-aggregate-example>${e(c.aggregateContext)}</p></div><p class="risk-input-caption">${e(c.scoringInputs)}</p><dl class="risk-preview-points">${measures('example-measure')}</dl>`;
 const miniPlot=`<div class="risk-score-flow" data-risk-score-flow><dl class="risk-score-node"><dt>${e(c.normalised)}</dt><dd data-risk-step-z></dd></dl><figure class="risk-score-mini risk-figure" data-risk-step-plot><svg viewBox="0 0 320 122" aria-hidden="true"><path class="risk-grid" d="M36 22v82h252 M36 63h252 M36 22h252"/><path class="risk-curve" data-risk-step-curve/><path class="risk-guide" data-risk-step-guide/><path class="risk-tail-scale" d="M300 22V104 M296 22H304 M296 104H304"/><path class="risk-tail-interval" data-risk-step-interval/><circle class="risk-marker" data-risk-step-marker r="5"/><g class="risk-axistext"><text x="32" y="27" text-anchor="end">100%</text><text x="32" y="109" text-anchor="end">0%</text></g></svg><figcaption><strong>${e(c.miniReference)}</strong><span>${e(c.miniShare)}: <strong data-risk-step-share></strong></span></figcaption></figure><dl class="risk-score-node"><dt>${e(c.contribution)}</dt><dd data-risk-step-points></dd></dl></div>`;
 const slider=`${featureButtons('feature')}<div class="risk-feature-control"><label for="risk-value" data-risk-input-label></label><output for="risk-value" data-risk-raw></output><input type="range" id="risk-value" data-risk-value step="1" aria-describedby="risk-direction risk-score-state"></div>
 ${miniPlot}<div class="risk-slider-notes"><p class="risk-mini-note" id="risk-direction" data-risk-step-direction></p><p class="risk-example-hint" data-risk-example-hint>${e(c.exampleHint)}</p></div><dl class="risk-preview-points">${measures('preview-point')}</dl><div class="risk-panel-actions"><p class="risk-mini-note" id="risk-score-state" data-risk-score-state aria-live="polite"></p><button type="button" class="risk-utility" data-risk-reset>${e(c.reset)}</button></div>`;
 const rank=`<dl class="risk-preview-points">${measures('rank-point')}</dl><div class="risk-rank-composition risk-composition" aria-hidden="true"><span></span><span></span></div><dl class="risk-rank-totals"><div><dt>${e(c.total)}</dt><dd data-risk-rank-total></dd></div><div><dt>${e(c.peerContext)}</dt><dd data-risk-rank-place></dd></div></dl><ol class="risk-rank-strip" aria-hidden="true">${riskEach(riskFrozen,(_,i)=>`<li data-risk-rank-slot="${i+1}"${i+1===riskDefaultSlots?' data-boundary':''}>${i+1}</li>`)}</ol><p class="risk-worked-membership" data-risk-rank-membership></p><p class="risk-mini-note">${e(c.rounding)}</p>`;
 const side=`<section class="risk-stage-wrap" id="risk-stage" aria-labelledby="risk-panel-title" inert><header class="risk-panel-head"><div class="risk-panel-labels"><p class="risk-kicker" id="risk-progress" data-risk-progress></p><p class="risk-kicker">${e(c.vehicleContext.split('{vehicle}')[0])}<span data-risk-panel-pack></span>${e(c.vehicleContext.split('{vehicle}')[1]||'')}</p></div><button class="risk-utility" type="button" data-risk-close>${e(c.close)}</button></header>
 <div class="risk-panel"><h2 id="risk-panel-title" tabindex="-1" aria-describedby="risk-progress">${e(c.flow[0].title)}</h2>
 ${riskEach([windowView,aggregate,slider,rank],(content,i)=>`<div class="risk-step" data-risk-step="${i+1}"${i?' hidden':''}><p class="risk-step-copy">${e(c.flow[i].text)}</p>${content}</div>`)}</div>
 <div class="risk-step-actions">${riskAction('data-risk-prev hidden',c.previous,-1,true)}${riskAction('data-risk-next',c.next)}${riskAction('data-risk-details hidden aria-haspopup="dialog" aria-controls="risk-technical-notes"',c.detailsAction)}</div></section>`;
 const m=c.scoringMath;
 const calculator=`<section class="risk-calculation" aria-labelledby="risk-calculation-title">
 <div class="risk-calculation-head"><div><p class="risk-kicker">${e(m.kicker)} · <span data-risk-calc-context></span></p><h3 id="risk-calculation-title" tabindex="-1">${e(m.title)}</h3></div>${featureButtons('calc-feature')}</div>
 <div class="risk-calculation-grid">
 <figure class="risk-figure" data-risk-plot><svg viewBox="0 0 320 122" aria-hidden="true">
 <path class="risk-grid" d="M36 22v82h252 M36 63h252 M36 22h252"/><path class="risk-curve" d="${riskCurve(riskRules[0])}"/>
 <path class="risk-guide" data-risk-guide></path><path class="risk-tail-scale" d="M300 22V104 M296 22H304 M296 104H304"/><path class="risk-tail-interval" data-risk-interval></path>
 <circle class="risk-marker" data-risk-marker r="5"/><g data-risk-hover-mark hidden><path class="risk-guide" data-risk-hover-guide></path><circle class="risk-marker risk-marker-hover" data-risk-hover-dot r="5"/></g>
 <g class="risk-axistext"><text x="32" y="26" text-anchor="end">100%</text><text x="32" y="67" text-anchor="end">50%</text><text x="32" y="108" text-anchor="end">0%</text><text x="36" y="119">−4</text><text x="162" y="119" text-anchor="middle">0</text><text x="288" y="119" text-anchor="end">+4</text></g></svg>
 <figcaption><strong>${e(m.reference)}</strong><span>${e(a.axis)} z · <strong data-risk-direction></strong></span><span data-risk-fitted-parameters class="risk-fit-params"></span><span>${e(c.exampleReference)}</span><span class="risk-plot-read" data-risk-plot-read hidden></span></figcaption></figure>
 <div class="risk-calculation-reading"><dl class="risk-reading">
 <div><dt>${e(c.raw)}</dt><dd data-risk-calc-raw></dd></div>
 <div><dt>${e(m.baseline)}</dt><dd data-risk-baseline></dd></div>
 <div class="risk-standardise"><dt>${e(c.normalised)} <var>z</var></dt><dd class="risk-calc-equation">z = (<span data-risk-standard-raw></span> − <span data-risk-standard-mean></span>) ÷ <span data-risk-standard-scale></span> = <span data-risk-adjusted></span></dd></div>
 ${riskEach([['reference',a.pct+' F(z)'],['max-points',m.maxPoints],['score-share',m.fraction],['points',c.contribution]],([key,label])=>`<div><dt>${e(label)}</dt><dd data-risk-${key}></dd></div>`)}</dl>
 <p class="risk-formula"><span data-risk-tail></span><strong data-risk-calculation></strong></p></div></div>
 <div class="risk-contributions"><div class="risk-composition" aria-hidden="true"><span></span><span></span></div><dl data-risk-contributions>${riskEach([...c.features.map(f=>f.name),c.total],(name,i)=>`<div data-risk-contribution-row="${i}"><dt${i<c.features.length?` data-part="${i}"`:''}>${e(name)}</dt><dd></dd></div>`)}</dl><p class="risk-mini-note">${e(c.rounding)}</p></div>
 <p class="risk-mini-note">${e(m.fitted)}</p></section>`;
 return riskCaseBody(p,c,scorecard,queue,side,slots,calculator,scene);
}
function riskCaseBody(p,c,scorecard,queue,side,slots,calculator,scene){
 const e=escapeHTML;
 const evalView=`<figure class="risk-eval"><figcaption><p class="risk-kicker">${e(c.synthetic)}</p><h3>${e(c.timelineTitle)}</h3><p>${e(c.timelineHelp)}</p></figcaption><div class="risk-eval-controls">${slots("risk-eval-slots",c.evalBudget)}</div>${riskCoverageView(state.locale,riskFrozen,riskCases)}<ol class="risk-eval-track" aria-label="${e(c.queueTitle)}">${riskEach(riskFrozen,({id},i)=>`<li data-risk-eval-mark="${id}"><span class="risk-eval-rank">${i+1}</span><span class="risk-eval-id"><span class="risk-eval-check" aria-hidden="true" data-risk-eval-check></span>${riskName(id)}</span><span class="risk-eval-result" data-risk-eval-result></span></li>`)}</ol><p class="risk-mini-note">${e(c.evalLegend)}</p><p class="risk-eval-summary" data-risk-eval-summary aria-live="polite"></p><details class="risk-table-wide"><summary>${e(c.readTable)}</summary><table><thead><tr>${riskEach([c.rank,c.pack,c.total,c.evalMembership,c.outcome],s=>`<th scope="col">${e(s)}</th>`)}</tr></thead><tbody data-risk-table></tbody></table></details><p class="risk-mini-note">${e(c.timelineFrozen)}</p></figure>`;
 const terms=`<div class="risk-glossary">${riskEach(c.glossary,({term,definition},i)=>`<details class="risk-term"><summary data-risk-term="${i}" aria-describedby="risk-term-${i}">${e(term)}</summary><p id="risk-term-${i}">${e(definition)}</p></details>`)}</div>`;
 const related=(p.related||[]).map(projectById).filter(Boolean);
 const body=riskEach(c.sections,({id,title,text})=>`<section class="risk-section" aria-labelledby="risk-${id}"><h2 id="risk-${id}">${e(title)}</h2><p class="prose">${e(text)}</p>${id==='evidence'?evalView:''}</section>`);
 const m=c.scoringMath;
 const roles=`<section class="risk-model-roles" aria-labelledby="risk-roles-title"><h3 id="risk-roles-title">${e(m.rolesTitle)}</h3><dl>${riskEach(m.roles,([name,text])=>`<div><dt>${e(name)}</dt><dd>${e(text)}</dd></div>`)}</dl><p class="risk-mini-note">${e(m.rolesNote)}</p><details class="risk-group-example"><summary>${e(m.weighting)}</summary><p class="risk-mini-note">${e(m.weightIntro)}</p><p class="risk-mini-note">${e(m.weightExample)}</p></details></section>`;
 const technical=`<section class="risk-section risk-technical">${riskAction('data-risk-sheet-open aria-haspopup="dialog" aria-controls="risk-technical-notes"',c.notesTitle)}</section>`;
 const sheet=`<dialog class="risk-technical-notes risk-sheet" id="risk-technical-notes" aria-labelledby="risk-sheet-title"><div class="risk-sheet-frame"><header class="risk-sheet-head"><h2 id="risk-sheet-title">${e(c.notesTitle)}</h2>${riskAction('data-risk-sheet-close',c.sheetBack,-1,true)}</header><div class="risk-note-content risk-sheet-scroll" data-risk-sheet-scroll>${calculator}${riskAssayView(state.locale)}${roles}${terms}</div></div></dialog>`;
 const comparison=c.impactComparison;
 const header=`<div class="risk-overview-head"><div class="risk-overview-art" data-project-hero="${p.id}" data-risk-art="${scene?'street':'card'}" aria-hidden="true">${art(p,scene)}</div><div class="risk-intro">${title(localized(p.title),"",e(c.eyebrow))}<p class="risk-lede">${e(c.lede)}</p></div><aside class="risk-impact" aria-labelledby="risk-impact-title"><p class="risk-kicker">${e(c.impactLabel)}</p><h2 id="risk-impact-title">${e(c.impactTitle)}</h2><p class="risk-impact-evidence">${e(c.impactText)}</p>${comparison?`<div class="risk-impact-numbers"><h3>${e(comparison.title)}</h3><p>${e(comparison.text)}</p></div>`:''}</aside></div>`;
 return `<article class="page risk-case"><div class="risk-breadcrumb">${backProjects()}</div><div class="risk-overview">${header}</div><div class="risk-hero">${scorecard}<div class="risk-stage-shell"><div class="risk-stage-clip">${side}</div></div>${queue}</div><div class="risk-layout"><div class="risk-body">${body}${technical}${related.length?`<div class="risk-related"><p>${e(c.workNext)}</p>${related.map(projectLink).join("")}</div>`:''}</div></div>${sheet}</article>`;
}
function mountRiskCase(root,c){
 const a=riskExtra[state.locale], one=s=>root.querySelector(s), all=s=>Array.from(root.querySelectorAll(s));
 const locale=document.documentElement.lang, format=digits=>new Intl.NumberFormat(locale,{minimumFractionDigits:digits,maximumFractionDigits:digits}).format;
 const whole=format(0), score=format(1), adjusted=format(2), e=escapeHTML;
 const plot=one('[data-risk-plot]'), plotSvg=plot.querySelector('svg');
 const chartX=z=>36+(z+4)*31.5, chartY=pct=>104-pct*82;
 const rows=all('[data-risk-row]'), rowList=one('.risk-rows'), stage=one('#risk-stage');
 const evalCapacity=one('[data-risk-eval-slots]'), slider=one('[data-risk-value]');
 const opener=one('[data-risk-open]'), panelTitle=one('#risk-panel-title'), demo=one('.risk-hero');
 const write=(selector,text)=>{const node=one(selector);if(node.textContent!==text)node.textContent=text;};
 const setPressed=(name,value)=>all(`[data-risk-${name}]`).forEach(b=>b.setAttribute('aria-pressed',String(b.getAttribute(`data-risk-${name}`)===String(value))));
 const steps=all('[data-risk-step]'), notes=one('#risk-technical-notes'), chapterBody=one('.risk-panel');
 const mini=one('[data-risk-step-plot]'), miniCurve=one('[data-risk-step-curve]'), miniMarker=one('[data-risk-step-marker]');
 const miniGuide=one('[data-risk-step-guide]'), miniInterval=one('[data-risk-step-interval]');
 const shell=one('.risk-stage-shell'), prev=one('[data-risk-prev]'), next=one('[data-risk-next]'), details=one('[data-risk-details]');
 let packs=riskPacks.map(v=>v.slice()), selected=riskExamplePack, feature=0, draft=packs[selected].slice();
 let step=0, panelOpen=false, returnFocus=opener, status='', panelRevision=0, chapterAnimations=[];
 const dirty=()=>draft.some((v,i)=>v!==packs[selected][i]);
 const cancelDraft=()=>{draft=packs[selected].slice();status='';};
 const formatRaw=(value,i)=>`${whole(value)} ${c.features[i].unit}`;
 function renderQueue(animate=false){
  const order=riskOrder(packs), count=riskDefaultSlots;
  const oldPositions=animate&&!reduced.matches?new Map(rows.map(row=>[row,row.getBoundingClientRect().top])):null;
  if(oldPositions)for(const row of rows)row.getAnimations().forEach(animation=>animation.cancel());
  order.forEach(({id,score:total},i)=>{
   const row=rows.find(r=>Number(r.dataset.riskRow)===id), inList=i<count;
   row.dataset.inList=String(inList);
   row.dataset.selected=String(id===selected);
   row.firstElementChild.setAttribute('aria-pressed',row.dataset.selected);
   row.querySelector('.risk-position').textContent=String(i+1).padStart(2,'0');
   row.querySelector('[data-risk-row-score]').textContent=score(total);
   row.querySelector('.risk-membership').textContent=inList?c.inList:c.outList;
   if(rowList.children[i]!==row)rowList.insertBefore(row,rowList.children[i]||null);
  });
  if(oldPositions)for(const row of rows){
   const offset=oldPositions.get(row)-row.getBoundingClientRect().top;
   if(Math.abs(offset)>1)row.animate([{transform:`translateY(${offset}px)`},{transform:'translateY(0)'}],{duration:340,easing:'cubic-bezier(.22,.7,.32,1)'});
  }
  const rank=order.findIndex(r=>r.id===selected)+1;
  const name=riskName(selected), total=score(order[rank-1].score), place=riskFill(c.ordinal,{rank:whole(rank),count:whole(order.length)});
  const member=rank<=count?c.inList:c.outList;
  write('[data-risk-selected]',name);
  write('[data-risk-panel-pack]',name);
  write('[data-risk-calc-context]',riskFill(c.vehicleContext,{vehicle:name}));
  for(const view of ['worked','rank']){
   write(`[data-risk-${view}-total]`,total);
   write(view==='worked'?'[data-risk-worked-rank]':'[data-risk-rank-place]',place);
   write(`[data-risk-${view}-membership]`,member);
   one(`[data-risk-${view}-membership]`).dataset.inList=String(rank<=count);
  }
  all('[data-risk-rank-slot]').forEach(cell=>{cell.dataset.current=String(Number(cell.dataset.riskRankSlot)===rank);});
  const rankBars=all('.risk-rank-composition > span');
  packs[selected].forEach((raw,i)=>{
   const points=riskPoints(raw,i).points;
   write(`[data-risk-worked-point="${i}"]`,score(points));
   write(`[data-risk-rank-point="${i}"]`,score(points));
   write(`[data-risk-example-measure="${i}"]`,formatRaw(raw,i));
   rankBars[i].style.flexBasis=`${points}%`;
  });
 }
 function renderPreview(){
  const rule=riskRules[feature], value=draft[feature], raw=formatRaw(value,feature);
  slider.min=rule.min;
  slider.max=rule.max;
  if(Number(slider.value)!==value)slider.value=value;
  slider.setAttribute('aria-valuetext',raw);
  write('[data-risk-input-label]',`${c.features[feature].name} · ${c.raw}`);
  write('[data-risk-raw]',raw);
  write('[data-risk-step-direction]',rule.sign>0?c.directionHigh:c.directionLow);
  const point=riskPoints(value,feature), x=chartX(point.z), y=chartY(point.pct);
  if(mini.dataset.rule!==String(feature))miniCurve.setAttribute('d',riskCurve(rule));
  mini.dataset.rule=String(feature);
  miniMarker.setAttribute('cx',x);miniMarker.setAttribute('cy',y);
  miniGuide.setAttribute('d',`M36 ${y}H300 M${x} ${y}V104`);
  miniInterval.setAttribute('d',`M300 ${rule.sign>0?104:22}V${y}`);
  write('[data-risk-step-z]',`z = ${adjusted(point.z)}`);
  write('[data-risk-step-share]',`${adjusted(100*point.share)}%`);
  write('[data-risk-step-points]',score(point.points));
  setPressed('feature',feature);
  draft.forEach((value,i)=>{
   const attr=`[data-risk-preview-point="${i}"]`;
   write(attr,score(riskPoints(value,i).points));
   one(attr).parentElement.dataset.active=String(i===feature);
  });
  one('[data-risk-example-hint]').hidden=selected!==riskExamplePack||feature!==0||value!==riskPacks[riskExamplePack][0];
  write('[data-risk-score-state]',dirty()?c.pending:(status||c.previewHint));
 }
 function renderCalculation(animate=false){
  const rule=riskRules[feature], value=packs[selected][feature], point=riskPoints(value,feature);
  write('[data-risk-calc-raw]',formatRaw(value,feature));
  write('[data-risk-direction]',rule.sign>0?c.directionHigh:c.directionLow);
  write('[data-risk-baseline]',`μ = ${whole(rule.mean)} · σ = ${whole(rule.scale)}`);
  write('[data-risk-standard-raw]',whole(value));
  write('[data-risk-standard-mean]',whole(rule.mean));
  write('[data-risk-standard-scale]',whole(rule.scale));
  write('[data-risk-adjusted]',adjusted(point.z));
  const percent=adjusted(point.pct*100), share=adjusted(point.share*100);
  write('[data-risk-score-share]',`${share}%`);
  write('[data-risk-max-points]',whole(point.maximum));
  plot.dataset.rule=String(feature);
  write('[data-risk-reference]',`${percent}%`);
  write('[data-risk-fitted-parameters]',`F(z) = Φ((z − m) ÷ s) · m = ${adjusted(rule.centre)} · s = ${adjusted(rule.width)}`);
  write('[data-risk-tail]',riskFill(rule.sign>0?c.direct:c.inverse,{percent,share}));
  write('[data-risk-calculation]',riskFill(c.calculation,{share,maximum:whole(point.maximum),points:score(point.points)}));
  write('[data-risk-points]',score(point.points));
  movePlot(point.z,rule,animate&&notes.open);
  setPressed('calc-feature',feature);
  const points=packs[selected].map((v,i)=>riskPoints(v,i).points);
  const total=points.reduce((sum,n)=>sum+n,0);
  all('[data-risk-contribution-row]').forEach((row,i)=>{
   row.dataset.active=String(i===feature);
   row.lastElementChild.textContent=score(points[i]??total);
  });
  all('.risk-contributions .risk-composition > span').forEach((bar,i)=>{bar.style.flexBasis=`${points[i]}%`;});
 }
 function renderEvaluation(){
  const slots=Number(evalCapacity.value), hits=riskFrozen.filter(({id},i)=>i<slots&&riskCases.has(id)).length;
  write('[data-risk-eval-slots-output]',whole(slots));
  for(const [i,{id}] of riskFrozen.entries()){
   const mark=one(`[data-risk-eval-mark="${id}"]`), inList=i<slots, known=riskCases.has(id);
   mark.dataset.inList=String(inList);
   mark.setAttribute('aria-label',`${i+1} · ${riskName(id)} · ${inList?c.inList:c.outList}${known?' · '+(inList?c.hit:c.miss):''}`);
   mark.querySelector('[data-risk-eval-check]').textContent=inList?'✓ ':'';
   if(known)mark.dataset.hit=String(inList);
   else mark.removeAttribute('data-hit');
   const result=mark.querySelector('[data-risk-eval-result]');
   result.textContent=known?(inList?c.hit:c.miss):' ';
  }
  write('[data-risk-eval-summary]',riskFill(c.timelineStatus,{slots:whole(slots),hits:whole(hits),cases:whole(riskCases.size)}));
  one('[data-risk-table]').innerHTML=riskEach(riskFrozen,({id,score:total},i)=>`<tr><td>${i+1}</td><th scope="row">${riskName(id)}</th><td>${score(total)}</td><td>${e(i<slots?c.inList:c.outList)}</td><td>${e(!riskCases.has(id)?a.known:i<slots?c.hit:c.miss)}</td></tr>`);
 }
 const choose=(name,fn)=>all(`[data-risk-${name}]`).forEach(button=>button.addEventListener('click',()=>fn(Number(button.getAttribute(`data-risk-${name}`)),button)));
 const behavior=()=>reduced.matches?'instant':'smooth';
 function revealIfNeeded(target,anchor=target){
  const {top,bottom}=target.getBoundingClientRect();
  const headerBottom=document.querySelector('.studio-header')?.getBoundingClientRect().bottom||0;
  if(top<Math.max(8,headerBottom)||bottom>innerHeight-16)anchor.scrollIntoView({block:'nearest',behavior:behavior()});
 }
 function focusChapter(){
  const revision=++panelRevision;
  panelTitle.focus({preventScroll:true});
  const land=()=>{
   if(!root.isConnected||!panelOpen||revision!==panelRevision||document.activeElement!==panelTitle)return;
   const {top,bottom}=panelTitle.getBoundingClientRect();
   const headerBottom=document.querySelector('.studio-header')?.getBoundingClientRect().bottom||0;
   if(top<Math.max(8,headerBottom)||bottom>innerHeight-16)panelTitle.scrollIntoView({block:'start',behavior:behavior()});
  };
  const transitions=[...shell.getAnimations(),...demo.getAnimations()].filter(item=>item.transitionProperty?.startsWith('grid-template'));
  if(transitions.length)Promise.allSettled(transitions.map(item=>item.finished)).then(land);
  else land();
 }
 function stopChapterMotion(){
  chapterAnimations.forEach(animation=>animation.cancel());chapterAnimations=[];
 }
 function animateChapter(direction){
  stopChapterMotion();
  if(reduced.matches)return;
  const motion=(node,frames,duration=310,delay=0)=>{
   if(node)chapterAnimations.push(node.animate(frames,{duration,delay,easing:'cubic-bezier(.22,.72,.28,1)',fill:'backwards'}));
  };
  const active=steps[step], fade=(x=0,y=5)=>[{opacity:.3,transform:`translate(${x}px,${y}px)`},{opacity:1,transform:'none'}];
  motion(active,fade(direction*5,0),190);
  if(step===0){
   motion(active.querySelector('.risk-window-axis'),[{transform:'scaleX(.08)'},{transform:'scaleX(1)'}],420,40);
   active.querySelectorAll('.risk-window li').forEach((node,i)=>motion(node,fade(0,4),240,38*i));
  }else if(step===1){
   const sum=active.querySelector('.risk-aggregate-sum');
   motion(sum.children[0],fade(-7,0));motion(sum.children[2],fade(-7,0),310,38);
   motion(sum.querySelector('strong'),fade(-9,0),310,102);
  }else if(step===2){
   active.querySelectorAll('.risk-score-flow > *').forEach((node,i)=>motion(node,fade(-5,0),260,45*i));
  }else{
   motion(active.querySelector('.risk-rank-composition'),[{transform:'scaleX(.08)'},{transform:'scaleX(1)'}],345);
   motion(active.querySelector('[data-current="true"]'),fade(0,6),300,90);
  }
 }
 function setStep(index,{focus=false,animate=false,restart=false}={}){
  const changed=index!==step, direction=Math.sign(index-step);
  if(changed&&dirty()){cancelDraft();renderPreview();}
  step=index;
  write('[data-risk-progress]',riskFill(c.progress,{step:whole(index+1),count:whole(steps.length)}));
  if(changed){
   panelTitle.textContent=c.flow[index].title;
   steps.forEach((node,i)=>{node.hidden=i!==index;});
  }
  prev.hidden=index===0;
  next.hidden=index===steps.length-1;
  details.hidden=!next.hidden;
  if(changed||restart){
   chapterBody.scrollTop=0;
   if(animate)animateChapter(direction);
   else stopChapterMotion();
  }
  if(focus)focusChapter();
 }
 function showPanel(open,trigger=opener){
  if(open){
   returnFocus=trigger;
   panelOpen=true;stage.inert=false;
   demo.classList.add('is-explaining');
   setStep(0,{animate:true,restart:true});
  }else{
   if(!panelOpen)return;
   ++panelRevision;panelOpen=false;stage.inert=true;
   demo.classList.remove('is-explaining');
   cancelDraft();renderPreview();stopChapterMotion();
  }
  opener.setAttribute('aria-expanded',String(open));
  opener.firstElementChild.textContent=open?c.close:c.why;
  if(open)focusChapter();
  else{
   returnFocus.focus({preventScroll:true});
   revealIfNeeded(returnFocus);
  }
 }
 const sheetScroll=one('[data-risk-sheet-scroll]'), sheetTitle=one('#risk-calculation-title');
 const html=document.documentElement;
 let sheetTrigger=null, sheetAnimation=null, pagePosition=null;
 function finishSheet(restoreFocus){
  const trigger=sheetTrigger;
  sheetTrigger=null;
  const animation=sheetAnimation;
  sheetAnimation=null;animation?.cancel();
  delete notes.dataset.sheetPhase;
  if(notes.open)notes.close();
  if(pagePosition){
   const {x,y}=pagePosition;pagePosition=null;
   html.classList.remove('risk-sheet-lock');html.style.removeProperty('--risk-scrollbar-gap');
   window.scrollTo({left:x,top:y,behavior:'instant'});
  }
  clearPlotHover();
  if(restoreFocus&&trigger?.isConnected)trigger.focus({preventScroll:true});
 }
 function glideSheet(from,to,duration,complete){
  const old=sheetAnimation;
  sheetAnimation=null;old?.cancel();
  const animation=notes.animate([{transform:from},{transform:to}],{
   duration,fill:'both',easing:'cubic-bezier(.22,.72,.28,1)'
  });
  sheetAnimation=animation;
  animation.finished.then(()=>{
   if(sheetAnimation!==animation)return;
   sheetAnimation=null;animation.cancel();complete();
  },()=>{});
 }
 function openSheet(trigger){
  if(notes.open||!root.isConnected)return;
  sheetTrigger=trigger;
  pagePosition={x:scrollX,y:scrollY};
  html.style.setProperty('--risk-scrollbar-gap',`${Math.max(0,innerWidth-html.clientWidth)}px`);
  html.classList.add('risk-sheet-lock');
  notes.showModal();
  renderCalculation();
  sheetTitle.focus({preventScroll:true});
  sheetScroll.scrollTop=0;
  if(!reduced.matches){
   notes.dataset.sheetPhase='opening';
   glideSheet('translateY(100%)','translateY(0)',310,()=>{delete notes.dataset.sheetPhase;});
  }
 }
 function closeSheet(){
  if(!notes.open||notes.dataset.sheetPhase==='closing')return;
  if(reduced.matches){finishSheet(true);return;}
  const from=getComputedStyle(notes).transform;
  notes.dataset.sheetPhase='closing';
  glideSheet(from,'translateY(100%)',240,()=>finishSheet(true));
 }
 evalCapacity.addEventListener('input',renderEvaluation);
 opener.addEventListener('click',()=>showPanel(!panelOpen));
 one('[data-risk-close]').addEventListener('click',()=>showPanel(false));
 next.addEventListener('click',()=>{if(panelOpen&&step<steps.length-1)setStep(step+1,{focus:true,animate:true});});
 prev.addEventListener('click',()=>{if(panelOpen&&step>0)setStep(step-1,{focus:true,animate:true});});
 for(const button of [details,one('[data-risk-sheet-open]')])button.addEventListener('click',()=>openSheet(button));
 one('[data-risk-sheet-close]').addEventListener('click',closeSheet);
 notes.addEventListener('cancel',event=>{event.preventDefault();closeSheet();});
 notes.addEventListener('close',()=>{if(!notes.open&&pagePosition)finishSheet(true);});
 demo.addEventListener('keydown',event=>{
  if(event.key==='Escape'&&panelOpen){event.preventDefault();showPanel(false);}
 });
 choose('pack',(id,button)=>{
  selected=id;cancelDraft();clearPlotHover();
  renderQueue();renderPreview();renderCalculation(true);
  showPanel(true,button);
 });
 const selectFeature=id=>{
  if(feature===id)return;
  feature=id;cancelDraft();clearPlotHover();renderPreview();renderCalculation(true);
 };
 choose('feature',selectFeature);
 choose('calc-feature',selectFeature);
 const canEdit=()=>panelOpen&&step===2;
 slider.addEventListener('input',()=>{if(canEdit()){draft[feature]=Number(slider.value);status='';renderPreview();}});
 slider.addEventListener('change',()=>{
  if(!canEdit()||!dirty())return;
  packs[selected]=draft.slice();status=c.applied;
  renderQueue(true);renderPreview();renderCalculation(true);
 });
 slider.addEventListener('pointercancel',()=>{cancelDraft();renderPreview();});
 one('[data-risk-reset]').addEventListener('click',()=>{
  packs=riskPacks.map(v=>v.slice());
  selected=riskExamplePack;feature=0;draft=packs[selected].slice();status=c.resetDone;
  clearPlotHover();renderQueue(true);renderPreview();renderCalculation(true);
 });
 const marker=one('[data-risk-marker]'), guide=one('[data-risk-guide]'), curve=plot.querySelector('.risk-curve'), interval=one('[data-risk-interval]');
 let plotFrame=0, displayedPlot=null;
 function movePlot(z,rule,animate){
  cancelAnimationFrame(plotFrame);
  const start=displayedPlot;
  const position=(value,centre,width)=>{
   const x=chartX(value), y=chartY(riskF((value-centre)/width));
   if(!displayedPlot||displayedPlot.centre!==centre||displayedPlot.width!==width)curve.setAttribute('d',riskCurve({centre,width}));
   displayedPlot={value,centre,width};
   marker.setAttribute('cx',x);marker.setAttribute('cy',y);guide.setAttribute('d',`M36 ${y}H300 M${x} ${y}V104`);
   interval.setAttribute('d',`M300 ${rule.sign>0?104:22}V${y}`);
  };
  if(!animate||reduced.matches||!start){position(z,rule.centre,rule.width);return;}
  const begin=performance.now();
  const frame=now=>{
   if(!root.isConnected)return;
   const progress=Math.min(1,(now-begin)/230), eased=1-(1-progress)**3;
   if(progress===1){position(z,rule.centre,rule.width);return;}
   position(start.value+(z-start.value)*eased,start.centre+(rule.centre-start.centre)*eased,start.width+(rule.width-start.width)*eased);
   plotFrame=requestAnimationFrame(frame);
  };
  plotFrame=requestAnimationFrame(frame);
 }
 const hoverMark=one('[data-risk-hover-mark]'), hoverRead=one('[data-risk-plot-read]');
 function clearPlotHover(){hoverMark.setAttribute('hidden','');hoverRead.hidden=true;}
 plotSvg.addEventListener('pointermove',event=>{
  if(event.pointerType==='touch')return;
  const matrix=plotSvg.getScreenCTM();if(!matrix)return;
  const {x,y}=new DOMPoint(event.clientX,event.clientY).matrixTransform(matrix.inverse());
  if(x<36||x>288||y<16||y>104){clearPlotHover();return;}
  const z=(x-36)/31.5-4, rule=displayedPlot, pct=riskF((z-rule.centre)/rule.width), cy=chartY(pct);
  one('[data-risk-hover-guide]').setAttribute('d',`M36 ${cy}H${x}V104`);
  one('[data-risk-hover-dot]').setAttribute('cx',x);
  one('[data-risk-hover-dot]').setAttribute('cy',cy);
  write('[data-risk-plot-read]',riskFill(c.chartRead,{value:adjusted(z),percent:adjusted(100*pct)}));
  hoverMark.removeAttribute('hidden');hoverRead.hidden=false;
 });
 plotSvg.addEventListener('pointerleave',clearPlotHover);
 // Hover is transient; native click/keyboard activation pins the definition.
 all('.risk-term').forEach(term=>{
  const trigger=term.firstElementChild;let pinned=false;
  trigger.addEventListener('click',event=>{event.preventDefault();pinned=!pinned;term.open=pinned;});
  term.addEventListener('pointerenter',event=>{if(event.pointerType==='mouse')term.open=true;});
  term.addEventListener('pointerleave',()=>{if(!pinned&&!trigger.matches(':focus-visible'))term.open=false;});
  trigger.addEventListener('focus',()=>{if(trigger.matches(':focus-visible'))term.open=true;});
  trigger.addEventListener('blur',()=>{if(!pinned&&!term.matches(':hover'))term.open=false;});
  term.addEventListener('keydown',event=>{if(event.key==='Escape'&&term.open){event.preventDefault();pinned=false;term.open=false;}});
 });
 renderQueue();renderPreview();renderCalculation();renderEvaluation();setStep(0);
 mountRiskAssay(root,state.locale,reduced);
 mountRiskCoverage(root,state.locale,riskFrozen,riskCases,reduced);
 const events=new AbortController();
 reduced.addEventListener('change',()=>{
  if(!reduced.matches)return;
  stopChapterMotion();
  if(notes.dataset.sheetPhase==='closing')finishSheet(true);
  else if(notes.dataset.sheetPhase==='opening'){
   sheetAnimation?.cancel();sheetAnimation=null;delete notes.dataset.sheetPhase;
  }
  renderCalculation();
 },{signal:events.signal});
 function releaseSheet(){if(notes.open||pagePosition)finishSheet(false);}
 return {releaseSheet,dispose(){
  ++panelRevision;events.abort();
  stopChapterMotion();cancelAnimationFrame(plotFrame);releaseSheet();
 }};
}
