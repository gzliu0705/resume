一、Resume
1.1 中文（一段式）
动力电池 SOH 寿命因子准因果推断分析
作为该专项的独立负责人，我基于13.8万台车的海量车端数据，主导了从特征工程到业务策略推演的全链路分析。我首先搭建了包含570个工况特征的VIN级寿命特征库，并设计了一套融合统计学分析、机器学习（LightGBM/VIF）与PSM准因果推断的三阶段分析框架，成功将核心驱动因子锁定至21个。为了精准量化SOC与温度的非线性衰减路径，我创新性地结合了倾向得分匹配与区间扫描式局部效应估计，不仅从数据层面印证了高SOC与高温的核心影响，更将其转化为可落地的延寿策略。经测算，综合降低10% SOC与4℃温度可延长约30%的电池寿命。随后，我将这些发现转化为X01车型的两套独立售后降本策略推演：降温5℃策略预计可减少315台质保换电，节省1606.5万元；而降低7% SOC策略预计可减少358台换电，节省1825.8万元。最终，我将该套因果推断方法论从单一车型专项沉淀为多平台通用的寿命自助分析产品，实现了分析能力的规模化复用。
1.2 English (Paragraph)
Quasi-Causal Factor Analysis for EV Battery SOH Degradation
As the independent lead for a large-scale EV battery SOH degradation analysis, I leveraged telemetry data from 138,000 vehicles to identify and quantify key lifespan drivers. I first engineered a comprehensive VIN-level feature store comprising 570 operating variables, which I then narrowed down to 21 critical factors using a three-stage framework that combined statistical analysis, machine learning (LightGBM/VIF) and quasi-causal inference. To rigorously map the non-linear degradation paths of SOC and temperature, I applied Propensity Score Matching (PSM) alongside interval-scanning local effect estimation. Beyond extracting technical insights, I translated these findings into actionable business strategies: modeling showed that a combined 10% SOC and 4℃ reduction could extend battery life by roughly 30%. I then translated these insights into distinct warranty cost models for the X01 vehicle: a 5℃ temperature reduction strategy projected 315 fewer warranty claims (saving ¥16.1M), while a separate 7% SOC reduction strategy projected 358 fewer claims (saving ¥18.3M). Ultimately, I drove the evolution of this methodology from a single-vehicle analysis into a scalable, multi-platform self-service analytics product.
1.3 中文（Bullet 式）
动力电池 SOH 寿命因子准因果推断分析 ｜ 核心数据科学家/独立负责人
基于 13.8 万台车端数据，主导电池寿命归因分析，驱动千万级售后降本
- 构建三阶段准因果框架： 针对 13.8 万台车端高噪数据，设计 统计预筛 → ML双视角排序（RF+LGBM） → PSM因果推断 分析链路，从 570 个复杂工况特征中，精准锁定 21 个核心寿命驱动因子。
- 区间扫描式 PSM 量化：突破传统 PSM 仅适用二元干预的限制，通过逐区间匹配与局部 ATT 拼接，成功刻画 SOC 与温度的非线性衰减曲线；深度解耦并排除了快充比例、电流等伪相关代理变量的干扰。
- 驱动千万级售后降本： 量化产出全工况衰减结论（如 SOC 每增 1% 衰减 0.2%）。据此推演 BMS 延寿策略（综合降 10% SOC + 4℃ 可延寿 30%），预计为 X01 车型节省超 1800 万质保成本（降温贡献 1606万，降SOC贡献 1825万）。
- 沉淀跨平台数据资产： 将该因果推断方法论从单一车型专项，升级为跨平台的寿命自助分析数据产品，支持 SOH 归因下钻与群体/单车联动筛选，实现研发与售后团队的规模化赋能。
1.4 English (Bullet)
Quasi-Causal Analysis for EV Battery SOH Degradation | Lead Data Scientist
Spearheaded battery lifespan attribution using 138k vehicles' telemetry data, driving multi-million-yuan warranty cost savings.
- Architected a 3-Stage Quasi-Causal Framework: Designed an end-to-end analytical pipeline (Statistical Screening → RF/LGBM Feature Ranking → PSM) to process high-noise telemetry data from 138k vehicles, successfully isolating 21 core lifespan drivers from 570 complex operating features.
- Interval-Scanning PSM Quantification: Overcame traditional binary PSM limitations by concatenating local ATTs across intervals to map the non-linear degradation curves of SOC and temperature. Rigorously decoupled confounding factors, eliminating pseudo-correlations from proxy variables like fast-charging ratios and current.
- Drove ¥18M+ in Warranty Cost Savings: Quantified degradation metrics (e.g., 0.2% SOH drop per 1% SOC increase) to formulate BMS life-extension strategies. Projected that a combined 10% SOC and 4℃ reduction extends battery life by ~30%, saving over ¥18 million in X01 warranty costs (¥16.1M via temp reduction; ¥18.3M via SOC reduction).
- Productized Analytics for Cross-Platform Scale: Evolved the causal inference methodology from a single-vehicle analysis into a cross-platform, self-service lifespan analytics product. Enabled SOH drill-downs and cohort/vehicle-level filtering, scaling analytical capabilities across R&D and after-sales teams.

