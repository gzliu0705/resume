一、Resume
1.1 中文（一段式）
动力电池热失效风险工况评估与排序体系建设 作为该专项的核心负责人之一，我围绕极低频热失效风险识别问题，主导搭建了一套从特征资产沉淀、跨平台统一、白盒排序到业务排查闭环的产品化体系。面对仅 24 个失效样本 与 80w+ 正常样本构成的极端不平衡场景，我没有把问题简单处理成传统二分类，而是重构为更贴近业务的风险排序与解释问题：先通过 li-batt-feature-platform 将分散在 SQL / notebook 中的工况逻辑沉淀为可定义、可发布、可复用的特征资产，围绕充电、放电、静置、DOD 周期等核心场景构建覆盖长期暴露、行为演化、局部异常和稳定性的 VIN 级特征体系；再针对 5 个 battery platform 在供应商、容量、标定、充电语义和数据分布上的差异，设计 benchmark、平台内 z-score、本地百分位秩投影、W 平台快充/超充语义映射以及 Bayesian smoothing 等统一化链路，把原始特征逐层转换成跨平台可比较的异常表达；最后在线上落地以 MannWhitneyModel 为核心的白盒风险排序方案，并持续演进 MannWhitneyModel_v2，将稀疏特征分型、显著性筛选、相关性去冗余和规则评分组织成单车 score / rank / feature explanation 输出。项目最终支撑售后排查范围收敛到前1000名，联合图像算法与 CATL 漏电流算法，在 117 项目系列 中累计拉包验证 10 台高风险车辆，同时把特征迭代效率从约 1 周压缩到 1 天，将一次专项分析沉淀成一套可持续复用的风险评估产品能力。
1.2 English (Paragraph)
Battery Thermal-Runaway Risk Profiling and Ranking System for EV Fleets As one of the core leads of this initiative, I built an end-to-end system for ultra-rare thermal-risk identification, covering feature assetization, cross-platform data unification, white-box risk ranking, and business inspection workflows. Instead of treating the problem as a standard binary classification task, I reframed it as a risk ranking and explanation problem under an extremely imbalanced setting of only 24 failure samples against 800k+ normal vehicles. I first used li-batt-feature-platform to productize battery-behavior features, turning fragmented SQL / notebook logic into configurable, publishable, and reusable feature assets. Around charging, discharging, parking, and DOD-cycle scenarios, I built a VIN-level feature system that captures long-term exposure, behavior evolution, local anomalies, and stability signals. I then designed a cross-platform unification pipeline to handle heterogeneity across five battery platforms—including supplier, capacity, calibration, charging semantics, and data distribution—through benchmark statistics, platform-wise z-score, percentile-rank projection, W-platform supercharge/fast-charge semantic alignment, and Bayesian smoothing. On top of that, I deployed a white-box ranking solution centered on MannWhitneyModel and continued to evolve MannWhitneyModel_v2, organizing sparse-feature typing, significance filtering, correlation de-duplication, and rule-based scoring into per-vehicle score / rank / feature explanation outputs. The system ultimately narrowed after-sales inspection scope to the top 1,000 vehicles, and together with image algorithms and CATL leakage-current diagnostics, supported teardown validation of 10 high-risk vehicles within the 117-project fleet series, while reducing feature-iteration time from roughly one week to one day and turning a one-off analysis effort into a reusable product capability.
1.3 中文（Bullet 式）
动力电池热失效风险工况评估与排序体系建设 ｜ 核心算法 / 数据科学负责人围绕极低频热失效场景，搭建从特征资产沉淀、跨平台统一到白盒排序与解释输出的完整风险评估链路，支撑售后高风险排查闭环。
- 建设特征资产化平台： 主导建设 li-batt-feature-platform，将散落在 SQL / notebook 中的工况逻辑升级为 YAML + SDK + 发布链路管理的特征资产，围绕充电、放电、静置、DOD 周期等场景构建 VIN 级风险特征体系。
- 解决跨平台不可比问题： 针对 5 个平台 在供应商、容量、标定和充电语义上的差异，设计 benchmark、平台内 z-score、百分位秩投影、W 平台快充/超充语义映射及 Bayesian smoothing，把原始工况特征统一成跨平台可比较的异常表达。
- 落地白盒风险排序模型： 在仅 24 个失效样本、80w+ 正常样本的极端不平衡场景下，采用 MannWhitneyModel 作为线上主方案，将稀疏特征分型、显著性分析、相关性去冗余和规则评分组织成单车 score / rank / feature explanation 的可解释风险输出。
- 沉淀产品化能力： 打通特征定义、统一化处理、模型训练、规则输出、结果落表和解释链路，形成可持续迭代的风险评估底座。
- 形成业务闭环： 联合图像算法与 CATL 漏电流算法，将售后排查范围收敛至前1000名，在 117 项目系列 中累计拉包验证 10 台高风险车辆，并将特征/模型迭代效率从约 1 周缩短到 1 天。
1.4 English (Bullet)
Battery Thermal-Runaway Risk Profiling and Ranking System | Core Algorithm / Data Science LeadBuilt an end-to-end risk evaluation pipeline for ultra-rare thermal events, covering feature assetization, cross-platform unification, and interpretable white-box ranking for after-sales risk screening.
- Built a feature assetization platform: Led the development of li-batt-feature-platform, turning fragmented SQL / notebook feature logic into YAML + SDK + publish-pipeline managed feature assets, and built a VIN-level risk feature system around charging, discharging, parking, and DOD-cycle scenarios.
- Solved cross-platform incomparability: Designed a unification pipeline across five battery platforms using benchmark statistics, platform-wise z-score, percentile-rank projection, W-platform semantic mapping between supercharge and fast-charge behaviors, and Bayesian smoothing.
- Deployed an interpretable white-box ranking model: Under an extreme imbalance of only 24 failure samples versus 800k+ normal vehicles, used MannWhitneyModel as the production solution and organized sparse-feature typing, significance analysis, correlation de-duplication, and rule-based scoring into per-vehicle score / rank / feature explanation outputs.
- Productized the workflow: Connected feature definition, unification, model training, rule generation, result persistence, and explanation into a reusable risk-evaluation foundation.
- Closed the business loop: Narrowed after-sales inspection scope to the top 1,000 vehicles, and together with image algorithms and CATL leakage-current diagnostics, supported teardown validation of 10 high-risk vehicles within the 117-project fleet series, while reducing feature/model iteration time from ~1 week to 1 day.
1.4 English (Bullet)
Battery Thermal-Risk Profiling and Ranking System | Core Algorithm / Data Science LeadBuilt an end-to-end risk evaluation pipeline for ultra-rare thermal events, covering feature productization, cross-platform unification, and interpretable white-box ranking for after-sales risk screening.
- Productized battery behavior features: Led the development of li-batt-feature-platform, transforming fragmented SQL / notebook feature logic into YAML + SDK + publish-pipeline managed feature assets. Built a VIN-level feature space of 1,449 features, including 92 new cumulative / trend / volatility features capturing long-term exposure, behavior evolution, and stability.
- Solved cross-platform comparability: Designed a unification pipeline across five battery platforms using benchmark statistics, platform-wise z-score, percentile-rank projection, W-platform semantic mapping between supercharge and fast-charge behaviors, and Bayesian smoothing for sparse ratio features.
- Deployed an interpretable ranking model: Under an extreme imbalance of only 24 failure samples versus 800k+ normal samples, selected MannWhitney v1 as the production model and combined significance testing, sparse-feature typing, correlation clustering, and rule-based scoring into a white-box per-vehicle risk ranking engine.
- Closed the business loop: Helped narrow after-sales inspection scope to the top 1,000 vehicles, and together with image algorithms and CATL leakage-current diagnostics, supported validation of 10 high-risk vehicles within the 117-project series, while reducing iteration time from ~1 week to 1 day.

