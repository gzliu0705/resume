# Sagacity — 公司与数据科学项目调研

调研及访问日期：2026-11-04。基于实际访问的官方网页、官网链接的职位与案例 PDF，以及 Accenture 官方公告。来源见文末 [S1]–[S6]；未用搜索摘要代替正文。**公司自述、招聘要求、分析推断与未知项分开记录。**公开案例不能代表本岗位全部日常工作；官网仍列职位也不保证尚未招满。

相关材料：[用户提供 JD](jd-2026-11-04.md) · [HR 邮件](recruiter-correspondence.md) · [初聊准备](../interview/initial-chat-prep.md) · [实际投递 OnePage PDF](../submitted/WentworthLiu_General_DS_OnePage.pdf)。本稿不修改原始用户 JD，不改已投递文件。

## 1. 先记住这几句话

**Sagacity 是面向消费者业务的客户数据与商业决策公司，不是只卖模型的算法公司。**它把客户自己的数据、数据增强、分析和运营行动结合起来，覆盖营销获客、客户经营、信用/催收和运营优化。

**公开材料确实有预测建模，也有分群、控制测试、数据质量和业务流程。**这份 DS 更像商业客户分析与交付岗位；具体建模/工程/报表/售前比重需要询问。

**官方岗位：Permanent – Full Time，Hybrid，每周至少两天伦敦办公室；英国境内客户出差。** [S2]

**2026-10-13 Accenture 官方公告称已收购 Sagacity，归入 Accenture Song。**不能由此推定本岗采用 Accenture 的职级、合同或全部福利。 [S1]

口头概括：

> My understanding is that Sagacity helps clients turn customer data into better decisions—around who to target, how to engage them and how to manage customer relationships. I also noticed the work goes beyond modelling to data quality and putting the results into practice.

## 2. 公司主要做什么？

### 官方业务信息

- 2005 年成立，总部伦敦；服务消费者业务的 data / customer intelligence 公司。 [S1]
- 官方职位介绍列举 Financial Services、Retail、Energy、Telecoms & Media、Water、Not-for-Profit，也表示并不限于这些行业。 [S2]
- 官网解决方案覆盖：Customer Acquisition & Engagement、Data Quality & Enrichment、Customer Insight & Propensity、Collections Improvement & Credit Risk、Business Assurance、Enterprise Solutions & Optimisation。 [S4]
- 服务链条不只是“训练模型”：识别和整合客户数据 → 理解客户 → 排序/建议 → 营销或运营行动 → 监测效果。

### Sagacity Dot：产品方向，不是算法细节

官网对 Dot 的描述包括： [S4]

以下为中文功能概括，不逐字复刻产品页面章节名：

- **识别与理解客户：**identity、eligibility、vulnerability、propensity、lifetime value 等客户信息/判断；
- **确定优先级：**按价值、紧迫性、可能性等排序；
- **采取行动：**触发 campaigns、journeys、agent prompts、next-best actions；
- **监测效果：**监测干预效果，支持 champion/challenger testing。

可理解为客户智能到业务行动的平台方向。**没有披露各模块的模型算法、训练数据、验证指标或全量部署情况**；不要假设每个模块都是 ML，也不要把 propensity / lifetime value 的产品标签直接当成你入职后的确定项目。

## 3. 两个具体项目：如何判断他们的数据科学工作

### 案例 A：Campaign Channel Optimisation — 英国门窗零售商（匿名）

来源：官方案例 PDF [S5]，未披露项目日期。

**业务问题：**最初的社交/数字渠道效果不匹配，希望找出更有效的获客渠道和目标人群。

**公开做法：**

- 建立 controlled testing groups，使用 segmentation splits；
- 比较 direct mail、email 及组合渠道；
- 引入态度分群、富裕家庭、距展厅驾驶距离、同街已有安装客户等因素；
- 根据响应和商业结果比较目标人群与渠道组合。

**公司报告结果：**

- direct mail + email 组 response 增加 500%；
- 最成功分群报告增加 700%，并称较 DM/EM 组合再高 33%；
- overall gain £93K，campaign ROI 2.15。

**边界：**案例没有公开样本量、随机分配、显著性、完整比较口径、ROI 计算定义或具体 ML 算法。以上是公司自述，不是独立审计；不能说“某机器学习模型带来 700% uplift”，也不能将多组数字混成同一实验结论。

**对求职的意义（推断）：**团队重视客户分群、渠道组合和效果衡量。会讨论 conversion/response、增量和 ROI，而不只是模型准确率。你的 ByteDance 推广优先级经验相关，但你的项目是观察性结果，不应包装成同样的控制实验。

自然提问：

> I saw the channel optimisation case study on your website. Is that kind of campaign analysis a common project for this team, or does the role lean more towards predictive modelling?

### 案例 B：Marie Curie — Modelling and Analytics for Improved Provisioning

来源：官方案例 PDF [S6]；Big SHIFT 项目，未披露项目日期。