---
二、项目全景 / Project Overview
2.1 项目定义与目标
一句话定义： 基于大规模车端观察数据，在多变量控制下识别真正驱动电池寿命衰减的核心因子，并将结论转化为可量化的业务策略。
核心目标：
1. 识别影响 SOH 衰减的关键因子
2. 排除表面相关、伪相关和代理变量干扰
3. 量化核心因子的影响强度及非线性路径
4. 将结论转化为延寿策略、质保风险与成本收益评估
5. 形成可复用的分析方法论，推动平台化落地
2.1 EN — Project Definition & Objectives
In one sentence: Using large-scale vehicle telemetry (observational data), identify the true drivers of battery lifespan degradation under multi-variable control, and turn the findings into quantifiable business strategies.
Core objectives:
1. Identify the key factors behind SOH degradation
2. Filter out spurious correlations and proxy variables
A proxy variable is a variable that is used as a substitute or stand-in for another variable that is difficult (or impossible) to directly measure or observe. The proxy variable is not the exact variable of interest, but it is correlated with it and serves as an approximation.
3. Quantify the strength and non-linear pathways of each core driver
4. Translate findings into lifespan extension strategies, warranty risk assessment, and cost–benefit projections
5. Build a reusable analytical methodology and drive platform-level adoption
2.2 技术难度与个人价值定位
这个项目为什么难：
- 特征工程复杂度高：570 个特征不是拿现成字段，需自定义有效充电/放电/静置事件、设计多种聚合算子（均值/标准差/积分/区间占比/温度-速度交叉积分等），并处理信号缺失、异常值和非正态分布。
- 混杂控制难度大：观察数据中多变量天然耦合（高 SOC 用户往往充电温度低、慢充比例高、SOC-纯电里程占比强相关），直接做相关性分析极易误判因果方向。
- 结果解释门槛高：PSM 在准因果场景的适用边界必须说清楚，需要通过多轮分层、不同协变量组合、不同区间划分做交叉验证，并与电化学机理对齐。
- 业务转化链路长：从统计发现到策略方向、再到具体车型的质保数量和成本推演，需要贯通数据→模型→策略→产品的全链路。
我在项目中的角色与贡献：
- 全流程独立负责：从需求对齐、特征体系设计、分析框架搭建、PSM 实现，到量化报告输出和策略推演，均独立完成。
- 跨学科方法引入：主动将因果推断（PSM、DID）方法从经济学/流行病学领域引入电池寿命分析场景，提高了分析结论的置信度。
- 推动资产化落地：不只是出一份报告，而是沉淀了特征库、分析框架和指标下钻产品设计，使方法可复用于 X/W 等多平台。
2.2 EN — Technical Challenges & My Role
Why this project was hard:
- High feature-engineering complexity: The 570 features weren't off-the-shelf columns — they required custom definitions for valid charge/discharge/idle events, multiple aggregation operators (mean, std, integral, interval share, temperature×speed cross-integrals, etc.), plus handling missing signals, outliers, and non-normal distributions.
- Difficult confounding control: In observational data, variables are naturally entangled. High-SOC users tend to charge at lower temperatures, have higher slow-charge ratios, and show strong SOC–EV-mileage correlations. Naïve correlation analysis easily misjudges the direction of causation.
- High bar for result interpretation: PSM's applicability boundary in a quasi-causal setting has to be clearly stated. Multiple rounds of stratification, different covariate combinations, and different interval splits are needed for cross-validation — all aligned with electrochemical degradation theory.
- Long path from insight to business impact: Going from a statistical finding to a strategy direction, and then to specific vehicle-model warranty volumes and cost projections, requires stitching together the entire data → model → strategy → product pipeline.
My role and contributions:
- Owned the entire pipeline end-to-end: from requirement alignment, feature system design, and framework architecture, through PSM implementation, to the final quantitative report and strategy projections — all done independently.
- Brought cross-disciplinary methods to the table: proactively introduced causal inference techniques (PSM, DID) from economics / epidemiology into the battery analytics domain, raising the confidence level of the conclusions.
- Drove productization: didn't stop at a one-off report — codified the feature store, the analytical framework, and the metric drill-down product design so the methodology could be reused across X/W and future vehicle platforms.
2.3 数据与特征体系
数据规模
- 有效样本：138,389 台车（总样本的 65%）
- SOH 标签：30 日滑窗平滑 + 近 3 月窗口均值
- 样本质量控制：KMeans 三聚类筛选（88% 可用样本 vs 数据点过少 / 时间周期过短），再经正态拟合 3σ 筛选
特征体系（570 个特征，四大维度）
维度
代表性特征
充电
充电时长、均衡时长、充电温度/最高温度/温差、起始/结束/平均 SOC、充电能量、快慢充比例
放电
放电时长、平均/峰值放电电流、放电温度/温差、纯电里程、放电 SOC 特征、放电速度-温度交叉积分
静置
静置时长（均值/标准差/总和）、静置平均 SOC、SOC 各区间时间占比、静置温度区间累计
不可控
交付时长、累计里程、地域、电池批次
特征工程关键步骤
- 数据预处理：IQR 异常值剔除 → Box-Cox 正态化 → QQ 曲线人工校验
- 共线性消除：逐步 VIF 筛选（随机加速 + 全量精筛），VIF 阈值控制
- 正态性验证：Box-Cox 后检查分布，非正态特征保留原始数据参与后续分析
2.3 EN — Data & Feature System
Data scale
- Effective sample: 138,389 vehicles (65% of the total fleet)
- SOH labels: 30-day rolling-window smoothing + 3-month moving average
- Sample quality control: KMeans 3-cluster filtering (88% usable samples vs. too few data points / too short a time window), followed by normal-fit 3σ outlier removal
Feature system (570 features, four dimensions)
Dimension
Representative features
Charge
Charge duration, balancing duration, charge temp / peak temp / temp delta, start/end/avg SOC, charge energy, fast-vs-slow charge ratio
Discharge
Discharge duration, avg/peak discharge current, discharge temp / temp delta, EV mileage, discharge SOC features, speed×temperature cross-integral
Idle
Idle duration (mean/std/sum), idle avg SOC, SOC-band time share, idle temperature-band accumulation
Uncontrollable
Time since delivery, cumulative mileage, geographic region, battery batch
Key feature-engineering steps
- Preprocessing: IQR outlier removal → Box-Cox normalization → manual QQ-plot verification
- Multicollinearity elimination: stepwise VIF filtering (randomized acceleration + full-set refinement), VIF threshold control
- Normality check: post–Box-Cox distribution inspection; non-normal features retained in raw form for downstream analysis
2.4 分析方法（三阶段框架）
Stage 1：统计分析 + ML 特征筛选
目标： 从 570 个特征中快速缩小到"值得深挖"的候选集。
- Pearson / Spearman 相关矩阵 → 发现特征间相关结构和初步线索
- VIF 逐步筛选 → 消除高共线性特征
- Random Forest（多轮随机采样 + 平均）→ 排名稳健性
- LightGBM（gain + split 双视角）→ 高维特征交互捕捉
- 筛选标准：gain 显著高于基线的 21 个特征，归纳为 SOC、温度、电流三大维度
Stage 2：PSM 准因果推断
目标： 在多变量控制下，量化每个因子对 SOH 的真实影响大小。
实现流程：
1. 定义 treatment / control 区间（如 SOC 40~45% vs 50~55%）
2. 选择协变量：纯电里程、总里程、交付时长、累计充放电量、环境温度、快充占比、充电 DOD、纯电占比等
3. Logit 模型估计倾向评分（propensity score）
4. 1:1 无放回半径匹配（caliper matching）
5. SMD < 0.1 + t 检验验证匹配平衡性
6. 计算 ATT / ATE
7. 区间扫描：连续变量切分为多个相邻区间，每对区间独立做 PSM，串联局部效应为完整非线性衰减曲线
Stage 3：变量耦合追溯与真因判断
目标： 区分"真因"与"代理变量 / 中介变量"。
- 对每个高重要度因子做耦合分析：逐步添加/移除协变量，观察影响是否消退
- 核心发现：电流、快慢充比例在控制 SOC + 温度 + 里程后影响显著减弱 → 判定为代理变量
- 高 SOC 区间的 SOC-充电温度强耦合机制被完整追溯：SOC 高 → 慢充比例高 → 充电 DOD 窄 → 充电温度低 → 衰减变缓
2.4 EN — Analytical Framework (Three Stages)
Stage 1: Statistical Analysis + ML Feature Screening
Goal: Quickly narrow 570 features down to a shortlist worth investigating in depth.
- Pearson / Spearman correlation matrices → reveal inter-feature correlation structure and initial leads
- Stepwise VIF filtering → eliminate highly collinear features
- Random Forest (multi-round random sampling + averaging) → ranking robustness
- LightGBM (gain + split dual perspective) → capture high-dimensional feature interactions
- Selection criterion: 21 features with gain significantly above baseline, grouped into three dimensions — SOC, temperature, and current
Stage 2: PSM Quasi-Causal Inference
Goal: Under multi-variable control, quantify the true effect size of each factor on SOH.
Implementation pipeline:
1. Define treatment / control intervals (e.g., SOC 40–45% vs. 50–55%)
2. Select covariates: EV mileage, total mileage, time since delivery, cumulative charge/discharge energy, ambient temperature, fast-charge ratio, charge DOD, EV-mode share, etc.
3. Fit a Logit model to estimate propensity scores
4. 1:1 no-replacement caliper matching
5. Balance check: SMD < 0.1 + t-test
6. Compute ATT / ATE
7. Interval scanning: slice continuous variables into successive intervals, run PSM independently for each pair, and stitch the local effects into a full non-linear degradation curve
Stage 3: Variable Coupling Analysis & True-Driver Judgment
Goal: Distinguish "true drivers" from "proxy / mediator variables."
- For each high-importance factor, run coupling analysis: progressively add or remove covariates and observe whether the effect persists or fades
- Key finding: current and fast/slow-charge ratio effects shrink significantly after controlling for SOC + temperature + mileage → classified as proxy variables
- The strong SOC–charging-temperature coupling mechanism in high-SOC intervals was fully traced: high SOC → higher slow-charge share → narrower charge DOD → lower charge temperature → slower degradation
2.5 核心结论
结论 1：SOC 和温度是最核心的寿命驱动因子
- SOC 每增加 1% → SOH 额外衰减 0.17~0.20%
- 温度每升高 1℃ → SOH 额外衰减 0.17~0.46%
- 分工况温度：静置 0.16~0.45%/℃；充电 0.19~0.50%/℃；放电 0.27~0.40%/℃
- SOC 和充电温度存在协同加速效应：高温 + 高 SOC → 寿命衰减最严重
结论 2：电流、快慢充比例更像代理/中介变量
- 在控制里程、时长、温度和 SOC 后，电流影响显著减弱
- 放电回馈电流与 SOC 耦合，解耦后与寿命相关性低
- 快慢充比例主要影响 SOC 分布和充电温度，非底层真因
结论 3：温度影响呈二次函数关系，且与循环圈数交互
- 同一循环圈数下，温度越高衰减越大（400~500 cycle 用户，26℃ vs 16℃ 衰减多 62%）
- 温度越高，寿命随循环圈数衰减速率更快（25~28℃ vs 17~19℃ 衰减速度快 45%）
- 异常温度区间（21~25℃）被追溯为南北方用户混合分布导致的统计假象
结论 4：越早干预，收益越大
- 低纯电里程阶段高风险行为对寿命影响更显著
- 循环前期（<500 cycle），高 SOC 区间衰减加速更明显
2.5 EN — Key Findings
Finding 1: SOC and temperature are the dominant lifespan drivers
- Each +1% SOC → an additional 0.17–0.20% SOH loss
- Each +1℃ → an additional 0.17–0.46% SOH loss
- Temperature breakdown by condition: idle 0.16–0.45%/℃; charge 0.19–0.50%/℃; discharge 0.27–0.40%/℃
- SOC and charging temperature exhibit a synergistic acceleration effect: high temp + high SOC = worst-case degradation
Finding 2: Current and fast/slow-charge ratio behave more like proxy / mediator variables
- After controlling for mileage, time, temperature, and SOC, the effect of current weakens significantly
- Regenerative braking current is coupled with SOC; once decoupled, its correlation with lifespan is low
- Fast/slow-charge ratio mainly influences SOC distribution and charge temperature — it's not a root cause
Finding 3: Temperature impact follows a quadratic relationship and interacts with cycle count
- At the same cycle count, higher temperature = more degradation (400–500 cycle users: 26℃ vs. 16℃ → 62% more degradation)
- Higher temperature = faster degradation rate over cycles (25–28℃ vs. 17–19℃ → 45% faster)
- The anomalous 21–25℃ temperature band was traced back to a statistical artifact caused by mixed northern/southern user populations
Finding 4: The earlier the intervention, the greater the payoff
- High-risk behaviors have a more pronounced impact on lifespan at low EV mileage
- In early cycles (<500), high-SOC-interval degradation acceleration is more pronounced
2.6 业务落地价值
策略推演
- SOC 降低 10% → 寿命收益约 20%
- 充电温度降低 4℃ → 寿命收益 >10%
- 综合策略（降 10% SOC + 4℃）→ 寿命延长约 30%
车型成本收益
车型
策略
量化收益
M01
每降 1℃
寿命延长 0.86 年
M01
每降 1% SOC
寿命延长 0.41 年
M01
整体峰值寿命
可达 18.47 年
X01
降 5℃
质保车辆减少 315 台，售后成本减少 1606.5 万
X01
降 5% SOC
质保车辆减少 143 台
X01
降 7% SOC
质保车辆减少 358 台，售后成本减少 1825.8 万
产品化落地
- 从专项报告升级为 寿命自助分析平台：SOH 指标下钻、群体/单车级分析、多条件筛选与联动
- 方法论从 M01 向 X/W 平台迁移复用
- 特征库、分析框架作为组织级分析资产沉淀
2.6 EN — Business Impact
Strategy projections
- 10% SOC reduction → ~20% lifespan gain
- 4℃ charge temperature reduction → >10% lifespan gain
- Combined strategy (–10% SOC + –4℃) → ~30% lifespan extension
Vehicle-model cost–benefit
Model
Strategy
Quantified benefit
M01
Per 1℃ reduction
+0.86 years lifespan
M01
Per 1% SOC reduction
+0.41 years lifespan
M01
Peak lifespan potential
Up to 18.47 years
X01
5℃ reduction
315 fewer warranty claims, ¥16.1M cost savings
X01
5% SOC reduction
143 fewer warranty claims
X01
7% SOC reduction
358 fewer warranty claims, ¥18.3M cost savings
Productization
- Evolved from a project report into a self-service lifespan analytics platform: SOH drill-down, fleet / individual-vehicle analysis, multi-condition cross-filtering
- Methodology migrated from M01 to X/W platforms for reuse
- Feature store and analytical framework codified as organization-level analytical assets