---
二、项目全景 / Project Overview
2.1 项目定义与目标
一句话定义： 基于多平台车端行为数据，构建一套面向极低频热失效风险的工况评估、风险排序与解释体系，并将结果接入业务排查链路。
核心目标：
1. 在海量车辆中尽可能将高风险对象排到前面
2. 为高风险车辆给出可解释的工况归因
3. 解决多平台异构下原始特征不可直接比较的问题
4. 将特征、模型、实验、规则和结果沉淀为可复用的平台能力
5. 与图像算法、人工排查和外部诊断能力形成闭环
2.1 EN — Project Definition & Objectives
In one sentence: Build a behavior-based risk profiling, ranking, and explanation system for ultra-rare battery thermal events across multiple battery platforms, and connect the results to real inspection workflows.
Core objectives:
1. Rank high-risk vehicles as early as possible within large fleets
2. Provide interpretable behavior-based explanations for risk
3. Solve cross-platform incomparability caused by heterogeneous battery platforms
4. Productize features, models, experiments, rules, and results into reusable infrastructure
5. Close the loop with image algorithms, manual inspection, and external diagnostics
2.2 技术难度与个人价值定位
这个项目为什么难：
- 极端不平衡： 失效样本仅 24个，正常样本 80w+，高维小样本下常规监督学习极易过拟合。
- 跨平台异构： 涉及 5个平台，在供应商、容量、标定、map 和充电语义上存在显著差异，原始特征无法直接横向比较。
- 特征体系复杂： 当前已形成 1449个 VIN 级工况特征，包含大量常值特征、稀疏特征、比例特征、强相关切片特征和长尾分布特征。
- 业务强调可解释与可排查： 业务并不需要一个单纯概率，而需要一套能够回答“为什么高风险、该先查谁、结果是否稳定”的白盒体系。
- 工程落地链路长： 从特征构造、平台统一、建模、规则落表到业务验证，必须贯通数据 → 模型 → 解释 → 排查的全流程。
我在项目中的角色与贡献：
- 主导从特征平台、统一化预处理到白盒排序模型的全链路设计与落地。
- 不把问题简化成普通二分类，而是将其重构为“排序 + 解释 + 产品化闭环”问题。
- 将统计建模、跨平台统一与工程产品化结合，推动方法从专项分析升级为长期可复用能力。
2.2 EN — Technical Challenges & My Role
Why this project was hard:
- Extreme imbalance: only 24 failure cases against 800k+ normal vehicles, making standard supervised learning highly unstable in a high-dimensional small-positive setting.
- Cross-platform heterogeneity: five battery platforms differ in suppliers, capacity, calibration, map, and charging semantics, so raw features cannot be directly compared.
- Complex feature space: the system has already grown to 1,449 VIN-level behavior features, including constant-value, sparse, ratio-based, long-tail, and strongly correlated sliced features.
- Strong demand for interpretability: the business does not only want a score—it needs explanations, ranking stability, and actionable inspection priorities.
- Long productization chain: the work must span data → feature engineering → unification → modeling → structured rule output → business validation.
My role and contributions:
- Led the end-to-end design and implementation across feature platforming, cross-platform unification, and white-box ranking.
- Reframed the problem from naïve classification into a ranking + explanation + productization problem.
- Combined statistical modeling, platform unification, and engineering productization into a reusable long-term capability.
2.3 数据与特征体系
数据规模
- 失效样本：24 台
- 正常样本：80w+ 台
- 涉及平台：5 个 battery platform
- 特征规模：1449 个 VIN 级工况特征
这套特征体系的核心，不是把字段越切越碎，而是围绕电池风险形成一套有机理指向的 VIN 级工况画像。 从电池视角看，热风险通常不是由单个瞬时值决定的，而更像是长期暴露、局部极端、行为变化、一致性恶化和工况叠加共同作用的结果。所以这套特征不是只统计“发生了什么”，还要回答：暴露了多久、出现得多频繁、均值水平如何、是否出现极端值、波动是否变大、趋势是否在恶化、这些现象发生在什么 SOC / 温度 / 电流区间。
机理导向的特征分类
从机理上看，这些特征主要在刻画五类风险信息：
- 热暴露类： 关注高温、低温、温差、环境温度等，回答电池是否长期处于高热负荷或温度一致性较差的状态。
- 电负荷类： 关注充放电电流、快充/超充、功率强度、DOD 深度等，回答电池是否长期经历高应力工况。
- SOC 使用习惯类： 关注高 SOC 停留、低 SOC 暴露、起止 SOC 区间和深充深放行为，回答电池是否长期处于更容易积累风险的使用区间。
- 一致性/离散性类： 关注压差、温差、最高最低值和波动程度，回答单体之间是否开始出现不均衡和局部偏离。
- 演化趋势类： 关注累计、趋势、波动和阶段变化，回答风险信号是偶发的，还是在持续累积、持续变坏。
按场景组织的特征层
特征场景
主要刻画内容
充电 chg_
充电时长、SOC 区间停留、温度区间暴露、电流区间分布、快充/慢充/超充行为，以及不同充电方式下的均值、极值、累计、趋势和波动。
放电 dchg_
行驶/放电过程中的电流强度、温度水平、里程负载、深放区间和过程波动，用来刻画放电压力和使用强度。
静置 stc_
静置时长、静置 SOC 分布、环境温度暴露、静置期间温度与一致性状态，补足非运行场景下的风险画像。
充电循环 / DOD chg_dod_
按起止 SOC 区间组织充电循环，重点刻画不同 DOD 深度下的压差、温差、均值水平和循环级异常，贴近老化和一致性机理。
车辆静态属性
平台、车型、交付时间、电池型号等基础信息，用来承接平台划分、分组比较和结果解释。
按统计表达方式组织的特征层
如果按“怎么表达风险”来分，这套特征又可以拆成下面几层：
表达层
典型指标
想回答的问题
均值/水平类
avg、时间加权均值
这辆车平时整体处在什么水平，比如平均温度、平均 SOC、平均电流。
极值/边界类
max、min、最高/最低单体值
有没有出现过局部极端状态，比如最高温度、最低电压、最大电流。
区间分布类
soc_{lo}_{hi}、temp_{lo}_{hi}、cur_{lo}_{hi}
风险到底集中在哪些 SOC / 温度 / 电流区间，而不是只看整体均值。
累计暴露类
sum、cumsum
某类高风险工况长期累计了多少，比如高温累计时长、高 SOC 长期停留、深放累计暴露。
频次/次数类
cnt、time_avg
异常行为是不是经常发生、单次持续多久，比如快充次数、单次充电时长。
趋势类
trend
某种风险信号是在持续加重还是持续减弱，比如高温暴露、压差、充电强度是否越来越高。
波动/稳定性类
volatility
这辆车是不是越来越不稳，比如温度、SOC、容量、充电量等行为是否波动加大。
与电池机理更贴近的指标维度
如果再往下拆，很多特征其实不是简单名字不同，而是在从不同物理维度观察风险：
- 温度维度： temp、max_temp、min_temp、temp_minus、external_temp 这类特征，分别对应平均热负荷、局部热点、最低温状态、单体温差和外部环境压力。
- SOC 维度： soc、start_soc、end_soc、soc_minus、min_soc，反映电池处于什么荷电状态、是否长期高 SOC 停留、是否频繁深充深放。
- 电压一致性维度： max_volt、min_volt、volt_minus、start_volt_diff、end_volt_diff，更贴近单体不一致、局部老化和潜在异常单体暴露。
- 电流/负载维度： cur、plus_cur、minus_cur、max_cur、min_cur，刻画充放电应力和高负载使用强度。
- 能量/里程维度： chg_energy、dchg_energy、chg_cap、dchg_cap、mile、cd_mile，描述车辆总体使用强度和能量吞吐水平。
- 行为统计维度： time、time_avg、cnt、avg_speed、max_speed，刻画某类工况是偶发，还是频繁且持续存在。
代表性特征示例
同一类风险，往往会有“水平 + 区间 + 累计 + 趋势 + 波动”多种表达方式。 比如：
- 高温暴露
  - 水平类：chg_temp_avg_2
  - 区间类：chg_temp_35_inf_sum_2
  - 累计类：dchg_temp_40_inf_cumsum
  - 趋势类：chg_temp_35_inf_sum_trend_2
- 高 SOC / 深充行为
  - 区间类：chg_soc_90_95_sum_2
  - 累计类：chg_soc_90_100_cumsum_2
  - 波动类：stc_soc_0_30_sum_volatility
- 一致性恶化
  - 水平类：chg_temp_minus_avg_2
  - 极值/区间类：chg_dod_0_10_85_90_max_volt_diff_m_avg_2
  - 趋势类：压差/温差相关 *_trend
- 负载与强度
  - 水平类：dchg_minus_cur_avg
  - 区间类：dchg_plus_cur_500_inf_sum
  - 行为统计类：chg_time_avg_2、chg_cnt_sum_2
- 静置风险画像
  - 区间类：stc_external_temp_35_inf_cumsum
  - 分布类：stc_soc_0_30_sum
  - 波动类：stc_soc_avg_volatility