**业务问题：**理解本地护理服务、hospices、商店和筹款组织与当地筹款表现的关系，支持服务资源和营销决策。

**公开做法：**

- advanced predictive modelling and mapping；
- 整合低地理层级财务数据、自有数据、Open Source 和 charity pool 数据；
- 先建 baseline，再加入当地因素并迭代；
- 分别为 individual giving、legacies、local fundraising 建模；
- 与实际捐赠表现比较，分析空间分布与当地因素。

**公开成果：**帮助理解和量化服务布局与筹款表现之间的关系，为业务/营销决策及跨部门协作提供依据。

**边界：**未公开算法名、训练/验证分割、误差指标、实际收入提升或 ROI；预测/空间关联不能直接当作因果效应。这里的 provisioning 指慈善服务供给，不是银行减值拨备。

**对求职的意义（推断）：**有真实预测建模与地理分析，不是纯报表公司；问题定义、外部数据整合、客户沟通同样重要。你可以连接跨源数据与因果边界意识，但不要声称已有慈善或地理建模项目经验。

自然提问：

> I noticed the Marie Curie modelling case study. Do data scientists here tend to specialise in a sector, or move between different types of client projects?

## 4. 平台与技术：有证据的方向，不把招聘清单当全量生产架构

### Data Scientist 招聘要求 [S2]

- Python 和/或 R、SQL；Databricks or similar；
- 可视化举例 Power BI、Tableau、Plotly、Sigma；
- 方法举例 logistic regression、gradient boosting、random forests、clustering、NLP；
- 与 Data & Analytics Manager、senior colleagues 及跨职能团队协作。

这些是招聘要求/举例，不是证明每个工具都在用，也不是证明每个 DS 都要掌握所有工具。

### 同期 Databricks Platform Engineer 招聘 [S3]

官方称 Databricks Lakehouse 支持客户 analytics、predictive modelling 和 AI。职责涉及：

- Unity Catalog、Terraform / CI/CD；
- Spark / Delta / Photon；Workflows / Delta Live Tables；
- 支持 MLflow、model serving、feature store 使用。

**可以确认：**公司公开描述了 Databricks 平台建设/运行方向，以及平台与分析、模型工作的关联。

**不能确认：**上述组件是否都已全面上线、团队规模、DS 是否负责运维、是否全部客户用一个平台。平台 JD 要求 AWS/Azure/GCP 至少一家经验，不等于披露了固定云厂商。

**未知：**本岗最常用的栈、客户与公司环境边界、数据规模、部署拓扑、上线模型数量、MLOps 成熟度、数据访问和审批流程。

最有价值的架构问题：

> I saw you’re also hiring for the Databricks platform. How do the analytics and platform teams work together, and how much of the pipeline and deployment work sits with the data scientist?

## 5. 组织、办公室和 Accenture Song

### 已确认

- Accenture 2026-10-13 公告称 **has acquired Sagacity**，目标包括扩展 Song 在英国及爱尔兰的客户智能、AI 和运营交付能力。交易条款未披露。 [S1]
- 公告说增加 **more than 140 professionals**。这是收购公告中的公司专业人员规模，不是 Analytics 团队人数或今天重新盘点的员工数。
- 官方岗位 PDF 写 UK、Permanent – Full Time，**“Hybrid Working - minimum of 2 days a week in our London office”**。 [S2]
- 官网主办公室：24 Monument Street, London EC3R 8AJ；注册地址：30 Fenchurch Street, London EC3M 3BD。 [S4]
- PDF 只写 London office，没有逐字确认本岗具体坐哪栋楼；不把注册地址当工作地址。

### 未确认：应直接问招聘方

- Analytics Team / DS / DE 人数、seniority 和完整组织图；
- 谁是 line manager，谁是项目负责人；如何分客户、协调多项目和评估绩效；
- Dot 产品工作 vs 客户项目 vs 售前的时间比例；
- Song 收购是否改变项目、汇报、工作制度和发展路径；
- 固定办公室日、客户现场频率、入职地点、出差报销；
- 薪资范围、合同雇主实体、试用期、福利和培训政策。

> Could you tell me how the Analytics Team is organised and where this role fits?

> How does being part of Accenture Song affect the team’s day-to-day work, if at all?

## 6. 官方 JD 与本人提供版本的差别

官网职位职责与本人提供的 Analytics Team JD 内容吻合，但完整官方 PDF 多给了办公和合同信息。 [S2]

| 项目 | 本人提供文本 | 官方 PDF |
| --- | --- | --- |
| 地点/办公 | 未提供 | UK；Hybrid，每周至少两天伦敦办公室 |
| 合同类型 | 未提供 | Permanent – Full Time |
| 成功标准 | 最后三条位于 Preferred Skills | 位于 What Success Looks Like in the Role；另有 marketing outcomes、analytical consultant 信任/信誉两条 |

**处理原则：**保留 `jd-2026-11-04.md` 作为本人提供文本，不静默“纠正”原文。本研究新增独立来源。官方发布/仍列职位不能替代 HR 对工作安排、招聘状态和最新条款的确认。

