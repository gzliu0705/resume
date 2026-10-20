# Teya Data Scientist：one-page CV 匹配评估与简修方案

**评估基准：**[当前通用一页 TeX](../../../profile/resumes/WentworthLiu_General_DS_OnePage.tex)；与 [JD](../role/jd.md) 对照，并按[证据索引](../../../evidence/README.md)划定公开表述边界。2026-10-20 初评，仅是人工判断，不是 ATS 得分或录用概率。以下是**定制前的评估记录**；同日已按用户要求完成[专属 TeX](../source/WentworthLiu_Teya_Data_Scientist.tex)和[一页 PDF](WentworthLiu_Data_Scientist.pdf)，实际选择见[岗位档案](../README.md)。

**总体判断：值得投递，约 7/10（主观匹配度）。**Python、SQL、统计方法、真实世界脏数据、特征工程、风险排序与部署监控吻合；最大缺口是没有信贷违约、还款表现、商户贷款定价、信贷决策系统的直接经历。JD 将金融/信贷经验列为 plus 而非硬性条件；若补入已确认的东吴研究经历，可以说明金融兴趣，但仍不等于信贷建模。另须核实 4 天/周伦敦现场办公的入职可行性。

| JD 要点 | one-page 中的证据 | 判断和不可跨越的边界 |
| --- | --- | --- |
| 早期职业阶段；工程/定量学历，统计与 ML | 2024 年起 Li Auto Data Scientist、2023 年 ByteDance 数据分析；南京大学材料专业本科、计算材料硕士及论文 | 符合经验和定量基础。本人带项目不等于人员管理；JD 强调跟随资深同事工作，简历不宜用过多“leadership”掩盖动手分析能力。 |
| Python、SQL、真实数据探索与特征工程 | Skills 中有 Python、SQL、PySpark；Li Auto 1.5k+ 行为特征与离线 Feature Store、ByteDance 多源 ETL | 强匹配。可以突出质量校验、数据血缘与复用，不写未证实的商户交易特征。 |
| Credit risk / pricing models；贷款决策 | Li Auto 极少数安全案例的相对风险排序和分层调查 | 方法可迁移，**并非信用评分、违约概率、贷前决策或定价**；不得将 93%/前 2% 描述成贷款模型结果。 |
| 监测、模型漂移排查、部署 | 月度 Docker 批量评分、校验、API 交付和监控；分类系统每周依已核验标签更新 | 部分匹配。已有监控/刷新，但无确证的漂移检测方法和 Teya ML Platform 经验；用“monitoring/refresh”，不伪称做过信贷模型 drift detection。 |
| 商户行为、还款及产品表现分析 | Li Auto 用户/车辆行为分析、ByteDance 获客漏斗/分群 | 可迁移到行为分析，不等于商户还款、贷款组合表现；不要冒称有这些领域经历。 |
| 跨 Credit Strategy、Product、Engineering 协作与文档 | Li Auto 电池/售后跨团队协作、Git/YAML 特征注册与元数据；ByteDance 看板 | 有协作和可复现交付证据，但没有与信贷策略部门合作的直接经历。 |
| 金融相关经历（加分项） | 通用 one-page **没有东吴**；既有材料可支持东吴证券机械行业股票研究 | 用户 2026-10-20 确认 **Nov 2021–Mar 2022**；职位名称（Analyst 或 Intern）仍冲突。建议待核实后以简短一条加入，明确是股票研究而非信贷经验。 |
| 现场安排 | JD 标示伦敦市中心每周 4 天到岗；现有事实记录是目前在北京、计划 2026 年 12 月搬往伦敦 | 申请时诚实回答可到岗日期与英国工作资格；简历不要写目前居住伦敦。JD 未列薪酬，不推断。 |

## 与用户确认后建议怎样简修

1. **从通用 one-page TeX 直接复制**到本岗位 `source/`，保留其六个项目和真实指标；不要以 Voleon 版反向还原，也不要覆盖母版。页眉仍可写 `Open to London opportunities`（不是目前居住伦敦）。
2. Summary 改为风险建模、真实行为数据、特征工程与生产监测的组合；明确是**可迁移到金融服务**的能力，不称已有信贷风险/定价经验。可把标题改为 `Data Scientist | Risk Modelling, Feature Engineering & Production ML`。
3. 让 Li Auto **Safety Risk Ranking** 和 **Offline Feature Store** 承担主体，前者强调排序/校验/监控、后者强调复杂数据处理/复用；可以把 Feature Store 提到寿命项目之前，保留原项目归属。安全排序继续写 `relative-risk ranking, not failure probabilities`。
4. NLP 工单分类保留简短几句来展示真实脏数据、评价指标、人工复核及部署迭代；Battery Longevity 可压缩对 OTA 的行业专有叙述但保留 `projection, not realised savings`。
5. ByteDance 保留短的多源指标/漏斗或分群段落以证明业务诊断和产品沟通；若一页放不下，可先精简汽水，再考虑缩短 Fanqie 的 40% 观察性对比（**不能**改写为因果增长）。
6. **可选：**加入东吴证券 Nov 2021–Mar 2022 的股票研究经历来体现金融兴趣。先确认正式职称/实习身份；不得写做过商户借贷或信用风控。此前 Voleon 版虽含东吴，但本岗位仍以通用 one-page 为底稿，逐项重新选择。
7. Skills 保留 Python、SQL、PySpark、Git、Docker、统计建模与模型监控；用户已确认 Bash/Linux/Unix 为研究生期间技能，可视版面加入，但不是本 JD 的重点。**没有证据的 credit scoring / default modelling / pricing / model drift / Teya ML Platform 不加入技能栏。**

**更新：**初版过于精简，已按本人反馈从通用 one-page 补回理想汽车项目的方法与结果、番茄的完整观察性对比，仅将汽水音乐压至约两行；加入东吴（仍待确认正式职位），编译并检查接近满页的一页 PDF 的可提取文本与版面。仍需本人确认伦敦每周四天到岗的起始时间、部分指标的对外使用边界；生成文件不代表已投递。