所以，这 1449 个特征真正的价值，不只是“数量多”，而是它形成了一套有层次的风险表达体系：
- 先按场景覆盖充电、放电、静置和循环；
- 再按机理覆盖热、SOC、电流、电压一致性和使用强度；
- 再按统计方式覆盖均值、极值、区间、累计、频次、趋势和波动；
- 最终把“某辆车为什么可能更危险”拆成一组可计算、可解释、可持续扩展的工况证据。
2.3 EN — Data & Feature System
Data scale
- Failure samples: 24 vehicles
- Normal samples: 800k+ vehicles
- Covered platforms: 5 battery platforms
- Feature scale: 1,449 VIN-level behavior features
The core value of this feature system is not fragmentation, but mechanism-oriented risk representation. From a battery perspective, thermal risk is rarely determined by a single instantaneous value. It is more often the result of long-term exposure, local extremes, behavioral evolution, consistency deterioration, and compound operating conditions. So the feature system is designed not only to record what happened, but also to answer: how long the exposure lasted, how often it occurred, what the average level was, whether extreme values appeared, whether volatility increased, whether the trend kept worsening, and under which SOC / temperature / current ranges these patterns occurred.
Mechanism-oriented feature categories
- Thermal exposure: high temperature, low temperature, temperature delta, ambient temperature, and related signals that reflect long-term thermal stress and temperature inconsistency.
- Electrical load: charging/discharging current, fast-charge/supercharge intensity, power load, and DOD depth, describing whether the battery is repeatedly exposed to high-stress operating conditions.
- SOC usage behavior: high-SOC dwelling, low-SOC exposure, start/end SOC ranges, and deep charge/discharge behaviors, capturing long-term risk-prone usage patterns.
- Consistency / dispersion: voltage delta, temperature delta, max/min cell values, and fluctuation measures, reflecting imbalance, local deviation, and early abnormal-cell behavior.
- Evolution signals: cumulative, trend, and volatility features that distinguish occasional events from continuously accumulating and worsening risk patterns.
Organized by operating scenario
- Charging chg_: charging duration, SOC dwell ranges, temperature exposure, current-range distribution, fast/slow/supercharge behaviors, and their mean / extreme / cumulative / trend / volatility expressions.
- Discharging dchg_: discharge current intensity, temperature level, mileage load, deep-discharge ranges, and process fluctuations to characterize usage stress.
- Static / parking stc_: parking duration, SOC distribution during parking, ambient-temperature exposure, and consistency status under non-running conditions.
- Charging cycle / DOD chg_dod_: charging cycles organized by start/end SOC ranges, focusing on voltage delta, temperature delta, mean level, and cycle-level anomalies under different DOD depths.
- Static vehicle attributes: platform, vehicle type, delivery time, battery type, and other base attributes used for grouping, comparison, and explanation.
Organized by statistical expression
- Mean / level: average state, such as average temperature, SOC, or current.
- Extreme / boundary: max, min, highest/lowest cell values, capturing local extreme states.
- Interval distribution: how risk concentrates within specific SOC / temperature / current ranges instead of only at the global average level.
- Cumulative exposure: total accumulated duration or amount of high-risk operating conditions.
- Frequency / count: how often abnormal behaviors occur and how long each event lasts.
- Trend: whether risk signals are continuously intensifying or weakening over time.
- Volatility / stability: whether thermal, SOC, load, or consistency behaviors are becoming increasingly unstable.
More battery-mechanism-aligned feature dimensions
- Temperature: average thermal load, local hotspots, low-temperature state, cell temperature delta, and ambient temperature pressure.
- SOC: overall SOC level, start/end SOC, minimum SOC, deep charge/discharge, and long-term high-SOC dwelling.
- Voltage consistency: max/min cell voltage, voltage delta, start/end voltage difference, and related imbalance signals.
- Current / load: charge/discharge current, high-current exposure, peak load, and current-direction-specific stress.
- Energy / mileage: charge/discharge energy, capacity throughput, mileage, and usage intensity.
- Behavioral statistics: duration, per-event average time, count, average speed, and maximum speed.
Representative examplesA single risk pattern is often expressed through multiple layers such as level + interval + cumulative + trend + volatility.
- High-temperature exposure: chg_temp_avg_2, chg_temp_35_inf_sum_2, dchg_temp_40_inf_cumsum, chg_temp_35_inf_sum_trend_2
- High-SOC / deep-charge behavior: chg_soc_90_95_sum_2, chg_soc_90_100_cumsum_2, stc_soc_0_30_sum_volatility
- Consistency deterioration: chg_temp_minus_avg_2, chg_dod_0_10_85_90_max_volt_diff_m_avg_2, and voltage/temperature-delta related *_trend
- Load and operating intensity: dchg_minus_cur_avg, dchg_plus_cur_500_inf_sum, chg_time_avg_2, chg_cnt_sum_2
- Static-risk profile: stc_external_temp_35_inf_cumsum, stc_soc_0_30_sum, stc_soc_avg_volatility
So the real value of these 1,449 features is not just scale, but structure: they cover charging / discharging / parking / cycle scenarios, thermal / SOC / current / voltage-consistency / usage-intensity mechanisms, and mean / extreme / interval / cumulative / frequency / trend / volatility expressions, ultimately turning “why this vehicle may be riskier” into a set of computable, explainable, and extensible operating-condition evidence.
2.4 分析与建模框架（三层体系）
第一层：特征资产化平台
一句话概括： li-batt-feature-platform 不是一个“提特征脚本集合”，而是一个把特征定义、查询、编辑、监控、发布和训练串起来的统一特征工程与模型训练平台。它真正解决的，是特征工程长期处于“手工作坊”状态的问题。这个产品要解决的核心问题很明确：
- 特征管理混乱： 过去很多特征散落在 SQL、notebook 和个人脚本里，命名不统一、口径不一致、很难复用。
- 数据获取困难： 数据读取依赖底层表结构和存储细节，开发者每次都要重复处理取数、展开和批处理问题。
- 质量监控缺失： 特征好不好用，往往靠经验判断，缺少系统性的质量报告和筛选依据。
- 训练流程割裂： 特征准备、数据处理、模型训练、结果输出各自分散，难以形成稳定流水线。所以我把它设计成一个完整产品，而不是一个工具函数包。
这个产品具体包含什么功能
li-batt-feature-platform 的核心不是只有 feature SDK，而是一套分层的平台能力：
模块
核心能力
价值
feature_sdk
特征查询、编辑、索引、质量监控、发布
把特征定义、查找、修改、审核和发布统一到一个入口里，解决“特征在哪、怎么改、谁在用”这些问题。
datagrid
统一数据访问、分区读取、批量加载、写表
屏蔽底层数据存储和大规模读写细节，让特征研发不用反复处理取数和内存问题。
model_train
数据准备、训练、评估、结果输出
把特征工程和模型训练打通，形成从数据准备到风险输出的端到端流程，而不是“特征一套、训练一套”各干各的。
如果拆到用户可感知的产品功能，它至少包括下面几类：
1. 特征索引与检索： 通过 index 支持精确查询、模糊搜索、按配置批量提取，让 1000+ 特征可被快速定位和复用。
2. 特征编辑与批量导入： 通过 editor 支持单特征更新和 CSV 批量导入，让新增特征、批量迭代和口径修改变成结构化动作。
3. 版本与仓库管理： 通过 repo 管理 Git 拉取、提交、分支和同步，保证特征定义可追溯、可回滚、可协作。
4. 特征质量监控： 通过 monitor 自动生成分布、填充率、异常值、唯一值比例等质量报告，把“这个特征能不能用”从经验判断变成数据判断。
5. 特征发布与作业生成： 通过 publisher 自动把特征定义转成子查询 SQL、PySpark Job 和发布分支，打通从定义到生产运行的最后一公里。
6. 统一训练流水线： 在 model_train 中把数据准备、训练、评估和结果落表串成流水线，让特征平台不只是“产出字段”，而是真正服务模型与业务。
这个产品是怎么运转的
流程上，这个平台做的是： 特征定义 → 索引检索 → 编辑更新 → 质量监控 → 发布执行 → 数据落表 → 训练调用 → 结果回流。对应到使用方式上，就是：
- 用 FeaturePlatformSDK 作为统一入口；
- 在 YAML 中定义特征口径和分片逻辑；
- 通过索引能力快速找到目标特征；
- 通过编辑器做单条或批量更新；
- 通过监控模块先看质量，再决定是否进入建模；
- 通过 publisher 自动生成并发布作业；
- 通过 datagrid 和 model_train 进入数据处理与训练流程。这意味着后期迭代不再是“重新手搓一遍”，而是在产品框架内做增量扩展。
这个产品的意义是什么
它最大的意义，不是把提特征速度变快一点，而是把特征工程从个人经验升级成组织能力。
- 对研发效率： 把特征迭代效率从约 1 周压缩到 1 天。
- 对团队协作： 统一命名、统一版本、统一入口，减少协作混乱。
- 对质量控制： 让特征在进入模型前先经过监控与筛选。
- 对产品沉淀： 把原本只存在于脚本和经验里的逻辑，沉淀成可查询、可编辑、可追溯、可发布、可训练的产品能力。
- 对业务复用： 不只服务 TR 风险排序，也能服务 SOH 评估、特征研发和数据质量监控等更广泛场景。所以这一层真正的价值，不是“我写了个平台”，而是我把原本零散、脆弱、依赖个人的特征工程链路，变成了一套标准化、自动化、可持续扩展的产品底座。
第二层：跨平台统一与预处理
一句话概括： 这一层承接的是第一层产出的特征资产，把“可计算”进一步变成“可比较”。它不是简单归一化，而是把不同平台、不同语义、不同分布下的原始特征，逐步转换成跨平台可比较的异常表达。为什么必须有这一层： 第一层解决的是“特征能不能被稳定定义、管理和生产”，但这并不等于这些特征已经可以直接横向比较。对于 5 个 battery platform 来说，供应商、容量、标定、充电语义和分布位置都不一样。如果不先做统一化，后面的模型学到的很可能是平台差异，而不是风险差异。流程上，这一层做的是： 平台基线构建 → 平台内标准化 → 局部分位映射 → 语义对齐 → 稀疏比例平滑 → 输出统一特征矩阵。核心处理逻辑包括：
1. 构建平台 benchmark： 通过 batt_feature_benchmark_config 为不同平台沉淀 mean / std / median / quantiles / count 等正常画像，其中 benchmark 构造通常使用 gap=365，优先保证平台基线稳定。
2. 做平台内标准化： 在 feature_transform(...) 中调用 z_score_transform，先把同一平台内的原始特征转成相对平台均值和波动范围的偏离表达。
3. 做局部分位投影： 进一步调用 calculate_local_percentile_ranks(...)，把特征从“原始值”映射成“在本平台处于什么异常位置”，解决仅靠 z-score 仍不足以表达长尾和局部分布差异的问题。
4. 处理平台语义不一致： 以 W 平台为例，通过 merge_supercharge_features(alpha=2.5) 把快充和超充特征按统一语义重新映射，避免同名特征背后其实不是一回事。
5. 处理比例类特征不稳定： 对 *_ratio 类特征进一步引入 ratio_smoothed 和 Bayesian smoothing，降低小分母、低频事件带来的伪异常。
6. 输出可训练数据： 最终由 feature_transform 产出统一后的 df_healthy / z_score_df，为后续模型侧提供结构一致、可跨平台比较的输入。这一层最重要的意义，是把“平台差异”从“风险差异”里剥离出来。 做完这层之后，模型看到的不再只是原始值，而是已经带有平台内相对位置、局部异常程度和语义统一约束的风险表达。
第三层：白盒风险排序模型
一句话概括： 这层不是黑盒拟合器，而是一套按特征类型分流、按统计证据筛选、按规则加权输出的白盒风险排序系统。
线上主方案：MannWhitneyModel
MannWhitneyModel 的核心不是“把所有特征统一做一遍 MWU”，而是先判断不同特征该怎么比较，再把有意义的比较结果转成规则。主流程可以概括为： 常值识别 → 显著性分析 → 相关性去冗余 → 规则生成 → 单车打分与解释。具体逻辑如下：
1. 按全量样本做显著性分析。 对每个特征比较正常样本与失效样本分布，输出 p_value、effect_size、median_positive、median_negative 等统计量；其中并行计算用于提升大规模特征筛选效率。
2. 筛出显著特征。 仅保留 p_value < alpha 的候选特征，并按 abs_effect_size 排序，优先保留区分能力更强的特征。
3. 做相关性去冗余。 基于 _fast_corr(...) 计算特征间绝对相关性，再通过层次聚类把高度相关的一组特征收成一个簇，每簇只保留最能代表该风险模式的特征，避免模型被重复信号主导。
4. 生成白盒规则。 对保留下来的特征，结合失效组中位数和正常组中位数判断 direction 是 high 还是 low；再用失效样本中位数 neg_loc 和 MAD 尺度 neg_scale 构造规则边界，并把 abs_effect_size 作为规则权重。
5. 输出风险分数。 在 predict_proba(...) 中，不直接做黑盒预测，而是对每条规则计算样本偏离程度，再做加权汇总，最终形成单车风险分数。
6. 输出解释结果。 在 explain_predictions(...) 中，把每条规则对最终分数的贡献拆开，输出单车级 feature explanation，让业务能直接看到“为什么它高风险”。这个版本的优势在于：
- 对极低频样本场景更稳，不强依赖大规模正负样本学习复杂边界。
- 规则可以结构化保存、落表、排查和回溯。
- 风险高低能被拆回到具体特征贡献，适合业务协同。
增强版本：MannWhitneyModel_v2
MannWhitneyModel_v2 不是简单的小修小补，而是把线上方法往“更适合稀疏特征、更适合跨平台、更适合稳定解释”方向推进了一步。它的主流程可以概括为： 平台常态识别 → 特征分型 → 分路检验 → 显著特征合并 → 贪心去冗余 / 分组 → 规则评分。和 v1 相比，v2 的关键增强点在于：
1. 先按平台识别 dominant value。 通过 _get_feature_const_ratio(...) 统计每个平台每个特征的主导值和常值占比，把平台背景常态先识别出来。
2. 按常值比例给特征分型。 用 assign_label(...) 把特征分成 a / b / c 三类：
- a 类：极稀疏，更多表示“某类异常事件是否发生”；
- b 类：中度稀疏，需要先去掉平台常值再比较；
- c 类：相对连续，可以直接做分布比较。
1. 不同类型走不同检验路径。
- a 类特征先做按平台二值化，再走 Fisher 检验；
- b / c 类特征再走 Mann-Whitney，其中 b 类会先通过 _remove_dominant(...) 去掉平台常值和 NaN，避免背景主导值把差异淹没。
1. 显著性筛选更殷实。 对 b / c 类，不只看 p_value，还结合 local_effect_size 控制局部异常捕捉能力；对 a 类，则用 Fisher 结果与召回 / 误报惩罚共同决定有效性。
2. 去冗余方式更稳。 v2 不再只依赖传统层次聚类，也支持基于相关矩阵的贪心去冗余和 group scoring，把一组高度相关的特征当成一个风险簇来组织。
3. 规则表达更丰富。 规则里不仅有 feature / direction / weight，还保留 pos_boundary、pos_scale、neg_loc、neg_scale 等信息，后续既能打分，也更利于解释和调参。所以 v2 的价值，不只是“效果可能更好”，而是它把线上方法里原本隐含的一些问题显式拆开了：
- 哪些特征本质上是事件型，不该按连续变量处理；
- 哪些特征会被平台主导值掩盖，需要先去常态；
- 哪些信号是重复信号，应该按组而不是按单特征计分；
- 如何让规则既保留显著性，又保留局部异常感知能力。
2.4 EN — Analytical Framework (Three Layers)
Layer 1: Feature Assetization Platformli-batt-feature-platform is not a loose collection of feature scripts. It is a unified feature-engineering and model-training platform that connects feature definition, search, editing, monitoring, publishing, and training. It solves the long-standing “manual workshop” problem in feature engineering: fragmented SQL / notebook logic, poor reusability, weak quality control, and disconnected training workflows.
Its core modules include:
- feature_sdk for feature query, indexing, editing, quality monitoring, and publishing.
- datagrid for unified large-scale data access, partition reading, batch loading, and table writing.
- model_train for data preparation, training, evaluation, and result output.
At the product level, the platform supports feature indexing and retrieval, structured editing and batch import, repository and version management, quality monitoring, publishing-job generation, and unified training pipelines. Its operating flow is: feature definition → retrieval → editing → monitoring → publishing → table generation → model training → result feedback. The key value of this layer is not only efficiency, but turning feature engineering from individual experience into reusable organizational capability.
Layer 2: Cross-Platform Unification and PreprocessingThis layer turns feature assets from “computable” into “comparable.” Because the five battery platforms differ in supplier, capacity, calibration, charging semantics, and data distribution, raw features cannot be directly compared across platforms. Without this step, the downstream model would likely learn platform differences rather than risk differences.
The processing flow is: platform benchmark construction → platform-wise standardization → local percentile projection → semantic alignment → sparse-ratio smoothing → unified feature-matrix output.
Its main components include:
- building platform-specific benchmark statistics through batt_feature_benchmark_config
- applying platform-wise z_score_transform
- projecting features with calculate_local_percentile_ranks(...)
- aligning W-platform supercharge/fast-charge semantics through merge_supercharge_features(alpha=2.5)
- stabilizing ratio features with ratio_smoothed and Bayesian smoothing
- outputting unified df_healthy / z_score_df matrices for downstream modeling
The key value of this layer is to strip out platform difference from risk difference, so the model receives relative abnormality expressions instead of raw heterogeneous values.
Layer 3: White-Box Risk Ranking ModelThis layer is not a black-box classifier. It is a white-box risk-ranking system that routes different feature types through different statistical tests, filters signals based on evidence, and aggregates them through explicit rules.
For the production version, MannWhitneyModel follows the flow: constant-pattern handling → significance analysis → correlation de-duplication → rule generation → per-vehicle scoring and explanation. It compares normal and failure distributions, filters significant features, removes redundant correlated signals, converts retained signals into directional rules with robust centers and scales, and outputs per-vehicle score / rank / feature explanation.
MannWhitneyModel_v2 is the enhanced research version. It explicitly models dominant platform values, types features into sparse / semi-sparse / continuous groups, routes them through Fisher or Mann-Whitney paths, introduces local_effect_size, and supports greedy de-duplication and group scoring. Its value lies in making sparse-event features, masked platform baselines, and local abnormal patterns more explicitly tractable.
2.5 核心结论
这部分不只是结论，更是我在项目里实际推进的核心工作与价值沉淀。 如果只说“做了排序模型、效果还不错”，其实远远讲不出这个项目真正难的地方。这个项目真正有价值的，不是做出了一版结果，而是我围绕样本稀缺、平台异构、失效模式复杂和业务闭环要求，把问题一层层拆开、验证、修正、再沉淀成产品化能力。
结论 1：这个任务本质上不能按“普通分类”做，我把它重新定义成“风险排序 + 单车解释 + 业务闭环”问题
这不是一句口号，而是整个项目最核心的建模判断。因为场景里只有 24 个失效样本，而正常样本有 80w+，如果直接按普通二分类推进，模型很容易在小样本和高维特征下过拟合，最后给出一个看起来精确、实际上不稳定的概率。
我做的关键工作，不是直接训练模型，而是先把目标改写成更符合业务的问题：
- 业务真正关心的是哪些车要优先查，而不是一个抽象分类概率；
- 业务还要求知道为什么它排得高，否则没法协同排查；
- 业务更需要稳定的排序和解释，而不是对训练集记忆很强、对新样本很脆弱的结果。
所以我把项目从“事故分类”重构成了“风险排序 + 工况解释 + 业务排查闭环”。 这个重定义决定了后面特征体系、统一化处理和白盒模型的全部设计方向。
结论 2：我做的不是简单扩特征，而是搭了一套覆盖失效机理、行为场景和统计表达层的特征工程体系
表面上看是做了 1449 个 VIN 级特征，但真正的工作量不在“数量”，而在于我把特征工程从零散试验变成了一套有结构的风险表达体系。
这里面我实际推进了几层工作：
- 特征维度扩展： 围绕充电、放电、静置、DOD 循环等场景，把温度、SOC、电流、电压一致性、能量吞吐、行为频次等维度系统化沉淀。
- 时间表达扩展： 不只做窗口期统计，还补齐了累计型、趋势型、波动型特征，让模型能看到“长期暴露”“行为恶化”“稳定性下降”这些更贴近风险形成过程的信息。
- 复杂因子探索： 我不是停留在基础切片上，还继续往机理侧推进，比如生命周期充电强度、电流与 map 的关系、不同 SOC / 温区下的电流表现，这些都是在尝试把行为统计往风险机理靠近。
- 特征有效性验证： 不只是构造完就结束，而是持续做初步检验、TR / SOH 试验性应用、相关性分析和筛选收敛，避免把一堆噪声直接塞进模型。
这部分的价值在于，我不是在做“字段堆叠”，而是在搭一套可持续扩展的风险语言。 后面不管是做模型、做解释、做共性模式分析，底层都依赖这套特征体系。
结论 3：跨平台统一不是辅助步骤，而是整个项目最硬的一层技术工作，我把“平台差异”从“风险差异”里拆开了
这个项目里最容易被低估的工作，就是跨平台统一。因为不同平台之间差的不是一个均值、一个量纲，而是供应商、容量、标定、充电语义、分布位置都不一样。如果直接拼原始特征建模，模型学到的大概率不是风险，而是平台差异。
我在这里做的，实际上是一整套统一化链路：
- 构建 batt_feature_benchmark_config，沉淀平台基线统计；
- 研究标准化前后的分布对齐；
- 设计平台内 z-score 和本地百分位秩投影；
- 对 W 平台做快充/超充语义映射；
- 对比例特征引入 Bayesian smoothing，处理小分母和稀疏异常；
- 对旧平台样本做 projection / 映射，支撑跨平台训练和迁移分析。
这层工作真正的价值，是把“不同平台天生不同”这件事从模型里剥离出来，让模型更聚焦在异常行为和风险模式本身。 这也是为什么后面全平台训练、单平台训练、跨平台泛化分析这些事能成立。
结论 4：白盒模型这块，我不是只调参数，而是系统性地发现问题、拆解问题，再把方法一轮轮迭代出来
如果只写“最后用了 MannWhitneyModel”，会把这块工作说得太轻了。实际上这里面我做了大量模型诊断、失效模式覆盖分析和方法迭代。
我推进的工作至少包括：
- 模型异常排查与数据修复： 针对模型异常排查，修复了 249 个特征异常，并同步优化热失效特征构造算法。
- 失效模式覆盖分析： 我发现模型对一部分失效模式学得很好，但对另一部分模式学不会，于是进一步拆到“哪些模式被覆盖、哪些模式被牺牲、为什么会这样”。
- effect size 重构： 针对“全局 MWU 会稀释局部失效模式”的问题，我推进了局部 + 覆盖率加权 vs 全局计算的比较与取舍，不再只看单一全局 effect size。
- 稀疏特征分路处理： 我把特征按极稀疏 / 稀疏 / 正常拆开处理，明确了 >95%、50%-95%、<50% 的阈值逻辑，让极稀疏特征走二值化 + Fisher，稀疏特征走非常值 MWU，正常特征走连续分布比较。
- Fisher 权重逻辑重写： 我没有直接用 OR 那套在极不平衡场景下不稳定的逻辑，而是改成 Recall + FPR penalty 的分层评分，保证“宁可错杀，不可放过”的业务原则。
- 评分边界重构： 我把旧的“基于失效样本 CDF”的评分方式，重构成“基于正常样本边界 + sigmoid + effect size”的更稳健逻辑，减少少样本带来的不稳定。
所以第三层真正体现的不是我会不会调模型，而是我能不能把一个小样本、异构、强解释需求的复杂问题拆开，逐步重构成一套更稳定的方法。
结论 5：我做的工作不止停在建模，还把“为什么排成这样”拆成了一整套可分析、可验证的解释框架
很多项目做到打分就结束了，但我这里继续往下做了大量解释和分析工作，这其实也是价值很高的一部分。
我额外推进的工作包括：
- 多平台共性模式分析： 对 SV、M、CATL 以及全平台样本分别做共性模式归纳，提炼出快充多、低 SOC、高温、大电流、压差、温差、DOD 深等不同风险模式。
- 滚动预测与单/全平台对比： 持续比较单平台训练和全平台训练效果，分析什么时候过拟合、什么时候泛化更强。
- 排名解释框架： 我没有把排名当成一个黑箱结果，而是进一步解释排名为什么升、为什么降、为什么稳定，拆到 effect_size、neg_loc、neg_scale、规则权重、宽容度、偏离度等层面。
- 模型演变分析： 我去追踪随着新样本进入，哪些权重在上升、哪些在下降、哪些规则在消失、哪些模式在被强化，判断是模型进化、过拟合还是“灾难性遗忘”。
- 特征分级诊断： 对不同特征父类做权重占比、稳定性、偏离度、宽容度和 CV 分析，不只是看“模型用了什么”，还看“这些特征值不值得长期保留”。
这部分工作让项目从“有一个结果”升级成了“有一套理解结果、诊断模型、分析模式的框架”。 这也是我在项目里投入非常多精力的地方。
结论 6：我最终沉淀下来的，不是一版模型结果，而是一整套能持续跑下去的产品化和闭环能力
如果只看最终输出，会觉得这是一个风险排序模型。但从实际工作量看，我做的是：
- 特征平台化；
- 特征 ETL 与入库；
- 质量监控与协作开发；
- 跨平台统一与映射；
- 白盒排序模型与迭代；
- 月度清单半自动化输出；
- 风险工况数据云端存储与全链路追溯；
- 模型重训练、版本管理、A/B Test 和周期性风险扫描流程探索。
也就是说，我交付的不是“某次项目里做出的一个结果”，而是一套从数据、特征、模型、解释到业务应用的长期能力。
最终价值总结
如果要把这个项目的个人价值说透，我觉得最值得讲的不是“我做了一个模型”，而是下面这几件事：
- 我把一个极低频、强异构、强解释需求的问题，重新定义成了更适合业务的排序问题；
- 我构建了覆盖失效机理、行为场景和时间演化的特征体系；
- 我解决了跨平台不可比这个最难、也最关键的底层问题；
- 我持续做模型诊断、方法重构和失效模式分析，而不是只停留在调参；
- 我把结果做成了可解释、可回溯、可协同排查的产品化链路。
所以这个项目的价值，不只是“效果提升了多少”，而是我把一个原本很容易做成一次性分析的任务，做成了一套可以长期迭代、持续产出业务价值的风险评估体系。
2.5 EN — Key Findings
This section is not just about conclusions, but about what was actually built and why it mattered. The real value of the project was not simply producing one ranking model, but systematically decomposing a hard problem—extreme sample scarcity, platform heterogeneity, complex failure patterns, and strong interpretability requirements—into a reusable productized capability.
Finding 1: The problem had to be reframed from classification into ranking + explanation + inspection workflow.With only 24 failure samples against 800k+ normal vehicles, a standard binary classifier would be unstable and often misleading. I therefore redefined the task around three business questions: which vehicles should be inspected first, why they are high-risk, and whether the result can support downstream business actions.
Finding 2: The real work was not “adding more features,” but building a structured risk-expression system.The 1,449 VIN-level features were organized around battery mechanisms, operating scenarios, and statistical expressions, so that risk could be represented through exposure, extremes, evolution, consistency, and usage patterns rather than isolated raw fields.
Finding 3: Cross-platform unification was one of the hardest and most essential technical layers.I built a full pipeline of benchmark statistics, platform-wise normalization, percentile projection, semantic mapping, Bayesian smoothing, and projection logic so that the model would focus on abnormal behavior patterns instead of supplier, calibration, or platform-specific baselines.
Finding 4: The model work was a process of diagnosis and reconstruction, not just tuning.I did not stop at selecting MannWhitneyModel. I also repaired feature anomalies, compared different ranking logics, redesigned effect-size handling, introduced sparse-feature routing, and continuously analyzed which failure patterns were covered or missed.
Finding 5: I built not only a ranking model, but also an explanation and analysis framework.Beyond scoring, the project also included pattern analysis, rank interpretation, model-evolution tracking, and feature-level diagnostics, turning the output into something that business teams could discuss, validate, and act on.
Finding 6: The final deliverable was not a one-off model result, but a long-term risk-evaluation capability.What I ultimately delivered was a reusable system spanning feature platforming, ETL, quality control, cross-platform unification, white-box ranking, result storage, explanation, and periodic risk-list generation.
2.6 业务落地价值
这部分不能只写“模型有用”，真正有说服力的是：我把分析、实验、迭代和输出链路真正推进到了业务可用。 结合历代分析过程文档和当前风险清单结果，这个项目的业务价值主要体现在下面几层。
1）先从“能不能用”看：我把模型从分析稿，推进成了能持续输出风险清单的业务工具
这个项目一开始不是一个成熟产品，而是围绕 TR 风险工况不断分析、试验、修正的过程。我做的价值，不只是分析出一些规律，而是持续把这些规律往业务输出方向推进。现在已经形成的结果包括：
- 联合图像算法，把售后排查范围收敛到 前1000名，让排查从“大海捞针”变成可执行清单。
- 在 117 项目系列 中，累计拉包验证 10 台高风险车辆，说明结果已经不只是停留在离线排序，而是进入了业务验证环节。
- 月度清单输出已经推进到半自动化，风险工况数据也已经支持云端存储、链路追溯和版本管理，这意味着它开始具备持续运行基础，而不是一次性专题分析。这部分最直接的价值是：把“风险研究”推进成“风险筛查能力”。
2）再从“做了多少工作”看：这套结果不是一轮建模出来的，而是经历了持续排查、修复和实验迭代
如果只看最后结果，很容易低估工作量。但实际上，这个项目的业务价值，是靠一轮轮问题排查和实验堆出来的。我实际推进过的关键动作包括：
- 持续做多轮特征迭代，把特征扩到 1449 个 VIN 级工况特征，并补进累计型、趋势型、波动型等时间表达；
- 做特征标准化与分布对齐研究，验证标准化前后特征的可比性；
- 做复杂因子探索，继续追到充电强度、不同 SOC / 温区的电流表现等更贴机理的方向；
- 针对模型异常做专项排查，修复 249 个特征异常，并同步优化热失效特征构造算法；
- 持续比较 0905 → 1208 等多个版本效果，看各失效样本排名是不是实打实提高，而不是只在局部样本上“看起来更好”；
- 继续做单平台、全平台、滚动预测、LOO、模式覆盖等分析，判断模型到底是在进化，还是在过拟合。所以这里的业务价值，不是“我训了一个模型”，而是我把一个容易漂、容易错、容易失真的风险分析体系，持续打磨成了更稳定的业务能力。
3）从“结果质量”看：我不只是让排名变高，而是在提升模型对不同失效模式的覆盖能力
业务上真正关心的，不是某几个样本排得特别高，而是：
- 模型是不是能覆盖更多类型的失效模式；
- 原来学不会的样本，后面能不能学到；
- 排名波动是不是足够小，能不能放心拿去排查。这部分我做的不是简单看 AUC，而是持续看：
- 失效样本预测排名是否显著提升；
- 低排名样本学习能力是否提升；
- 排名波动是否降低；
- 特征可解释性是否提升；
- 单平台 vs 全平台 到底谁泛化更稳。从当前结果看，项目带来的改进不是单点的：
- 一些原来排名靠后的失效样本，经过特征修复、评分逻辑重构和稀疏特征处理后，排名明显提升；
- 模型从更偏“记住典型样本”，逐步转向“能覆盖更多模式”；
- 排名的稳定性比早期版本更好，不再那么容易被少量样本牵着跑。这类改进对业务特别重要，因为业务真正要用的是“稳定可排查”的名单，不是一次性的高光结果。
4）从“业务解释”看：我把输出从一个黑箱分数，推进成了可读、可验证、可协同的风险工况结论
真正落业务时，只有一个分数其实没法用。售后、算法、诊断团队都需要知道：为什么这辆车排高、对应哪类风险模式、是不是值得优先排查。所以我在这块多做了很多解释和归因工作：
- 按平台拆解 SV / M / CATL / 全平台 的共性模式；
- 归纳出快充多、低 SOC、高温、大电流、温差 / 压差、DOD 深等不同风险主题；
- 持续做误报 / 漏报归因、专家规则交叉验证、模式聚类和样本共性分析；
- 对排名变化进一步解释成“学不会”“学到了”“被稀释了”“规则漂移了”等不同状态。这部分的价值是把模型输出变成能被业务讨论的语言。
5）从“量化效果”看：当前结果已经能证明这套体系具备很强的筛查价值
结合当前风险清单结果，可以更具体地看到这套体系的业务价值。以 0408-X_NCM-SWD 模型版本为例：
- 总样本量 139377，有效样本量 131874，有效率约 95%；
- 其中 9 月风险批次有效样本量 3355 / 3356，有效率达到 99.9%；
- 在当前清单里，多个失效样本已经能稳定排在极高风险位置：
  - 有样本从上期 第 6 名进一步提升到 第 5 名；
  - 有样本从上期 第 3 名提升到本期 第 1 名；
  - 还有一些样本从 3377 名 → 2410 名、4430 名 → 1590 名，说明不是只有头部样本在优化，中腰部样本也在被不断往前拉。