官方 PDF 没有单独列发布日期；文件名标注 19-10-2026 不等于职位首次发布日。

## 7. 对你的匹配判断与准备重点（分析推断）

1. **ByteDance 是业务入口，Li Auto 是交付证明。**先讲营销问题和业务沟通，再用 NLP、Feature Store 证明建模/工程能力；不把自己只定位成电池算法人员。
2. **同时准备建模和“非模型”的价值。**官方案例中，有价值来自分群、实验、地理数据整合、规则和数据质量；模型复杂度不是唯一目标。
3. **用可信结果而不是大数字。**说明目标群体、指标、成本/收益和因果边界；官网宣传结果也要问清测量方式。
4. **有产品化和平台合作的可能，但不保证。**问清本岗是项目交付为主，还是也参与 Dot / Lakehouse；不要将平台工程师职责全部包到自己身上。
5. **了解英国职场要问具体机制。**line manager、project lead、1:1、onboarding、前三个月目标、优先级冲突、客户期限、工作安排，比问泛化的“英国是不是都不加班”更有帮助。详见[初聊提问清单](../interview/initial-chat-prep.md)。

若为 Why Sagacity 加一条公司特定内容，只选真正让你感兴趣的：

> I liked seeing examples of both campaign analysis and predictive modelling. That mix appeals to me, because I’ve worked on marketing decisions as well as building and delivering models.

## 8. 来源与访问边界

全部访问日期：**2026-11-04**。PDF 文件时间/URL 时间戳不当正式发布日期。案例为公司自述，未见独立验证或完整方法学。本次不向外提供个人简历或申请信息。

### [S1] Accenture 官方收购公告

**Accenture Acquires Sagacity Solutions to Scale AI-Driven Customer Intelligence Across Accenture Song’s UK & Ireland Operations**

https://newsroom.accenture.com/news/2026/accenture-acquires-sagacity-solutions-to-scale-ai-driven-customer-intelligence-across-accenture-song-s-uk-ireland-operations

正文日期：2026-10-13，已核对原始 HTML。关键句：

> Accenture (NYSE: ACN) has acquired Sagacity, a UK-based data and customer intelligence firm

> The addition of more than 140 professionals expands Accenture Song's UK and Ireland delivery capability

> Terms of the transaction were not disclosed.

### [S2] 官方 Data Scientist JD

https://www.datocms-assets.com/205518/1792426088-data-scientist-19-10-2026.pdf

官网 Careers 入口：https://www.sagacitysolutions.co.uk/about/company/careers ，列出同一岗位并链接上述 PDF。正文无单列发布日期，文件名日期不作为首次发布日。

> Job Location: Hybrid Working - minimum of 2 days a week in our London office

> As a Data Scientist within the Analytics Team

> Building trust and credibility with clients as an analytical consultant

### [S3] 官方 Databricks Platform Engineer JD

https://www.datocms-assets.com/205518/1792426042-databricks-platform-engineer-19-10-2026.pdf

正文无单列发布日期。

> You will design, build, and operate the Databricks Lakehouse platform that powers Sagacity’s client analytics, predictive modelling, and AI work.

> Support MLflow, model serving and feature store usage for predictive modelling and GenAI work

### [S4] Sagacity Dot 官方产品页面

https://www.sagacitysolutions.co.uk/this-is-dot

未标发布日期；导航/页脚提供解决方案分类与主办公室/注册地址。

> identity, eligibility, vulnerability, propensity, lifetime value

> Sagacity Dot triggers campaigns, journeys, agent prompts and next-best actions

> champion/challenger testing built in

### [S5] 官方 Campaign Channel Optimisation 案例

https://www.datocms-assets.com/205518/1779265804-26-sagacity-case-study-campaign-channel-optimisation.pdf

正文未标发布日期/项目日期。

> we created controlled testing groups using segmentation splits

> Groups that received multi-channel communication using direct mail and email saw a 500% increase in response.

> The campaign delivered an overall gain of £93K, resulting in a campaign ROI of 2.15.

### [S6] 官方 Modelling and Analytics for Improved Provisioning 案例

https://www.datocms-assets.com/205518/1779265808-26-sagacity-case-study-modelling-and-analytics-for-improved-provisioning.pdf

正文未标发布日期/项目日期。

> The project used advanced predictive modelling and mapping techniques, incorporating Open Source and charity pool data.

> Separate models were built for individual giving, legacies and local fundraising.

> Marie Curie’s fundraising performance on the ground can be related directly to the spatial distribution of the charity’s service provision.

**访问说明：**官方页面及上述 PDF 正文已取得；直接下载一份案例 PDF 曾返回 403，但页面读取工具成功取得全文。Accenture 提取正文时遗漏首段和日期，另从 HTTP 200 原始 HTML 核对。没有登录或提交个人资料；不把提取器文件时间、模板 metadata、泛化 ROI 宣传当项目事实。