---
三、Mock 问答 / Mock Q&A
每道题先给"逻辑骨架"，再给中文完整回答，最后给英文同版。Each question starts with a "logic skeleton," followed by the full Chinese answer, then the English version.
Q1：你这个项目到底在做什么？ / What exactly is this project about?
骨架 / Skeleton： 业务有寿命问题 → 不能只看相关性 → 要识别真因 → 特征工程 + PSM 准因果 → 转策略收益
中文： 这个项目本质上是在做动力电池 SOH 寿命关键因子的识别和量化。业务上大家知道寿命和很多变量有关，但问题是很多变量只是表面相关或代理变量。我做的不是简单找相关性，而是先构建完整的 570 个特征体系，再通过 RF / LightGBM 特征重要度筛选出 21 个高重要度因子，最后用 PSM 准因果分析在多变量控制下识别真正的核心驱动因子。结论是 SOC 和温度是最核心的真因，电流等在控制后影响消退。最后把定量结论转成了延寿策略推演和售后成本评估，支撑千万级业务决策。
English: At its core, this project is about figuring out which factors actually drive battery lifespan degradation — and by how much. Everyone in the business knows SOH correlates with a bunch of variables, but the catch is many of those are just surface-level correlations or proxy variables. What I did was build a comprehensive 570-feature system first, then use RF / LightGBM to screen down to 21 high-importance factors, and finally apply PSM quasi-causal analysis to pin down the real drivers under multi-variable control. The conclusion: SOC and temperature are the true core drivers — things like current essentially fade out once you control for the right variables. I then translated the quantitative findings into lifespan extension strategies and warranty cost projections, directly supporting business decisions on the scale of tens of millions of RMB.
Q2：为什么要用 PSM？直接回归不行吗？ / Why PSM? Why not just run a regression?
骨架 / Skeleton： 观察数据 → 用户天然不同 → 回归难排混杂 → PSM 先找"长得像"的对照 → 更接近反事实比较
中文： 因为数据是观察性的，不是随机实验。高 SOC 用户和低 SOC 用户在里程、环境温度、充电习惯上天然不同。回归虽然也能控变量，但在业务解释上弱，容易把结构性差异和处理效应混淆。PSM 的好处是先通过倾向评分找到协变量上尽量相似的 treatment 和 control，让比较更接近反事实——"如果这批高 SOC 的车没处在高 SOC，会怎样？"这在业务汇报和策略说服上解释力更强，也更适合观察数据的因果推断场景。
English: Because the data is observational, not experimental. High-SOC vehicles and low-SOC vehicles are inherently different — they differ in mileage, ambient temperature, charging habits, and more. Regression can control for variables too, but it's weaker when it comes to business-level storytelling, and it easily conflates structural differences with treatment effects. The beauty of PSM is that it first finds treatment and control samples that look as similar as possible on the covariates, so the comparison gets much closer to a counterfactual — "What would have happened to these high-SOC vehicles if they hadn't been at high SOC?" That kind of framing is far more convincing in a strategy discussion and better suited for causal inference from observational data.
Q3：你的 PSM 具体是怎么落地的？ / How did you actually implement PSM?
骨架 / Skeleton： 定义 treatment/control → 选协变量 → Logit 估分 → 半径匹配 → SMD 平衡性 → ATT → 区间扫描连曲线
中文： 第一步，针对待分析特征定义 treatment 和 control 区间；第二步，选择同时影响处理分配和寿命结果的协变量——纯电里程、总里程、交付时长、累计充放电量、环境温度、快充占比等；第三步，用 Logit 模型估 propensity score；第四步，1:1 无放回半径匹配找最接近的对照样本；第五步，用 SMD 阈值 0.1 加 t 检验检查平衡性。通过了才计算 ATT。更关键的是，我不是只做一次静态分组比较，而是把连续变量切成多个相邻区间做"区间扫描式 PSM"，每对区间独立匹配后把局部效应串成完整的非线性衰减曲线。这样可以看到 SOC 或温度在不同区间的边际影响是否存在拐点。
English: Step one, define the treatment and control intervals for each feature under investigation. Step two, choose covariates that influence both treatment assignment and the outcome — EV mileage, total mileage, time since delivery, cumulative charge/discharge, ambient temperature, fast-charge ratio, and so on. Step three, fit a Logit model to estimate propensity scores. Step four, run 1:1 no-replacement caliper matching to find the closest control for each treated unit. Step five, check balance using SMD < 0.1 plus t-tests — only if balance passes do I compute the ATT. But here's the important part: I didn't just do a single static high-vs-low grouping. Instead, I sliced the continuous variable into multiple adjacent intervals and ran PSM independently on each pair — what I call "interval-scanning PSM." I then stitched the local effects together into a complete non-linear degradation curve, which lets you see where inflection points might exist across different SOC or temperature ranges.
Q4：你的结论是什么？ / What were your conclusions?
骨架 / Skeleton： 多轮筛选 + 多变量控制 → SOC 和温度稳定最强 → 其他减弱 → 是代理变量
中文： 最稳定最强的两个因子是 SOC 和温度。SOC 每增 1%，SOH 额外衰减约 0.17~0.20%；温度每升 1℃，衰减约 0.17~0.46%。高温高 SOC 存在协同加速效应。而电流特征、快慢充比例在控制里程、时长、温度和 SOC 后影响显著减弱，我更倾向把它们看成代理变量或中介变量。比如放电回馈电流实际与 SOC 耦合，解耦后与寿命基本无关；充电温度在高 SOC 区间通过"慢充比例高 → 充电 DOD 窄 → 充电温度低"这条路径和 SOC 强耦合。
English: The two most stable and strongest factors are SOC and temperature. Each 1% increase in SOC costs roughly 0.17–0.20% additional SOH loss; each 1℃ rise costs about 0.17–0.46%. And when both are high, they amplify each other — there's a clear synergistic acceleration effect. Current and fast/slow-charge ratio, on the other hand, shrink significantly once you control for mileage, time, temperature, and SOC. I'd classify them as proxy or mediator variables rather than root causes. For example, regenerative braking current is actually coupled with SOC — once you decouple them, its correlation with lifespan is minimal. Similarly, charge temperature in high-SOC intervals is strongly coupled with SOC through the chain: high SOC → more slow charging → narrower charge DOD → lower charge temperature.
Q5：最大的难点是什么？ / What was the hardest part?
骨架 / Skeleton： 三个维度——特征口径设计、混杂控制、结果解释
中文：
1. 特征口径设计：570 个特征不是拿现成字段，需要自定义充电/放电/静置事件的切分规则、聚合方式、温度-速度交叉积分等，Box-Cox 正态化 + VIF 共线性消除也要大量手工验证。
2. 混杂控制：多变量天然耦合——高 SOC 用户往往慢充比例高、充电温度低；南北方温度与循环圈数在过渡区间高度相关，不做分层会出现统计假象（比如温度异常区间其实是南北方用户混合分布导致）。
3. 结果解释：PSM 是准因果不是 RCT，不能过度包装。需要通过不同协变量组合、不同区间划分、不同样本分层做交叉验证，再和电池电化学机理对齐，才能输出可信结论。
English:
1. Feature definition design: The 570 features weren't pre-existing fields — I had to define custom rules for what counts as a valid charge/discharge/idle event, design multiple aggregation methods (temperature×speed cross-integrals, interval shares, etc.), and run extensive manual validation through Box-Cox normalization and VIF multicollinearity checks.
2. Confounding control: Variables are naturally entangled in observational data. High-SOC users tend to have high slow-charge ratios and lower charge temperatures; temperature and cycle count are highly correlated in transitional bands across northern and southern users. Without proper stratification, you get statistical artifacts — the anomalous 21–25℃ band, for instance, turned out to be a Simpson's-paradox-style artifact from mixing northern and southern populations.
3. Result interpretation: PSM gives you quasi-causal evidence, not RCT-grade proof, and you can't oversell it. Every conclusion had to survive cross-validation across different covariate sets, different interval splits, and different sample stratifications — and it had to align with known electrochemical degradation mechanisms before I'd treat it as a strong finding.
Q6：业务价值怎么量化？ / How did you quantify business impact?
骨架 / Skeleton： 识别真因 → 量化策略收益 → 推演质保数量和成本 → 千万级影响
中文： 核心价值是把寿命分析从"经验判断"推进到"可量化决策"。以前业务知道高 SOC、高温不好，但不知道影响多大、优先改什么。通过项目我们量化了：降 10% SOC 约 20% 寿命收益，降 4℃ 约 10%+ 收益，叠加约 30%。进一步搭建了质保成本推演模型：X01 降 5℃ 减少 315 台质保车辆、节省 1606.5 万；降 7% SOC 减少 358 台、节省 1825.8 万。这些数字直接支撑策略优先级排序和资源分配决策。
English: The core value is moving lifespan analysis from "gut feeling" to "quantified decision-making." Before this project, the business knew high SOC and high temperature were bad — but they didn't know how bad, or which lever to pull first. We quantified it: a 10% SOC reduction yields ~20% lifespan gain; a 4℃ temperature reduction yields 10%+; stacked together, roughly 30%. We then built a warranty cost projection model: for X01, a 5℃ reduction means 315 fewer warranty claims and ¥16.1M in savings; a 7% SOC reduction means 358 fewer claims and ¥18.3M saved. These numbers directly informed strategy prioritization and resource allocation decisions.
Q7：为什么不只是一个分析专题？ / Why is this more than just an analysis project?
骨架 / Skeleton： 沉淀了特征体系 + 方法论 + 平台能力 → 可迁移复用 → 资产化
中文： 因为项目最后没停在一份报告。一方面，570 个特征的寿命特征库、三阶段分析框架、PSM 区间扫描方法论都是可复用的；另一方面，后面推动了寿命自助分析平台的产品设计——SOH 下钻、群体/单车级分析、多条件联动筛选。M01 的逻辑已经向 X/W 平台迁移。所以更像是一次专项分析升级成组织级分析资产。
English: Because the project didn't stop at a report. On one hand, the 570-feature lifespan store, the three-stage framework, and the interval-scanning PSM methodology are all reusable assets. On the other hand, I drove the design of a self-service lifespan analytics platform — SOH drill-down, fleet vs. individual vehicle analysis, multi-condition cross-filtering. The M01 methodology has already been migrated to the X and W platforms. So it's really about turning a one-off deep dive into an organization-level analytical asset.
Q8：面试官质疑"PSM 不能解决不可观测混杂"怎么答？ / What if the interviewer challenges: "PSM can't handle unobserved confounders"?
骨架 / Skeleton： 先承认 → 说明口径是准因果 → 讲稳健性验证方法
中文： 这个质疑完全对，我也不会把它包装成实验因果。我的口径一直是基于观察数据的准因果分析。PSM 只能控制可观测混杂，对不可观测变量（如难以量化的用户驾驶风格、隐藏的硬件批次差异）控不了。所以我在实操中做了四重稳健性验证：
1. 不同协变量组合的敏感性测试
2. 不同区间划分（interval/gap 参数扫描）
3. 不同样本分层（循环圈数切片、南北方地域切片）
4. 与电池电化学衰退机理的交叉比对
只有在多轮分析下都稳定、且和机理一致的结论，我才作为强结论输出。
English: That's a completely fair challenge, and I'd never try to dress this up as experimental causation. My framing has always been quasi-causal analysis based on observational data. PSM can only control for observed confounders — unobservables like nuanced driving styles or hidden batch-level hardware variations are beyond its reach. That's exactly why I built in four layers of robustness checks:
1. Sensitivity tests across different covariate combinations
2. Parameter sweeps over different interval splits and gap sizes
3. Sample stratification by cycle count bands and northern/southern geography
4. Cross-referencing against known battery electrochemical degradation mechanisms
Only findings that remain stable across all of these — and align with the underlying chemistry — get reported as strong conclusions.
Q9：如果让你重新做，会改进什么？ / If you could redo the project, what would you change?
骨架 / Skeleton： 方法升级 + 产品化深度
中文： 两个方向。第一，方法升级：PSM 的假设较强，如果有更长时序数据可以引入 DID（双重差分）做前后对比，减弱对条件独立假设的依赖；另外可以尝试 Double ML 或 Causal Forest 处理高维协变量和异质性效应。第二，产品化深度：当前策略推演还是离线计算，如果能做成实时 dashboard，让业务方自助查询不同策略组合下的收益预测，价值会更大。
English: Two directions. First, methodology upgrades: PSM carries fairly strong assumptions. With longer time-series data, I'd bring in Difference-in-Differences (DID) for before-and-after comparisons, which relaxes the conditional independence assumption. I'd also explore Double ML or Causal Forest to handle high-dimensional covariates and heterogeneous treatment effects. Second, deeper productization: the current strategy projections are offline calculations. If I could build a real-time dashboard where business stakeholders can self-serve different strategy combinations and instantly see predicted outcomes, the impact would be significantly larger.
Q10：你怎么看待 PSM 和机器学习因果推断方法的关系？ / How do you see the relationship between PSM and ML-based causal inference methods?
骨架 / Skeleton： PSM 经典但局限 → 新方法能处理高维和异质性 → 两者互补
中文： PSM 是经典方法，优势在于直觉清晰、可解释性强，在业务汇报中很容易讲清楚。但它的协变量维度不能太高（维度灾难），而且假设 treatment effect 是同质的。Causal Forest 可以发现异质性处理效应——比如不同循环圈数的用户对降温策略的响应差异；Double ML 可以在高维协变量下做半参数估计。它们不是替代关系，而是递进关系：PSM 先建立因果推断的直觉和验证框架，新方法再做更精细的分析。实际上项目中我已经做了循环圈数分层的异质性分析，只是用的是手工分层 + PSM，如果有更多时间可以用 Causal Forest 自动发现异质性维度。
English: PSM is a classic approach — its main strength is intuitive clarity and strong interpretability, which makes it easy to explain in a business presentation. But it doesn't scale well with high-dimensional covariates (curse of dimensionality), and it assumes a homogeneous treatment effect. Causal Forest can uncover heterogeneous treatment effects — for example, how users at different cycle counts respond differently to a temperature reduction strategy. Double ML handles high-dimensional covariates through semi-parametric estimation. These methods aren't replacements for PSM; they're progressions. PSM establishes the causal intuition and validation framework, and the newer methods add finer granularity. In fact, I already did heterogeneity analysis by manually stratifying on cycle count and running PSM within each stratum — with more time, Causal Forest would let me discover heterogeneity dimensions automatically.