- 这些高风险样本对应的极端工况，也已经不是模糊描述，而是能拆成：
  - 全维度恶劣
  - 高温 + 极高 SOC
  - 极端高低 SOC 使用
  - 低温 + 低 SOC 快充
  - 低温 + 低 SOC 行驶 + 激烈驾驶
  - 高温使用这说明模型已经具备两层价值：
1. 能把高风险车稳定拉到前面；
2. 能给出足够具体的工况标签，支撑后续排查和验证。
6）从长期价值看：我最终交付的不是一个排序结果，而是一套持续迭代的业务系统雏形
这部分其实最值钱。因为如果只是单次建模，业务价值很快就会衰减；但如果形成机制，它就会不断复利。目前已经沉淀出的长期价值包括：
- 风险工况平台化：特征定义、查询、编辑、监控、发布和训练逐步被统一到平台能力中；
- 风险数据资产化：工况参数、模型结果、实验记录、特征配置可以持续存储和追溯；
- 月度清单机制化：风险输出开始向周期性扫描和月度名单收敛；
- 模型迭代制度化：可以继续做版本管理、重训练触发、A/B Test 和规则演变分析；
- 跨平台复用化：后续不只是 TR，SOH 和其他风险分析场景也可以复用这套底层能力。所以这块业务价值最准确的说法不是“帮助业务找到几辆风险车”，而是我把风险分析从一次性专题研究，推到了一个可持续迭代、可持续产出名单、可持续支撑排查的系统雏形。
最后一句总结
如果要把这部分说得更实一点，我觉得最该强调的是：我做的不是一个离线模型 demo，而是把 TR 风险分析从“找到一些规律”一步步推进成“能持续出名单、能解释原因、能支撑排查、还能持续迭代”的业务能力。
2.6 EN — Business Impact
The business value of this project is not just that “the model works,” but that the whole chain—analysis, experimentation, iteration, and output—was pushed into something operationally usable.
1) From “can it be used” to “can it run continuously”The project evolved from exploratory analysis into a tool that can continuously generate risk lists. It narrowed after-sales inspection scope to the top 1,000 vehicles, supported teardown validation of 10 high-risk vehicles within the 117-project fleet series, and pushed monthly risk-list output toward a semi-automated process with cloud storage, traceability, and version management.
2) The result came from sustained diagnosis and iteration, not one round of modelingThe business value was built through repeated feature expansion, distribution-alignment research, mechanism-oriented factor exploration, anomaly repair, version comparison, and analyses across single-platform, all-platform, rolling-prediction, LOO, and pattern-coverage settings. In particular, I repaired 249 feature anomalies and continuously improved the underlying feature-construction logic.
3) The quality gain was not only “higher rank,” but better failure-pattern coverage and stabilityWhat mattered was not just pushing a few known samples to the top, but improving coverage of more failure patterns, lifting previously under-ranked cases, and reducing ranking volatility so the list could actually be trusted for inspection.
4) The output became interpretable and collaborativeInstead of a black-box score, the project produced readable risk-pattern conclusions—such as high temperature, extreme SOC usage, high current, voltage/temperature inconsistency, and deep DOD exposure—so that after-sales, algorithm, and diagnostic teams could reason about and validate the results together.
5) The current output already shows strong screening valueFor example, under model version 0408-X_NCM-SWD, the system processed 139,377 total samples with 131,874 valid samples (~95%), while the September risk batch achieved 3355 / 3356 valid samples (99.9%). Multiple failure samples moved further upward in rank, showing that not only top-ranked cases but also mid-ranked cases were being pulled forward.
6) The long-term value is a reusable business system prototypeWhat was finally delivered was not just a ranking result, but a continuously evolvable system prototype: platformized feature engineering, assetized risk data, institutionalized monthly list generation, governed model iteration, and cross-scenario reuse potential for TR, SOH, and other battery-risk analyses.
三、Mock 问答 / Mock Q&A
每道题先给“逻辑骨架”，再给中文完整回答，最后给英文版本。
Q1：你这个项目到底在做什么？ / What exactly is this project about?
骨架 / Skeleton： 极低频风险 → 不是普通分类 → 风险排序 + 工况解释 + 业务排查闭环
中文：这个项目本质上不是在做一个“TR 是否发生”的普通分类模型，而是在做一套面向极低频热失效风险的工况评估、风险排序与解释体系。因为失效样本极少，且业务最终关心的是“哪些车应该优先排查、为什么它排得高、结果能不能和图像算法及人工排查结合起来”，所以我把问题重新定义成排序问题，而不是事故分类问题。最终交付的也不只是一个模型，而是一整条从特征资产化、跨平台统一到白盒规则输出和业务验证的闭环。
English:At its core, this project is not a standard “will TR happen or not” classifier. It is a behavior-based risk profiling, ranking, and explanation system for ultra-rare thermal-risk events. Because the failure cases are extremely scarce, and the business ultimately cares about which vehicles should be inspected first, why they are ranked high, and whether the result can be combined with image algorithms and manual diagnosis, I reframed the problem as a ranking task rather than an accident-classification task. The final deliverable was not just a model, but an end-to-end loop from feature assetization and cross-platform unification to white-box rule output and business validation.
Q2：为什么不用普通分类模型？ / Why not use a standard classifier?
骨架 / Skeleton： 24 vs 80w+ → 高维小样本 → 黑盒不稳 → 业务需要解释
中文：因为这里面对的是只有 24 个失效样本 对应 80w+ 正常样本 的极端不平衡问题，而且特征数已经扩展到 1449个。在这种高维小样本条件下，普通分类模型非常容易过拟合，尤其当不同失效样本并不完全同质时，黑盒模型很容易学到不稳定边界。更关键的是，业务并不只需要一个概率，而需要解释为什么一台车高风险、它高在哪，以及这些规则能否被售后接受。所以最终我更倾向于选择稳健、可解释、可结构化落表的白盒排序方案，而不是追求一个表面上更复杂的分类器。
English:Because the setting is extremely imbalanced—only 24 failure samples versus 800k+ normal vehicles—with a feature space already expanded to 1,449 dimensions. Under this kind of high-dimensional, tiny-positive-sample regime, standard classifiers are highly prone to overfitting, especially when failure patterns themselves are not fully homogeneous. More importantly, the business does not just want a probability. It needs interpretable reasoning: why a vehicle is risky, which behaviors drive the risk, and whether the logic is acceptable to after-sales teams. That’s why I favored a robust, interpretable, structured white-box ranking approach instead of a superficially more sophisticated classifier.
Q3：跨平台统一为什么这么难？ / Why is cross-platform unification so difficult?
骨架 / Skeleton： 不是量纲差异，而是语义差异 → 要统一异常表达
中文：因为不同平台之间的问题不是简单“均值不一样”或“量纲不同”，而是特征的业务语义本身会变。不同平台在供应商、容量、标定、map 和快充/超充定义上都不同，所以同一个原始特征在平台 A 中可能代表异常暴露，在平台 B 中却只是正常状态。如果直接拼原始值建模，模型很容易把平台差异误学成风险差异。因此我做的数据统一不是简单归一化，而是逐层把特征转成“相对异常程度”：先做 benchmark，再做平台内 z-score，再做百分位秩投影，还要补一层场景语义映射和 Bayesian smoothing，最后才得到可比较的异常表达。
English:Because the challenge is not just scale mismatch—it is semantic mismatch. The five platforms differ in supplier, capacity, calibration, map, and even how fast-charge versus supercharge behavior is defined. So the same raw feature may indicate abnormal exposure on platform A but simply reflect normal baseline behavior on platform B. If you directly concatenate raw values, the model will likely learn platform differences instead of risk differences. That’s why my unification pipeline was not just normalization. I progressively converted raw features into relative abnormality expressions through benchmark statistics, platform-wise z-score, percentile-rank projection, semantic alignment, and Bayesian smoothing.
Q4：MannWhitney v1 在线上到底是怎么工作的？ / How does MannWhitney v1 actually work in production?
骨架 / Skeleton： 分平台常值识别 → 稀疏特征分型 → 显著性分析 → 聚类去冗余 → 规则评分
中文：MannWhitney v1 在线上并不是简单对所有特征统一跑一遍 MWU 检验。它更像一套统计显著性驱动的白盒规则模型。第一步，先按 battery_platform 找每个平台的 dominant value，识别各平台自己的“背景常态”；第二步，根据常值占比把特征分为极稀疏、稀疏和正常三类；第三步，不同类型特征走不同处理路径——极稀疏特征更像事件出现与否，稀疏特征先去掉常值再比较非常值部分，正常特征才直接做失效组和正常组的分布比较；第四步，对可比较特征输出 p_value、effect_size 和 direction；第五步，再做相关性聚类和去冗余，只保留能代表不同风险模式的规则；最后把这些规则转成单车风险贡献并汇总成 score / rank / feature explanation。所以它本质上是一个白盒风险排序体系，而不是单纯的统计检验。
English:MannWhitney v1 in production is not just “run MWU on every feature.” It is better understood as a significance-driven white-box rule engine. First, it identifies dominant values per battery_platform to capture each platform’s own background baseline. Second, it classifies features into ultra-sparse, sparse, and normal categories based on the ratio of dominant values. Third, each category is handled differently: ultra-sparse features behave more like binary event indicators, sparse features are compared after removing dominant values, and only normal features directly go into failure-vs-normal distribution comparison. Fourth, comparable features produce p_value, effect_size, and direction. Fifth, correlation clustering and redundancy removal are applied so that only representative rules for distinct risk patterns are retained. Finally, those rules are aggregated into per-vehicle score / rank / feature explanation. So in essence, it is a white-box risk ranking system rather than a single statistical test.
Q5：你怎么看 v2？ / How do you position v2?
骨架 / Skeleton： 不是线上版本 → 增强探索 → 解决 effect size 与稀疏评分稳定性
中文：v2 不是线上版本，但我认为它有明确的研究意义。它主要想解决三个问题：第一，全局 effect size 会稀释局部显著模式；第二，稀疏和极稀疏特征不应该用同一套逻辑评分；第三，直接基于少量失效样本去拟合评分边界不够稳定。所以 v2 引入了 local + coverage 的 effect size、针对稀疏特征的分路逻辑，以及基于正常样本边界的评分方式。这些方向本质上是在进一步优化极低频排序任务中的稳定性和解释性，只是它还没有成为当前线上主方案。
English:v2 is not the production version, but I think it has clear research value. It mainly tries to solve three issues: first, global effect size may dilute locally strong but low-coverage failure patterns; second, sparse and ultra-sparse features should not be scored with a single uniform logic; and third, directly fitting scoring boundaries from very few failure samples is unstable. So v2 introduces local + coverage-based effect size, separate sparse-feature routes, and a scoring scheme based on normal-sample boundaries. In essence, these are attempts to improve stability and interpretability in ultra-rare-event ranking, even though v2 is not the current online solution.
Q6：你的业务价值怎么量化？ / How do you quantify business impact?
骨架 / Skeleton： 不是召回事故 → 排查范围缩小 → 拉包验证 → 效率提升
中文：我不会把这个项目写成“精准预测事故”或者“直接召回了多少例 TR”，因为那不是准确口径。它真正的业务价值体现在三个层面：第一，形成了高风险车辆排序能力，并把售后排查范围收敛到前1000名；第二，联合图像算法与 CATL 漏电流算法，在 117项目系列 中累计拉包验证 10台高风险车辆，说明模型结果已经进入到业务验证闭环；第三，把特征和训练流程做成平台后，整体迭代效率从大约1周缩短到1天。也就是说，它的价值不是“神奇预测”，而是帮助业务更高效地配置排查资源，并把方法沉淀成长期能力。
English:I would never oversell this project as “accurately predicting accidents” or “directly recalling a certain number of TR cases,” because that would be inaccurate. Its business value is better measured in three ways: first, it established a high-risk ranking capability and narrowed the after-sales inspection scope to the top 1,000 vehicles; second, together with image algorithms and CATL leakage-current diagnostics, it supported validation of 10 high-risk vehicles within the 117-project fleet series, meaning the model results entered an actual business validation loop; third, once the feature and training workflows were productized, iteration efficiency improved from roughly one week to one day. In other words, the value is not “magic prediction,” but helping the business allocate inspection resources more efficiently while turning the methodology into a long-term capability.
Q7：你做的不只是一个模型，额外还做了什么？ / Beyond the model, what else did you build?
骨架 / Skeleton： 模式分析 + 排名解释 + 模型演变 + 特征诊断
中文：我做的不只是一个打分模型。其实后面还有一整套分析与解释框架。比如我会对高分样本做多平台共性模式分析，提炼出“快充多 + 低 SOC 占比高 + 大电流区间高”、“高温累计 + 包温差大 + 温度波动大”这类失效模式画像；我还会去解释排名为什么升、为什么降、为什么稳定，把它和新样本加入后的权重变化、偏离度变化和宽容度变化联系起来；另外，我也做规则级的稳定性诊断，区分哪些特征是真正稳定的强信号，哪些只是偶然被模型利用的边缘信号。这些工作让项目从“有个模型”变成“理解模型和失效模式”的体系。
English:I built much more than a scoring model. I also developed an entire layer of analysis and interpretation. For example, I performed multi-platform common-pattern analysis on high-scoring vehicles and summarized failure archetypes such as “frequent fast charging + high low-SOC share + high high-current exposure” or “high temperature accumulation + large pack temperature delta + high annual temperature volatility.” I also analyzed why rankings rise, fall, or remain stable, linking those changes to shifts in rule weights, deviation strength, and tolerance width as new samples are added. On top of that, I performed rule-level stability diagnostics to separate genuinely stable strong signals from marginal signals that the model happened to exploit. These additions turned the project from “having a model” into a system for understanding both the model and the failure patterns.

