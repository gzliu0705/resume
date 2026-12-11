/* Small interactive visualizations for each interval-method decision. No external dependencies. */
(() => {
  'use strict';
  const pct=(x,d=1)=>`${(100*x).toFixed(d)}%`;
  const num=(x,d=2)=>Number(x).toFixed(d);
  const clip=(x,a,b)=>Math.min(b,Math.max(a,x));
  const bar=(name,part,detail,tone='')=>`<div class="ic-visual-row"><span>${name}</span><div class="ic-visual-track"><i class="${tone}" style="width:${clip(part,0,100)}%"></i></div><b>${detail}</b></div>`;
  const field=(name,id,min,max,step,value)=>`<label>${name}<input type="range" id="${id}" min="${min}" max="${max}" step="${step}" value="${value}"><output id="${id}-out"></output></label>`;
  // Cornish-Fisher expansion for the two-sided 95% Student t critical value.
  // All adjustable examples here have sufficiently large degrees of freedom.
  function t975(df){const z=1.959963984540054;return z+(z**3+z)/(4*df)+(5*z**5+16*z**3+3*z)/(96*df**2)+(3*z**7+19*z**5+17*z**3-15*z)/(384*df**3);}
  const labs={
    rate:{
      html:()=>`<p>原始记录是“点/没点”，不是钟形。改动点击数，再看单组 Wilson 的区间怎样移动。零点击也会留下一个上限。</p><div class="ic-controls">${field('每 100 位用户点击人数','ic-lab-rate',0,30,1,10)}</div><div class="ic-lab-picture" id="ic-lab-picture"></div>`,
      render:(root,m)=>{const x=+root.querySelector('#ic-lab-rate').value,[lo,hi]=m.wilson(100,x);root.querySelector('#ic-lab-rate-out').textContent=`${x} 人`;root.querySelector('#ic-lab-picture').innerHTML=bar('点估计',x/30*100,pct(x/100,1))+bar('Wilson 下限',lo/.3*100,pct(lo,1),'orange')+bar('Wilson 上限',hi/.3*100,pct(hi,1),'teal')+`<p>输入 ${x}/100，输出约 [${pct(lo,1)}, ${pct(hi,1)}]。区间针对的是<strong>一组真实点击率</strong>；上限比点估计高不等于真实比例一定更高。</p>`;}
    },
    difference:{
      html:()=>`<p>两组用户<strong>互相独立</strong>；两组点击率的抽样波动都应算入差的标准误。拖动样本量，保持期望点击率约为 10% 与 12%，看区间如何缩放。</p><div class="ic-controls">${field('各组用户人数','ic-lab-n',200,10000,100,5000)}</div><div class="ic-lab-picture" id="ic-lab-picture"></div>`,
      render:(root)=>{const n=+root.querySelector('#ic-lab-n').value,a=Math.round(n*.10),b=Math.round(n*.12),pa=a/n,pb=b/n,d=pb-pa,se=Math.sqrt((pa*(1-pa)+pb*(1-pb))/n),lo=d-1.96*se,hi=d+1.96*se;root.querySelector('#ic-lab-n-out').textContent=`${n} 人/组`;root.querySelector('#ic-lab-picture').innerHTML=bar('旧版 A',pa/.2*100,pct(pa,1),'orange')+bar('新版 B',pb/.2*100,pct(pb,1),'teal')+`<p>差 ≈ ${num(d*100,2)} 个百分点；差的标准误 ≈ ${num(se*100,3)} 个百分点。独立两样本比例差的<strong>未合并 Wald 大样本近似区间</strong>约 [${num(lo*100,2)}, ${num(hi*100,2)}] 个百分点。小样本/稀有点击时要换差专用方法。</p>`;}
    },
    ratio:{
      html:()=>`<p>如果问题从“高几个百分点”换成“是旧版的多少倍”，目标就从差值换成正的比值。拖动新版点击率，对数尺度允许先算加减，再用 exp 返回比值尺度。</p><div class="ic-controls">${field('新版点击率（旧版为 10%）','ic-lab-ratio',3,30,1,12)}</div><div class="ic-lab-picture" id="ic-lab-picture"></div>`,
      render:(root)=>{const pb=+root.querySelector('#ic-lab-ratio').value/100,pa=.10,na=5000,nb=5000,a=500,b=Math.round(nb*pb),rr=(b/nb)/pa,se=Math.sqrt(1/b-1/nb+1/a-1/na),lo=Math.exp(Math.log(rr)-1.96*se),hi=Math.exp(Math.log(rr)+1.96*se);root.querySelector('#ic-lab-ratio-out').textContent=pct(pb,0);root.querySelector('#ic-lab-picture').innerHTML=bar('旧版',50,'10.0%','orange')+bar('新版',pb/.2*100,pct(pb,1),'teal')+`<p>两组独立用户，各 5000 人。绝对差=${num((pb-pa)*100,1)} 个百分点；相对比 RR≈${num(rr,2)} 倍；对数比值的标准误≈${num(se,3)}，转换回来得到比值区间约 [${num(lo,2)}, ${num(hi,2)}] 倍。<strong>log 不会让比例变成绝对差</strong>；它用于正值比值的近似计算。</p>`;}
    },
    mean:{
      html:()=>`<p>这里估计一组独立用户的平均耗时。用户之间的标准差固定为 12 分钟，拖动样本人数，看<strong>平均值的标准误</strong>随人数增大而缩小；这是教学设定，t 临界值按自由度选择。</p><div class="ic-controls">${field('用户人数','ic-lab-mean',30,200,10,30)}</div><div class="ic-lab-picture" id="ic-lab-picture"></div>`,
      render:(root)=>{const n=+root.querySelector('#ic-lab-mean').value,se=12/Math.sqrt(n),t=t975(n-1),half=t*se;root.querySelector('#ic-lab-mean-out').textContent=`${n} 人`;root.querySelector('#ic-lab-picture').innerHTML=bar('单人标准差',100,'12 分钟','orange')+bar('均值标准误',se/12*100,`${num(se,2)} 分钟`,'teal')+`<p>平均耗时设为 50 分钟，s=12。样本均值的 SE=s/√n≈${num(se,2)} 分钟。双侧 95% t 临界值≈${num(t,4)}（浏览器使用近似展开，正式分析用准确分位数）；区间约 [${num(50-half,2)}, ${num(50+half,2)}] 分钟。原始值在小样本时需满足相应假设。</p>`;}
    },
    welch:{
      html:()=>`<p>两批独立客户的消费波动可能完全不同。调整 B 组标准差，观察 Welch 如何<strong>分别</strong>给两组波动计权；不要强行假定相同方差。</p><div class="ic-controls">${field('B 组用户消费标准差（A 组 12）','ic-lab-sb',5,45,1,20)}</div><div class="ic-lab-picture" id="ic-lab-picture"></div>`,
      render:(root)=>{const sb=+root.querySelector('#ic-lab-sb').value,sa=12,nA=40,nB=35,meanA=8,meanB=12,d=meanB-meanA,v1=sa*sa/nA,v2=sb*sb/nB,se=Math.sqrt(v1+v2),df=(v1+v2)**2/(v1*v1/(nA-1)+v2*v2/(nB-1)),t=t975(df),lo=d-t*se,hi=d+t*se;root.querySelector('#ic-lab-sb-out').textContent=`${sb} 单位`;root.querySelector('#ic-lab-picture').innerHTML=bar('A 方差贡献',v1/(v1+v2)*100,`${num(v1,1)}`,'orange')+bar('B 方差贡献',v2/(v1+v2)*100,`${num(v2,1)}`,'teal')+`<p>假设 A 组 40 人平均 8、标准差 12；B 组 35 人平均 12、标准差 ${sb}。均值差=4，Welch 标准误=sqrt(sA²/nA+sB²/nB)≈${num(se,2)}。按 Welch–Satterthwaite 近似自由度 ${num(df,1)} 取 t 临界值≈${num(t,3)}，得到<strong>教学近似区间 [${num(lo,2)}, ${num(hi,2)}]</strong>。它允许两组方差不同；区间推断依赖独立用户及均值抽样分布等条件，长尾与小样本还应做敏感性检查。</p>`;}
    },
    paired:{
      html:()=>`<p>同一人前后测量要保留<strong>配对</strong>。拖动“原来没点、之后点了”的人数；反方向固定 20 位，其余未改变。这里只演示净变化点估计和用户级差异的标准误；基于 0/1 差值的正态近似区间并非专用精确配对二元区间，小样本要用更合适的方法。</p><div class="ic-controls">${field('前未点→后点（共 200 人）','ic-lab-pair',10,80,1,40)}</div><div class="ic-lab-picture" id="ic-lab-picture"></div>`,
      render:(root)=>{const up=+root.querySelector('#ic-lab-pair').value,down=20,n=200,d=(up-down)/n,secondMoment=(up+down)/n,sampleVariance=n/(n-1)*(secondMoment-d*d),se=Math.sqrt(sampleVariance/n),low=d-1.96*se,high=d+1.96*se;root.querySelector('#ic-lab-pair-out').textContent=`${up} 人`;root.querySelector('#ic-lab-picture').innerHTML=bar('未点→点',up/80*100,`${up} 人`,'teal')+bar('点→未点',down/80*100,`${down} 人`,'orange')+`<p>净变化 = (${up}−${down})/200=${num(d*100,1)} 个百分点。把每位用户的变化记作 −1、0 或 +1，根据配对差值的样本标准差算出标准误≈${num(se*100,2)} 个百分点；<strong>仅作大样本正态近似的区间</strong>约 [${num(low*100,1)}, ${num(high*100,1)}] 个百分点。它不是 Wilson 或 McNemar 的置信区间；更小样本可用配对二元差专用方法。若指标是连续值，则可对每人的差值做配对 t 区间。前后变化不自动证明改版是原因。</p>`;}
    },
    cluster:{
      html:()=>`<p>设整家门店随机分配新陈列；同店顾客共享库存、员工、促销。改变店内相似程度，看看把大量顾客假装完全独立为何可能过分自信。</p><div class="ic-controls">${field('店内相关程度（演示）','ic-lab-rho',0,50,5,10)}</div><div class="ic-lab-picture" id="ic-lab-picture"></div>`,
      render:(root)=>{const rho=+root.querySelector('#ic-lab-rho').value/100,design=1+(20-1)*rho;root.querySelector('#ic-lab-rho-out').textContent=pct(rho,0);root.querySelector('#ic-lab-picture').innerHTML=bar('假设用户独立',100,'忽略门店','orange')+bar('设计效应示意',Math.min(100,design/10*100),`${num(design,2)} 倍`,'teal')+`<p>假定每店约 20 位顾客、店内相关约 ${pct(rho,0)}，等规模簇的<strong>教学近似设计效应</strong> 1+(20−1)×${num(rho,2)}≈${num(design,2)}；这只是帮助理解误差可能放大的量级，<strong>不是</strong>正式簇置信区间公式。真实计算需明确定义按门店还是按客户加权、门店数及不同门店规模，按簇计算标准误。</p>`;}
    },
    rare:{
      html:()=>`<p>“一千次请求中有几次失败”与“一千小时中共发生几次故障”看似相同，却不是同一种随机对象。选一个数据定义，看零观测仍有正的上限。</p><div class="ic-controls"><button type="button" class="ic-option" data-rare="request">一千个请求，零失败</button><button type="button" class="ic-option" data-rare="hours">一千小时，零故障</button></div><div class="ic-lab-picture" id="ic-lab-picture"></div>`,
      render:(root)=>{let mode='request';root.querySelectorAll('[data-rare]').forEach(b=>b.addEventListener('click',()=>{mode=b.dataset.rare;draw();}));const draw=()=>{root.querySelectorAll('[data-rare]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.rare===mode)));const w=window.IntervalCourse.math.wilson(1000,0),poisson=-Math.log(.025)/1000;root.querySelector('#ic-lab-picture').innerHTML=mode==='request'?bar('观测失败比例',0,'0 / 1000','orange')+bar('Wilson 上限',w[1]/.01*100,pct(w[1],3),'teal')+`<p>每次请求最多一个失败，定义<strong>二元比例</strong>；1000 次请求观察零失败时 Wilson 双侧 95% 区间为 [0,${pct(w[1],3)}]。并不证明真实失败概率为零。若请求之间关联需另建模。</p>`:bar('观测故障率',0,'0 次/1000 小时','orange')+bar('泊松上限',poisson/.01*100,num(poisson*1000,2)+' 次/1000 小时','teal')+`<p>一段时间可出现 0、1、2… 次故障，若事件发生率稳定且符合泊松模型，双侧 95% 的零计数上限约 ${num(poisson*1000,2)} 次/1000 小时。若故障成批爆发或机器暴露时间变化，简单泊松假设不成立。</p>`;};draw();}
    },
    sequential:{
      html:()=>`<p>原计划两组各收足用户，结果出来再分析；运营却每天看主效果，哪天显著就停。一次性检查与<strong>反复窥视</strong>不是同一实验规则。</p><div class="ic-controls"><button type="button" class="button ghost small" id="ic-lab-seq-run">模拟一批零效应实验</button></div><div class="ic-lab-picture" id="ic-lab-picture">按下模拟按钮前先猜：两组真实点击率相同，反复窥视是否可能凭空“胜利”？</div>`,
      render:root=>{root.querySelector('#ic-lab-seq-run').addEventListener('click',()=>{let final=0,ever=0;for(let trial=0;trial<120;trial++){let a=0,b=0,hit=false;for(let i=1;i<=300;i++){a+=Math.random()<.1?1:0;b+=Math.random()<.1?1:0;if(i%60===0){const pool=(a+b)/(2*i),se=Math.sqrt(Math.max(1e-10,pool*(1-pool)*2/i)),z=Math.abs((b-a)/i/se);if(z>=1.96)hit=true;if(i===300&&z>=1.96)final++;}}if(hit)ever++;}root.querySelector('#ic-lab-picture').innerHTML=bar('只看最后一次',final/120*100,`${final}/120`,'orange')+bar('五次窥视中任意一次',ever/120*100,`${ever}/120`,'teal')+`<p>所有模拟都是真零效果；某次不一定出现显著。这里用五次固定样本正态近似检验演示“至少一次宣胜”往往比只看最后一次多。<strong>不按预设停测规则分析，不能直接沿用原固定样本的覆盖解释</strong>。检查埋点与安全护栏并非这种主效果的见显著即停。</p>`;});}
    },
    future:{
      html:()=>`<p>历史平均需求的区间，只反映我们对平均数估计得准不准。下周<strong>实际</strong>需求还会受到未来天气、活动和随机波动影响。拖动未来噪声大小，看为什么预测区间通常比均值区间宽。</p><div class="ic-controls">${field('假设未来单日额外波动','ic-lab-shock',0,900,50,450)}</div><div class="ic-lab-picture" id="ic-lab-picture"></div>`,
      render:(root)=>{const shock=+root.querySelector('#ic-lab-shock').value,avg=4000,meanSe=120,predictSd=Math.sqrt(meanSe**2+shock**2);root.querySelector('#ic-lab-shock-out').textContent=`${shock} 辆`;root.querySelector('#ic-lab-picture').innerHTML=bar('均值标准误',meanSe/1000*100,'120 辆','orange')+bar('未来值波动示意',predictSd/1000*100,`${num(predictSd,0)} 辆`,'teal')+`<p>纯教学正态示意：平均需求设为 4000，估计均值的标准误 120；若额外未来误差标准差设为 ${shock}，独立且正态的假设下，预测波动≈sqrt(120²+${shock}²)。真实时间序列要在时间顺序、预测步长和季节变化下<strong>回测覆盖率</strong>；本站共享单车历史残差带在年末未达到标称覆盖。</p>`;}
    }
  };
  function mount(key,root){const lab=labs[key];if(!lab||!root)return;root.innerHTML=`<div class="ic-lab-title">操作一下：这把尺子描述什么波动？</div>${lab.html()}`;const draw=()=>lab.render(root,window.IntervalCourse.math);if(key==='rare'||key==='sequential'){draw();return;}root.querySelectorAll('input').forEach(el=>el.addEventListener('input',draw));draw();}
  window.IntervalLabs={mount};
})();