---
四、PSM 技术知识备查 / PSM Technical Reference
4.1 PSM 核心逻辑 / Core Logic
PSM（Propensity Score Matching）解决的是观察数据中 样本选择偏差 和 可观测混杂 问题。
核心思想：通过协变量估计每个样本进入 treatment 组的概率（propensity score），再把概率接近的 treatment 和 control 配成对，使两组除了 treatment 本身之外尽量相似，从而更稳健地估计处理效应。
In English: PSM tackles selection bias and observed confounding in observational data. The core idea: use covariates to estimate each unit's probability of being in the treatment group (the propensity score), then match treatment and control units with similar scores. This makes the two groups as comparable as possible on everything except the treatment itself, yielding a more robust estimate of the treatment effect.
4.2 前提假设 / Key Assumptions
假设 / Assumption
含义 / Meaning
通俗解释 / Plain English
CIA（条件独立）/ Conditional Independence
给定协变量后，treatment 分配与潜在结果独立
All the important confounders are observed and included — nothing major is hiding
Common Support（共同支撑）
treatment 和 control 的倾向评分分布有足够重叠
Both groups have enough "lookalikes" that meaningful matching is possible
4.3 ATT vs ATE
- ATT（Average Treatment Effect on the Treated）：对已接受处理的样本，处理带来的平均影响。更贴近策略分析——"对当前高 SOC 用户，降 SOC 能改善多少？"
- ATE（Average Treatment Effect）：整体样本的平均处理效应。
In English:
- ATT: The average effect on those who actually received the treatment. More relevant for strategy questions — "For current high-SOC vehicles, how much would lowering SOC actually help?"
- ATE: The average effect across the entire population, treated or not.
4.4 平衡性检验 / Balance Checks
- SMD（标准化均值差）：衡量匹配后 treatment/control 在协变量上的差异，SMD < 0.1 通常认为平衡较好。SMD 比 p-value 更实用，因为 p-value 对样本量敏感。
- t 检验：辅助验证均值差异是否显著。
In English:
- SMD (Standardized Mean Difference): Measures the remaining covariate imbalance between treatment and control after matching. SMD < 0.1 is the widely accepted threshold for "good balance." It's more reliable than p-values, which are sensitive to sample size.
- t-test: Used as a supplementary check to confirm that mean differences are not statistically significant.
4.5 区间扫描式 PSM / Interval-Scanning PSM
项目的关键创新点。对 SOC、温度等连续变量，不是只做一次粗糙的高/低分组，而是切成多个相邻区间（如 40~43 vs 50~53, 43~46 vs 53~56...），每对区间独立做 PSM，得到局部效应，再串成完整的非线性衰减曲线。
优势： 可以捕捉非线性趋势、发现拐点、生成连续的 SOH 衰减响应曲线。
In English: This is the key methodological contribution of the project. Instead of a single coarse high-vs-low split, I sliced continuous variables (SOC, temperature) into multiple adjacent intervals (e.g., 40–43 vs. 50–53, 43–46 vs. 53–56, and so on), ran PSM independently on each pair, and chained the local effects into a complete non-linear degradation curve.
Why it matters: It captures non-linear trends, reveals inflection points, and produces a continuous SOH degradation response curve — something a simple binary comparison would completely miss.
4.6 PSM 的局限性 / Limitations
局限 / Limitation
说明 / Explanation
只能控制可观测混杂 / Only controls observed confounders
不可观测变量（隐藏的硬件差异、无法量化的驾驶风格）控不了 / Unobservables (hidden hardware differences, hard-to-measure driving styles) remain uncontrolled
依赖协变量选择 / Depends on covariate selection
选得不合理，匹配结果会偏，需有业务机理支撑 / Poor covariate choice leads to biased matching — domain knowledge is essential
依赖区间划分和匹配参数 / Sensitive to interval/matching parameters
半径大小、区间粒度、有无放回都会影响 bias-variance tradeoff / Caliper size, interval granularity, and replacement policy all affect the bias–variance tradeoff
不是 RCT / Not an RCT
口径应是"准因果证据"，不是"严格实验因果" / Should be framed as "quasi-causal evidence," not "experimental causation"
4.7 面试一句话总结 / One-Liner for Interviews
通用版： PSM 在观察数据里用协变量估计每个样本进入 treatment 的概率，再把概率接近的样本配成对，让两组除了 treatment 之外尽量相似，从而更稳健地估计处理效应。
General version: PSM estimates each unit's probability of receiving treatment based on covariates, matches treatment and control units with similar probabilities, and compares outcomes between these "lookalike" pairs to get a more robust estimate of the treatment effect.
项目版： 我用 Logit 估倾向评分，对不同 SOC / 温度区间构造 treatment-control 组，采用 1:1 无放回半径匹配，用 SMD 做平衡性校验，最后通过区间扫描把局部处理效应连成 SOH 非线性衰减曲线。
Project-specific version: I used Logit to estimate propensity scores, constructed treatment–control groups across different SOC / temperature intervals, applied 1:1 no-replacement caliper matching, validated balance with SMD, and stitched the local treatment effects from an interval scan into a full non-linear SOH degradation curve.

---
五、使用指南 / How to Use This Document
场景 / Scenario
推荐章节 / Recommended section
投简历 / Resume submission
一（Resume），按需选中/英文、一段式/Bullet 式 / Section 1, pick CN or EN, paragraph or bullet
准备面试 / Interview prep
二（项目全景）+ 三（Mock 问答）/ Sections 2 + 3
技术深挖准备 / Deep-dive technical prep
四（PSM 技术备查）/ Section 4
后续迭代 / Future iterations
Resume 只保留最强数字；项目全景补事实和来源；Mock 补高频问题 / Keep only the strongest numbers in Resume; add sources to Project Overview; add high-frequency questions to Mock