---
四、TR 风险排序技术备查 / TR Risk Ranking Technical Reference
4.1 先说整体：MannWhitneyModel 到底是什么
MannWhitneyModel 不是“用 Mann-Whitney 检验做个特征筛选”这么简单，它本质上是一套面向极低频失效场景的白盒风险排序系统。它的目标不是学一个复杂决策边界，而是从大量特征里找出哪些特征在统计上能稳定地区分正常样本和失效样本，再把这些差异组织成可解释、可落表、可逐车打分的规则系统。从系统设计上看，它大致分成五步：
1. 先分析哪些特征真的有差异；
2. 再去掉重复表达同一风险模式的冗余特征；
3. 把留下来的特征转成规则；
4. 用规则给每台车打分和排序；
5. 再把每条规则的贡献拆回来做解释。所以它和普通分类器最大的区别在于：
- 普通分类器更关心整体分类边界；
- MannWhitneyModel 更关心“哪条风险证据成立、证据强度有多大、这辆车踩中了哪些证据”。这就是为什么它特别适合当前这个场景：样本少、特征多、要求解释、还要能进业务链路。
4.1 EN — What MannWhitneyModel really is
MannWhitneyModel is far more than “feature selection with a Mann-Whitney test.” At its core, it is a white-box risk-ranking system for ultra-rare failure scenarios. Its goal is not to learn a complex decision boundary, but to identify which features can stably distinguish normal vehicles from failure cases in a statistical sense, and then convert those differences into interpretable, structured, per-vehicle scoring rules.From a system-design perspective, it works in roughly five steps:
1. identify features with meaningful statistical differences;
2. remove redundant features that express the same risk pattern;
3. convert the retained features into explicit rules;
4. score and rank each vehicle with those rules;
5. decompose rule contributions for explanation.Compared with a standard classifier, the core difference is that:
- a standard classifier focuses on the overall decision boundary;
- MannWhitneyModel focuses on which pieces of risk evidence hold, how strong they are, and which ones a vehicle actually triggers.That is exactly why it fits this project: few positive cases, many features, strong interpretability requirements, and direct business use.
4.2 为什么这里用 Mann-Whitney，而不是直接上黑盒模型
4.2.1 统计学上的原因
当前场景里，失效样本只有 24 个，正常样本 80w+，而且特征数已经扩展到 1449 个。这种场景最麻烦的地方在于：
- 正负样本极度不平衡；
- 不同失效样本并不完全同质；
- 特征里有大量稀疏项、切片项、比例项、长尾项；
- 业务还要求“为什么高风险”必须能讲清楚。Mann-Whitney U 检验本质上是一个非参数秩和检验，它不假设特征服从正态分布，也不要求样本量很大。它关注的是：失效样本的值，整体上是不是更偏向正常样本分布的一侧。直观点说：
- 如果一个特征在正常样本里大多偏低，但失效样本里大多偏高，说明这个特征有风险区分能力；
- 如果两个分布混在一起，那它就没什么价值。在这个项目里，Mann-Whitney 的好处有三点：
1. 对长尾分布更稳；
2. 不依赖复杂参数化分布假设；
3. 天然适合把“区分能力”转成特征级证据。
4.2.2 业务上的原因
业务并不想听“模型认为这辆车的 logit 是多少”。业务真正想知道的是：
- 它为什么高风险；
- 是高温问题、低 SOC 问题、快充问题，还是一致性问题；
- 如果要排查，先排什么。所以模型不只是要“分得开”，还要解释得出。而 MannWhitneyModel 这种按特征→规则→分数的设计，天然比黑盒更适合这件事。
4.2 EN — Why Mann-Whitney instead of a black-box model
Statistically, this is an extremely difficult setting: only 24 failure cases, 800k+ normal vehicles, and 1,449 features. The challenge comes from extreme imbalance, heterogeneous failure patterns, many sparse / sliced / ratio / long-tail features, and a strong requirement for interpretability.The Mann-Whitney U test is a non-parametric rank-sum test. It does not assume normality and does not rely on large-sample parametric approximations in the same way a typical Gaussian-based method would. What it really asks is: are failure samples systematically shifted to one side of the normal-sample distribution?In plain language:
- if a feature is usually low in normal vehicles but usually high in failure cases, it likely carries risk-discrimination power;
- if the two groups are fully mixed together, the feature is not very useful.Its advantages here are clear:
1. it is more stable under long-tail feature distributions;
2. it avoids strong parametric assumptions;
3. it naturally turns “separation ability” into feature-level evidence.
From the business side, the team does not care about an abstract logit. What they need to know is:
- why a vehicle is risky;
- whether the issue is related to temperature, low SOC, fast charging, or consistency;
- what should be checked first.So the model must not only separate samples, but also explain them. A feature → rule → score design is naturally more suitable than a black-box predictor.
4.3 MannWhitneyModel v1 的技术细节与原理
4.3.1 输入与输出
从实现上看，v1 接收的是一个宽表特征矩阵 X 和标签 y：
- X：每行是一台车，每列是一个特征；
- y：0 表示正常，1 表示失效。它最终产出三个核心结果：
1. rules_：模型选中的规则表；
2. predict_proba(...)：每台车的风险分数；
3. explain_predictions(...)：每台车每个特征的贡献分解。所以它不是训练完只得到一个黑盒参数矩阵，而是得到一张结构化规则表。
4.3.2 Stage 1：显著性分析
v1 的第一步，是对每个特征做正常样本 vs 失效样本的差异分析。这里主要输出几个统计量：
- p_value：差异是否显著；
- effect_size：差异强度多大；
- median_positive / median_negative：正常组和失效组的中位数位置；
- direction：这个特征是“越大越危险”还是“越小越危险”。
原理解释
Mann-Whitney 的 U 统计量，等价于比较两组样本在秩上的相对位置。它不关心均值差，而是关心分布位置差。effect_size 在这里的作用，本质上是把“统计显著”进一步变成“业务上有多强的区分能力”。因为在大样本里，很多非常小的差异也可能显著；但业务不关心“显著但没啥区别”的特征，业务关心的是能真正把失效样本往前拉的特征。所以这里的判断逻辑不是只看 p 值，而是：
- 先看是否显著；
- 再看 effect size 是否足够大；
- 最后再进入后续规则构建。
为什么用中位数而不是均值
这里代码里大量用的是 median_positive、median_negative，而不是 mean。原因很简单：
- 特征分布长尾严重；
- 少数极端值会把均值拉偏；
- 中位数更稳，更适合拿来做规则中心。
4.3.3 Stage 2：相关性去冗余
显著特征出来后，不能直接全塞进模型，因为这里会有大量“同一个风险模式的重复表达”。比如：
- 高温暴露可能同时体现在 chg_temp_avg_2、chg_temp_35_inf_sum_2、chg_temp_35_inf_sum_trend_2；
- 低 SOC 风险可能同时体现在多个相邻 SOC 分段。如果全部保留，模型会被同一类信号重复投票，导致：
- 权重失真；
- 解释重复；
- 排名对某个模式过度敏感。所以 v1 做了一层相关性去冗余。
_fast_corr(...) 的原理
代码里专门实现了 _fast_corr(...)，不是直接用 pandas.corr()，原因是：
- 特征多；
- 矩阵大；
- 有 NaN / inf；
- 标准实现速度太慢。这个函数本质上是自己用矩阵运算实现了一版分块 Pearson 相关系数计算：
- 先把非有限值处理掉；
- 用 mask 标记有效元素；
- 分块做矩阵乘法，分别算共同样本数、和、平方和、协方差、方差；
- 再恢复出相关系数矩阵。它背后的计算机原理其实很典型：
- 块计算（chunking）：避免一次性算超大矩阵导致内存爆；
- 向量化（vectorization）：用矩阵乘法代替 Python 层循环；
- 数值稳定性处理：遇到 inf / 溢出时自动切到更高精度。算出相关矩阵之后，再基于相关性阈值和层次聚类，把高度相关的特征聚成簇，每个簇只留一个代表特征。
为什么这里要层次聚类
层次聚类的意义，不是为了聚类本身，而是为了做一种风险模式压缩：
- 把表达同一模式的一组特征收拢；
- 防止“多列相似特征”挤爆权重；
- 让每条规则尽量代表一个独立信号源。
4.3.4 Stage 3：规则生成
去冗余之后，v1 会把保留下来的特征转成规则。一条规则通常包含：
- feature：是哪一列；
- direction：high 还是 low；
- weight：这条规则的重要性；
- neg_loc：失效样本中心位置；
- neg_scale：失效样本离散尺度。
direction 的原理
如果失效样本中位数高于正常样本中位数，就说明“越大越危险”，记为 high；反之是 low。
neg_loc / neg_scale 的原理
这里本质上是在用失效样本分布构造一个“风险中心”。
- neg_loc 可以理解成该特征下，失效样本最典型的位置；
- neg_scale 则表示失效样本围绕这个中心有多分散。从统计学上看，这有点像给每条规则都配了一个简化版的一维风险分布。
为什么用 MAD 尺度
这里用的是 MAD（Median Absolute Deviation）风格的稳健尺度，而不是标准差。原因是：
- 失效样本本来就少；
- 再用标准差很容易被极端点带偏；
- MAD 对离群值更稳，更适合小样本失效组。
4.3.5 Stage 4：打分逻辑 predict_proba(...)
v1 的 predict_proba(...) 不是概率模型意义上的严格后验概率，而更像一个归一化后的风险证据汇总分数。其核心逻辑是：
1. 对每条规则，看这台车在该特征上离风险中心有多接近；
2. 根据 direction 决定看高侧还是低侧；
3. 用基于正态 CDF 的 violation score 把“偏离程度”映射到 0~1；
4. 再乘以该规则权重；
5. 最后把所有规则汇总，得到总分。
为什么这里会用 CDF
CDF 的作用是把原始值转换成一种“相对落在风险区域多深”的分数。它的好处是：
- 连续平滑；
- 不会像硬阈值那样一下子跳变；
- 更容易把不同规则统一成可累加的分数。
为什么要 clip 到 1% 和 99%
在 explain_predictions(...) 里可以看到，代码会把值裁到 norm.ppf(0.01) 和 norm.ppf(0.99) 之间。这么做的原因是避免极端值把单条规则贡献放大得离谱。本质上是一个鲁棒性保护：
- 防止某个极端离群点让分数失真；
- 让解释更稳定；
- 防止模型被少数超异常值“劫持”。
4.3.6 Stage 5：解释逻辑 explain_predictions(...)
这一步很关键，因为它决定了模型能不能真正进业务。原理上，它不是 SHAP，但做的是SHAP 风格的白盒贡献分解：
- 对每条规则单独计算该样本的 violation score；
- 乘以权重得到该规则对总分的贡献；
- 所有规则贡献相加，等于最终 prediction。输出结果里通常包括：
- 每个特征贡献值；
- prediction：总分；
- base_value：基准值，这里通常接近 0。所以它的意义不是“解释一个黑盒”，而是直接把白盒模型拆开给你看。
4.3 EN — Technical details and principles of MannWhitneyModel v1
Input and outputImplementation-wise, v1 takes a wide feature matrix X and label vector y:
- X: each row is a vehicle and each column is a feature;
- y: 0 means normal, 1 means failure.It outputs three main artifacts:
1. rules_: the structured rule table selected by the model;
2. predict_proba(...): the risk score of each vehicle;
3. explain_predictions(...): the feature-level contribution breakdown for each vehicle.So instead of learning an opaque parameter matrix, it produces a structured rule system.
Stage 1: significance analysisThe first step compares normal and failure distributions feature by feature. The main outputs are:
- p_value: whether the difference is statistically significant;
- effect_size: how strong the separation is;
- median_positive / median_negative: central locations of the two groups;
- direction: whether larger values are riskier or smaller values are riskier.
The principle is simple: the Mann-Whitney U statistic compares relative rank positions rather than means. In this project, effect_size is used to turn “statistically significant” into “business-relevant separation strength,” because in large samples tiny but useless differences can also become significant. That is why the logic is not “p-value only,” but rather: significant first, strong enough second, rule construction next.
Median is used instead of mean because the feature distributions are strongly long-tailed, and a few extreme values can distort the mean too easily.
Stage 2: correlation de-duplicationSignificant features cannot all be kept, because many of them are repeated expressions of the same risk pattern. v1 therefore applies a de-duplication step.
The _fast_corr(...) function is a custom chunked Pearson-correlation implementation rather than a direct call to pandas.corr(), because the feature space is large, the matrix is wide, NaN / inf values exist, and the standard implementation is too slow. Its underlying computing ideas are:
- chunking, to avoid memory explosion on huge matrices;
- vectorization, using matrix operations instead of Python loops;
- numerical-stability handling, switching precision when overflow or inf appears.
After correlation is computed, hierarchical clustering is used to group highly correlated features, and each cluster keeps only one representative signal. The point is not clustering for its own sake, but compressing duplicated risk patterns.
Stage 3: rule generationAfter de-duplication, retained features are converted into rules. A rule typically contains:
- feature
- direction
- weight
- neg_loc
- neg_scale
direction is determined by comparing medians: if the failure-group median is higher, the rule is high; otherwise it is low.
neg_loc and neg_scale together define a simplified one-dimensional risk center and risk spread for that feature. The scale is based on MAD-style robust dispersion rather than standard deviation, because failure samples are few and standard deviation is too easily distorted by outliers.
Stage 4: scoring logic in predict_proba(...)The output of predict_proba(...) is not a strict Bayesian posterior probability. It is better understood as a normalized aggregation score of risk evidence.The logic is:
1. measure how close the vehicle is to the risk center for each rule;
2. use direction to determine which side matters;
3. map the deviation into a 0–1 violation score through a normal-CDF-based transformation;
4. multiply by the rule weight;
5. sum everything into a final score.
CDF is used because it gives a smooth continuous score instead of a hard threshold jump, which makes different rules easier to combine.
The clipping to 1% and 99% in explain_predictions(...) is a robustness safeguard. It prevents extreme outliers from dominating a single rule contribution, keeps explanations stable, and avoids score hijacking by a few abnormal points.
Stage 5: explanation in explain_predictions(...)This step determines whether the model can actually enter business workflows. It is not SHAP, but it performs a SHAP-like white-box contribution decomposition:
- compute the violation score of each rule for a given sample;
- multiply by the rule weight;
- sum all rule contributions to recover the final prediction.
The output usually includes feature-level contributions, total prediction, and a near-zero base_value. So it is not “explaining a black box”; it is opening the white-box model and showing how it works directly.
4.4 MannWhitneyModel_v2 的技术细节与原理
v2 的意义不在于“换了个版本号”，而在于它把 v1 里很多隐含问题显式化了。
4.4.1 Stage 0：按平台识别常态 _get_feature_const_ratio(...)
v2 一上来不是先跑 MWU，而是先做平台级常态识别。
为什么这步重要
在这种特征体系里，有很多特征天然是：
- 大部分样本都为 0；
- 或者大部分样本都卡在某个固定值；
- 而且不同平台这个“固定值”可能还不一样。如果不先识别这种 dominant value：
- 模型会把“平台默认值”误当成有效信号；
- 稀疏特征会因为大量常值把差异淹没；
- 真正的少量异常反而不显著。
这个函数在干什么
_get_feature_const_ratio(...) 做两件事：
1. 对每个平台、每个特征，找 dominant value；
2. 统计这个 dominant value + NaN 占所有样本的比例。这里的判定逻辑很讲究：
- 如果一个值出现频率远超第二高频值，就把它视为 dominant；
- 否则不强行认定。这本质上是在做一种平台背景建模：先知道“正常世界里大家平时都长什么样”，后面才能识别异常。
4.4.2 特征分型 assign_label(...)
v2 根据常值比例给特征打标签：
- a：>=95%，极稀疏；
- b：50%~95%，中度稀疏；
- c：<50%，相对连续。
这背后的原理
不是所有特征都适合做连续分布比较。所以这个分型，本质上是先回答一个问题：这个特征的数据生成机制是什么？ 不同生成机制，后面就应该用不同检验路径。
4.4.3 _remove_dominant(...) 的原理
对 b 类特征，v2 会先把各平台 dominant value 和 NaN 去掉，再做比较。这一步本质上是在做背景剥离：先把平台常态去掉，再比较异常尾部。从实现上，这里更接近一种按平台广播 + 矩阵过滤思路，避免 Python 层逐行逐列循环。
4.4.4 局部 effect size local_effect_size(...)
这是 v2 很重要的一个思想升级。它把 effect size 拆成两个维度：
1. breadth（广度）：有多少失效样本越过了正常样本的高/低百分位基准线；
2. intensity（强度）：这些越界失效样本和正常样本相比，有多强的分布差异。然后再把它们合成一个局部 effect size。这其实是在解决“广覆盖 vs 高强度”的平衡。
4.4.5 Fisher 路径的原理
对 a 类极稀疏特征，v2 不再强行做 MWU，而是走二值化 + Fisher 检验。因为这类特征更像“某事件有没有发生”，而不是一个连续幅值问题。
4.4.6 Fisher 权重为什么不用 OR，而改成 Recall + Penalty
用户历史分析里已经明确指出，直接用 OR 在极端不平衡下不稳。所以后面改成了更贴业务的逻辑：
- Recall：抓住多少失效样本；
- Penalty：误报有多少；
- 再用一个惩罚系数平衡两者。这背后不是纯统计最优，而是业务风险偏好建模。
4.4.7 group scoring / 贪心去冗余
v2 里还有一个很重要的升级，就是不再只把特征当独立原子，而是允许把一组相关特征当成一个 group。它的意义，是往“模式级评分”迈一步，而不是永远停留在列级评分。
4.4 EN — Technical details and principles of MannWhitneyModel_v2
The meaning of v2 is not just “a new version number.” It makes many previously implicit issues in v1 explicit and more controllable.
Stage 0: platform-level baseline recognition with _get_feature_const_ratio(...)Instead of running MWU immediately, v2 first performs platform-level baseline recognition. This matters because many features are naturally dominated by zeros or fixed values, and those dominant values may differ by platform.
_get_feature_const_ratio(...) does two things:
1. finds the dominant value of each feature on each platform;
2. measures how much of the sample mass is occupied by that dominant value plus NaN.
This is essentially background modeling: first learn what “normal baseline behavior” looks like on each platform, then detect meaningful abnormality later.
Feature typing with assign_label(...)v2 labels features according to dominant-value ratio:
- a: >=95%, ultra-sparse
- b: 50%~95%, moderately sparse
- c: <50%, relatively continuous
The key principle is that not all features should be compared as continuous distributions. The model first asks: what kind of data-generating mechanism does this feature have? Different mechanisms should follow different testing routes.
Background stripping with _remove_dominant(...)For b-type features, v2 removes dominant values and NaNs before comparison. This is a form of background stripping: remove the platform baseline first, then compare the abnormal tail. Implementation-wise, it is close to a platform-wise broadcasting + matrix filtering strategy rather than slow row-by-row loops.
Local effect size with local_effect_size(...)This is one of the most important upgrades in v2. It decomposes effect size into:
1. breadth: how many failure samples exceed high/low percentile baselines of the normal group;
2. intensity: how strongly those exceeded failure samples differ from normal samples.These are then combined into a local effect size, which explicitly balances coverage versus strength.
Fisher route for ultra-sparse featuresFor a-type features, v2 no longer forces MWU. Instead, it uses binarization + Fisher exact test, because these features behave more like event-occurrence indicators than continuous measurements.
Why Fisher weights use Recall + Penalty instead of ORHistorical analysis already showed that odds ratio is unstable under extreme imbalance. So the weighting logic was redesigned into:
- Recall: how many failure samples are captured;
- Penalty: how many false positives are introduced;
- a balancing penalty factor between the two.This is not pure statistical optimality; it is business risk-preference modeling.
Group scoring / greedy de-duplicationv2 also moves beyond treating every feature as an isolated atom. It allows groups of correlated features to form a scoring group, which is a step from column-level scoring toward pattern-level scoring.
4.5 后续分析的各种原理
这部分是你后面分析体系最容易被低估的地方，其实也很值钱。
4.5.1 排名为什么升 / 降 / 稳定
这个分析框架背后的核心思想是：排名变化，本质上是规则权重、风险中心和分布宽容度一起变化的结果。对应到模型里，主要看三类量：
- weight：哪类特征更有话语权；
- neg_loc：风险中心往哪边移动；
- neg_scale：失效模式是更聚焦还是更分散。所以：
- 排名升高：说明新规则或新样本让这辆车更贴近风险中心；
- 排名降低：说明风险中心移开了，或原规则被稀释；
- 排名稳定：说明模型的“核心价值观”没怎么变。
4.5.2 单平台 vs 全平台训练
这个分析原理的核心不是“谁分数高”，而是：
- 单平台模型会不会因为样本太少而过拟合；
- 全平台模型会不会因为样本太杂而稀释模式。所以这个分析本质上是在比较：纯度 vs 稳定性。
4.5.3 共性模式分析
共性模式分析的本质，是把“模型分高了”进一步翻译成“到底是哪类失效机制在重复出现”。它不是严格监督学习，而更像一种统计解释 + 机理归因混合方法。
4.5.4 特征分级诊断
这套分析的意义在于区分：
- 哪些是长期稳定的强信号；
- 哪些是偶然进来的边缘信号；
- 哪些虽然有权重，但其实没物理意义。所以它本质上是在做模型规则审计。
4.5 EN — Principles behind the downstream analyses
This downstream analysis layer is easy to underestimate, but it is actually one of the most valuable parts of the project.
Why rankings rise / fall / stay stableThe core idea is that ranking changes are jointly driven by:
- weight: which features gain or lose influence;
- neg_loc: how the risk center shifts;
- neg_scale: whether the failure pattern becomes tighter or more diffuse.So:
- a higher rank means the vehicle becomes closer to the current risk center;
- a lower rank means the center moves away or previous rules are diluted;
- a stable rank means the model’s core logic is relatively unchanged.
Single-platform vs all-platform trainingThe key question is not whose score is higher, but whether a single-platform model overfits due to too few samples, or whether an all-platform model dilutes meaningful patterns because the population is too heterogeneous. So this comparison is fundamentally about purity versus stability.
Common-pattern analysisIts purpose is to translate “the model scores this sample highly” into “which failure mechanism is repeatedly appearing.” In practice, this is a hybrid of statistical interpretation plus mechanism attribution rather than a pure supervised-learning task.
Feature-tier diagnosticsThis analysis helps distinguish:
- long-term stable strong signals,
- marginal signals that appear only occasionally,
- weighted signals that may not have real physical meaning.So in essence, it is a form of model-rule auditing.
4.6 feature_sdk 里涉及的计算机原理
这部分如果面试里能讲清楚，会很加分，因为它证明你不是只会调模型，还能把方法做成产品。
4.6.1 FeaturePlatformSDK 的软件设计思想
这个 SDK 的核心思想，其实就是典型的门面模式（Facade Pattern）。因为底层其实有很多组件：repo、index、editor、monitor、publisher。FeaturePlatformSDK 做的事，是把这些复杂子系统统一包装成一个入口，降低系统复杂度暴露面。
4.6.2 职责分离（Separation of Concerns）
每个模块只做自己的事：
- repo：管 Git 和版本；
- index：管查询和索引；
- editor：管修改配置；
- monitor：管质量分析；
- publisher：管发布作业；
- datagrid：管数据访问；
- model_train：管训练流水线。这样设计的好处是更好维护、更好测试、更容易协作。
4.6.3 索引系统 index 的原理
index 的本质，是把 YAML 配置解析成一个内存倒排索引 / 映射索引，让查询从“全量扫文件”变成近似 O(1) 的快速查找。
4.6.4 编辑器 editor 的原理
editor 解决的是“怎么安全地改配置”。这里的核心原理是：
- 结构化配置管理；
- 声明式编辑；
- 版本控制集成。
4.6.5 监控系统 monitor 的原理
这个模块本质上是一个特征质量审计系统。它通过填充率、唯一值比例、分布偏态、异常值等统计指标，提前判断特征是否值得进入模型。
4.6.6 发布器 publisher 的原理
publisher 本质上是在做：把特征定义自动编译成可执行数据作业。它背后的关键原理包括：
- 模板渲染；
- 任务编排；
- 代码生成；
- 版本发布。这很像一个小型 DSL 编译器：YAML 是声明式语言，publisher 是编译器，SQL / Spark Job 是目标代码。
4.6.7 datagrid 的原理
datagrid 的关键价值，是把底层大规模数据访问抽象成统一接口。涉及的原理包括：
- 抽象层封装；
- 迭代器模式；
- 分区读取；
- 批量写入。
4.6.8 model_train 的原理
这层本质上是一个训练流水线编排器。核心思想是把数据准备、模型选择、参数注入、训练、评估、结果输出统一到一条 pipeline 里。背后的设计思想包括：
- 工厂模式；
- 配置驱动执行；
- 可复现性。
4.6 EN — Computer-science principles behind feature_sdk
This part matters a lot in interviews, because it shows that the work was not only about modeling, but also about turning methods into a productized system.
FeaturePlatformSDK: Facade PatternThe SDK is essentially a textbook Facade Pattern. Underneath it are multiple subsystems—repo, index, editor, monitor, publisher—but the SDK wraps them behind one unified interface, reducing exposed system complexity.
Separation of ConcernsEach module owns a narrow responsibility:
- repo: Git and version control
- index: query and indexing
- editor: configuration editing
- monitor: quality analysis
- publisher: publishing jobs
- datagrid: large-scale data access
- model_train: training pipelinesThis improves maintainability, testability, and collaboration.
index: retrieval-system thinkingThe index module parses YAML feature definitions into an in-memory inverted / mapping index, so later queries become fast lookups instead of repeated full scans over config files.
editor: structured configuration editingThe editor module is about safe config mutation. Its key ideas are:
- structured configuration management instead of raw string editing;
- declarative editing instead of manual imperative changes;
- integration with version control for traceability and rollback.
monitor: feature-quality auditingmonitor is essentially a feature-quality audit system. It evaluates fill rate, uniqueness ratio, skewness, outliers, and related statistics before a feature enters downstream modeling.
publisher: declarative-to-executable compilationpublisher effectively compiles feature definitions into executable data jobs. Its main ideas include:
- template rendering,
- task orchestration,
- code generation,
- versioned publishing.It is very close to a small DSL compiler: YAML is the declarative language, publisher is the compiler, and SQL / Spark jobs are the target code.
datagrid: large-scale data-access abstractiondatagrid abstracts large-scale data access behind a unified interface. The underlying ideas include abstraction-layer encapsulation, iterator-style batched reads, partition-aware access, and batch writing.
model_train: pipeline orchestrationmodel_train is fundamentally a training-pipeline orchestrator. It unifies data preparation, model selection, parameter injection, training, evaluation, and result output into one pipeline. The design ideas behind it include the Factory Pattern, configuration-driven execution, and reproducibility.
4.7 面试时怎么讲这一大段
如果对方深挖，你可以按这条顺序讲：
1. 先讲为什么不用普通分类器；
2. 再讲 Mann-Whitney 如何把差异转成规则；
3. 再讲 v2 为什么要显式处理稀疏和局部模式；
4. 再讲你怎么分析排名变化、模式覆盖和规则演化；
5. 最后讲 feature_sdk 背后的门面模式、编译式发布和大数据访问抽象。这样讲出来，别人会感觉你不是只会“跑模型”，而是从统计、工程、产品、业务四层都想过。
4.7 EN — How to present this in an interview
If the interviewer goes deep, a clean sequence is:
1. explain why a standard classifier was not appropriate;
2. explain how Mann-Whitney-based statistics were turned into rules;
3. explain why v2 explicitly handles sparse features and local patterns;
4. explain how ranking change, pattern coverage, and rule evolution were analyzed;
5. explain the feature_sdk side through Facade Pattern, compiler-style publishing, and large-scale data-access abstraction.If you present it this way, you sound like someone who thought through the project from statistics, engineering, product design, and business application rather than someone who only trained a model.
4.8 一句话面试总结 / One-Liner for Interviews
项目版： 我没有把 TR 做成一个普通分类器，而是围绕 MannWhitneyModel 构建了一套适配极低频失效场景的白盒风险排序体系：前面用特征平台沉淀和跨平台统一把原始行为信号转成可比较的异常表达，中间用显著性分析、稀疏特征分型、相关性去冗余和规则评分构建单车风险分数，后面再通过解释、模式分析和规则审计把结果真正接到业务排查链路里。
Project-specific version: Instead of building TR as a standard classifier, I built a white-box risk-ranking system around MannWhitneyModel for ultra-rare failure settings: the upstream feature platform and cross-platform unification convert raw behavior signals into comparable abnormality expressions; the core model uses significance analysis, sparse-feature typing, correlation de-duplication, and rule scoring to produce per-vehicle risk scores; and the downstream explanation, pattern analysis, and rule auditing connect the result to real inspection workflows.
五、使用指南 / How to Use This Document
场景 / Scenario
推荐章节 / Recommended section
投简历 / Resume submission
一（Resume），按需选择中文/英文、一段式/Bullet 式
准备面试 / Interview prep
二（项目全景）+ 三（Mock 问答）
技术深挖准备 / Deep-dive technical prep
四（TR 风险排序技术备查）
后续迭代 / Future iterations
继续压缩简历 bullet、补充高频面试题、细化 MannWhitney 代码级流程与敏感口径边界