# JD 定向精修说明与事实边界

日期：2026-11-18。依据：[用户提供 JD](../role/jd.md)、[OnePage](../../../profile/resumes/WentworthLiu_General_DS_OnePage.tex)、[双页母版](../../../profile/resumes/working/WentworthLiu_General_DS.tex)、[Li Auto 原始答复](../../../evidence/projects/li-auto/li_auto_project_answers.md)、[能力映射](../../../evidence/projects/li-auto/li_auto_capability_evidence_map.md)、[LinkedIn 完整工作稿](../../../profile/linkedin/linkedin_profile.md)。不使用 JD、旧简历或公司介绍反向证明个人经历。

## 定位

这是一份**电池领域数据驱动算法开发**申请，而不是泛数据分析申请。最强对应项是工业 SOH 模型、策略仿真、工程数据上的 ML、Python 和从算法到工具的交付。JD 明确接受 data-driven battery models，因此可以直接展示这条真实经验；不能因为公司主打 physics-based software，就把现有 SOH 模型改名为电化学模型。

用户要求基于 OnePage 精修，本次保留其六个核心项目和教育/技能，以独立 TeX 定制；另外从事实母版补入被一页通用版删去、但与本 JD 的 AI 工具要求直接相关的工作台，以及更明确的第一性原理研究说明。保留一页，避免恢复无关的东吴经历或论文清单。

**2026-11-18 语言修订：**按本人反馈保留 OnePage 的 Data Scientist 职业定位，在标题和 Summary 加入电池智能背景；以项目选择和真实经历体现岗位相关性，不将 JD 关键词直接包装成头衔。项目段落改为问题/用途 → 价值/结果 → 方法与交付。按最新要求删除两处否定性解释，正文仍保留 `projection`、`retrospective review`、`investigation coverage` 和观察性结果说明。

## JD 与本次简历的对应

| JD 要求 | 简历采用的真实证据 | 边界 |
| --- | --- | --- |
| Industry battery algorithm development；Python | Li Auto 电池智能岗位、SOH 递归预测与可解释风险评分；Python/PySpark 与生产管线 | 展示数据驱动预测和评分算法，不写拥有 BMS 控制软件或实时充电算法 |
| Battery models → algorithm development → model improvement | 早期 SOH slope 拟合、质保周期轨迹预测、候选干预参数扫描、六个月 OTA 评估后回填仿真 | 不能说 physics-based / equivalent-circuit model；模型误差、RMSE、泛化指标没有确认数值，不补造 |
| First-principles physics | 南京大学计算材料硕士、第一作者晶体结构/电子性质第一性原理研究、Python 3D 科研工具 | 第一性原理经验发生在材料研究，不声称它就是工业电池机理模型开发 |
| AI/ML on engineering data；daily AI tools | 工况风险算法、Random Forest 工单分类、AI coding-assisted 工作台 | 明确 AI 是开发工具；不宣称工作台内置 LLM、agent、RAG 或特定工具品牌 |
| Prototype, validate, integrate, document | SOH 仿真与 OTA 评估；评分回放/发布校验；Git/YAML 注册、元数据、模型版本、API 和工作台审查/测试 | 软件验证和现场数据反馈不等于 battery-in-the-loop；没有实验室台架或测试报告所有权证据 |
| Clear technical point of view；revise with evidence | 稀少标签下选择排序而非概率分类；可精确分解评分；异常解释中识别跨平台归一化问题并修正 | 不写排序证明热失控根因或覆盖所有失效机制；未验证的跨平台 quantile projection 不写成成功交付 |
| Translate goals into plans；ship features | SOH、风险评分、Feature Store 的端到端责任；工作台从分解、架构到验收与部署 | 可说 end-to-end ownership，不编造正式里程碑、交付日期、预算、团队人数、人员管理或风险登记表 |
| Work with Applications/Software；embedded targets | BMS、性能、电芯设计、售后协作；Docker/API 产品化 | 真实合作方不能改名成 Breathe Applications/Software；无 embedded C/C++、内存/时延优化证据 |
| Present reasoning to engineers, product, customers | 内部工程/售后协作、可解释模型证据与工作台；学术论文 | 可以突出让工程人员检查推理的交付，不能冒称客户演讲、外部会议演讲或对外售前职责 |
| Kind, conscientious start-up teammate | 共建标签、工程可行性与用户体验约束、售后复核闭环 | 用具体协作表现体现，不凭空添加创业公司任职、人格评价或气候志愿经历 |

## 指标和披露

- **93% / top 2%：**采用 2026-10-18 本人澄清及最新 LinkedIn About 的分母：被评估、后来失效的车辆中，约 93% 在更早一次月度排序曾进入前 2%。它是回顾性的调查名单覆盖，绝非“前 2% 中 93% 会失效”。不称独立时间留出、前瞻验证、个体失效概率或总体 accuracy。快照选择、训练包含情况和重复计数仍应检查归档评估。
- **数千万元人民币：**SOH 项目单一车型、六个月观察后回填模型所支持的质保避免额预测；正文保留 `projection`，区分模型预测与已实现财务节省。
- **约 85%：**Feature Store 特征开发时间缩短，不是算法精度或部门整体效率。
- **50k+ / 30+ / 83% → 96% / >93% / weighted F1 >0.90：**沿用 OnePage 最新口径；accuracy 与 weighted F1 分开。低置信度仍有人工复核，不写“完全消除人工”。样本分母、评估集及对外权限需核对；新增口述的 F1 0.85→0.93 未经评估报表核对，不使用。
- **约 60% / 约 40%：**前者为内部看板采用率；后者为业务复盘里团队推广视频锚点链路下载的相邻月度观察，不是模型的因果增长效果。保留这一限定，不能为了压缩篇幅改成 `drove 40% growth`。
- **AI 工作台：**不使用仍待核对的 `20+ users / 1k+ vehicles monthly`；用已陈述的功能、架构、AI 开发方式和内部使用体现落地。
- **对外隐去：**具体策略 driver、SOC/温度阈值、车型/平台代号、样本 VIN、供应商、机理假设、内部表名及数据访问配置。

## 尚未填补的关键缺口

1. **Battery-in-the-loop / lab validation：**当前证据是 fleet/OTA、仿真及软件回放验证，不是实验室闭环验证。
2. **Embedded integration：**当前是云端/离线算法交付；未证明在嵌入式目标上的执行或资源优化。
3. **直接物理/等效电路电池模型：**目前能证明 data-driven SOH 模型和第一性原理材料研究，两者不能合并成已经做过 physics-based battery management。
4. **客户/外部技术演讲、里程碑与风险管理：**有跨工程团队协作和项目主导，具体外部演讲与正式管理机制尚未确认。

这些缺口影响岗位匹配，但不妨碍诚实突出 JD 已明确接受的数据驱动电池模型经验。若本人有上述实践，再按具体模型、实验设计、部署目标和本人职责追加；本稿不把意向或学习计划写成已完成经历。
