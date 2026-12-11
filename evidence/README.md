# 候选人事实与证据索引

本目录存放候选人原始陈述、项目答复及由它们整理的措辞边界；不是一份已全部核验的事实数据库。写简历时，先查相应项目答复和其中的本人确认，再对照 [LinkedIn 工作稿](../profile/linkedin/linkedin_profile.md) 和已投递简历。旧简历、JD、参考样本不能反过来证明项目数字。

| 文件 | 类型与用途 | 使用边界 |
| --- | --- | --- |
| [intake/linkedin_cv.md](intake/linkedin_cv.md) | 较早的第一人称访谈记录；职业方向、入职背景、公开粒度的起点 | 包含当时的签证计划和部分过期部门描述，不能直接当成当前签证或部门状态 |
| [projects/li-auto/li_auto_project_answers.md](projects/li-auto/li_auto_project_answers.md) | Li Auto 各项目的详细答复、方法解释与后续补充 | 部分细节涉及内部实现；仅使用已注明可公开的粒度，数字要核对样本口径 |
| [projects/li-auto/li_auto_capability_evidence_map.md](projects/li-auto/li_auto_capability_evidence_map.md) | 从答复整理出的能力映射和对外措辞建议 | 派生材料，不是独立原始证据 |
| [projects/bytedance/bytedance_project_answers.md](projects/bytedance/bytedance_project_answers.md) | Fanqie 与 Qishui 项目答复；2026-10-13 补充观察性结果的归因边界 | 业务复盘与个人交付分开；原始周报、预算及归因日志尚待核验 |
| [projects/bytedance/bytedance_capability_evidence_map.md](projects/bytedance/bytedance_capability_evidence_map.md) | ByteDance 项目能力映射和安全措辞 | 派生材料，遇到冲突以较新的本人答复及原始记录为准 |

## 关键主张核对清单

| 主题 | 已有依据 | 对外可用边界 / 待核实点 |
| --- | --- | --- |
| 电池寿命与质保成本 | [Li Auto 项目答复 §1](projects/li-auto/li_auto_project_answers.md) | 六个月策略评估后，**单一车型**质保成本避免额为数千万元人民币的预测，不是已入账节省，也不套用于安全项目 |
| 风险排序 93% / 前 2% | [Li Auto 项目答复 §2及 2026-11-18、19 本人确认](projects/li-auto/li_auto_project_answers.md)；简历仅作表述版本 | 历史失效参考为实际方案，正常参考曾尝试但效果不理想；约 93% 是被评价失效样本在其失效所属当期、**所属平台内**事前排名 top 2% 的占比，不是跨月命中或名单内失效比例。新案例先评价后加入模型、失效前产出特征和排名已确认；排名池、时期、计数与原始版本仍待核。11月19日确认方向校正 CDF 的总体思想，当前未专门覆盖中间区间；具体配置待核，新形状检验/区间模型仅为改进候选。本人同日补充小组通常约 10 个、大组几十万级别；原话正负编码及平台/时期/独立单位待核，不将其作为 93% 评价分母。分数不等于失效概率，不冒称正式 holdout 或已实施新方案 |
| 热失效筛查底线与候选规模 | [Li Auto 项目答复 §2，2026-11-27 面试反馈修订](projects/li-auto/li_auto_project_answers.md#2026-11-27-面试反馈修订先定覆盖底线再缩小范围) | 先定至少 90% 的市场失效案例覆盖底线；按同一覆盖口径，同一平台的重点候选从仅靠电压异常筛查的一万多台缩到按风险排序的一千台以内。统计时期、候选池与原始计数待核；不从 93%／前 2% 换算车辆数。 |
| 特征开发效率约 85% | [Li Auto 项目答复 §1](projects/li-auto/li_auto_project_answers.md)和 [LinkedIn 工作稿](../profile/linkedin/linkedin_profile.md) | 指特征开发时间/周期的缩短，不是模型准确率或整部门所有工时 |
| 工单分类 | [LinkedIn 工作稿](../profile/linkedin/linkedin_profile.md)与两份岗位简历 | 新通用草稿以 LinkedIn 的 50k+、83%→96% 为内容版本；Fuse 仍写 15k+、85%→96%，发出前需确认分母和评估集，不能将旧稿反向当作 LinkedIn 的新口径 |
| Fanqie 看板约 60% | [ByteDance 项目答复 §1](projects/bytedance/bytedance_project_answers.md) | 内部目标用户的采用率；不等于外部用户增长 |
| Fanqie 约 40% | [ByteDance 项目答复 §1](projects/bytedance/bytedance_project_answers.md)与 [LinkedIn 工作稿](../profile/linkedin/linkedin_profile.md) | 新通用草稿遵循 LinkedIn，只以业务复盘中团队推广视频锚点链路 App 下载合计的前后各一月观察性差异描述；不是本人独立造成的增量，原始数据未核验 |
| Qishui 受众饱和 | [ByteDance 项目答复 §2](projects/bytedance/bytedance_project_answers.md) | 观察到锚点链路关联新用户激活下降；不是旧简历写的“激活到注册转化下降”，无已确认 uplift 或 ROI |
| 职位、任期、所在地及英国工作资格 | [LinkedIn 工作稿](../profile/linkedin/linkedin_profile.md)、[早期访谈](intake/linkedin_cv.md)及本人 2026-10-15 关于 MarketCast 初聊的补充、2026-10-20 对东吴任期的确认 | 本人确认东吴证券任期为 **2021 年 11 月至 2022 年 3 月**，覆盖旧版简历与 LinkedIn 中相互冲突的任期；东吴正式职位名称仍待核实，其余职位和任期冲突仍须按真实记录复核。本人新确认目前在北京、计划 2026 年 12 月搬到伦敦、持英国 dependant visa 无需担保，所述到期月份为 2031 年 1 月（具体日期以证件为准）。旧 Fuse 面试稿的 2032 年签证日期不再用于新材料；公开 LinkedIn 不等于各项事实独立核验 |
| 带项目与经验分享 | 本人 2026-10-15 关于 MarketCast 猎头初聊的补充；[Li Auto 项目答复](projects/li-auto/li_auto_project_answers.md) | 本人确认带领多个项目，曾与组内新人分享工具开发经验；可作为 lead / mentor 问题的例子，但未确认正式下属管理、带教人数或具体新同事的职级，不自行补写 |

## 新证据如何入库

新增本人确认或原始材料时，先在对应项目答复中记清主张、出处、确认日期、样本与分母、可公开粒度；再更新本清单。未经核实的推论留在项目答复里并明确标为推论，不直接抄进简历。已投递版本保持原样，新事实只用于后续草稿。
