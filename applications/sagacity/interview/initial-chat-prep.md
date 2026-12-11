# Sagacity — HR Initial Chat 准备

整理日期：2026-11-04。依据：[最新 JD](../role/jd-2026-11-04.md)、[实际投递的通用 OnePage PDF](../submitted/WentworthLiu_General_DS_OnePage.pdf)、[本人提供的邮件记录](../role/recruiter-correspondence.md)。公司背景见[公开调研](../role/company-research.md)。

**状态：**HR Manager Jamie McKeenan 看过 CV 后邀请进行 10–15 分钟初聊，目前在协调周四/周五时间；具体日期、时段、时区和通话方式尚未确认。本文件是准备稿，不是已发生的面试记录。

**使用方法：**英文按意思说，不逐字背诵；自我介绍 45–60 秒，普通回答约 20–40 秒，项目约 45 秒。方括号内容先按真实情况补齐。动机是建议表达，不是已确认的本人离职原因。

## 1. 一页速记：这次要让 HR 记住什么

> 我有营销分析经验，也有更深入的建模和数据交付经验，希望把两者结合起来，帮助业务方做更好的决策。

- **岗位定位：**商业应用型数据科学。JD 同时要求模型、数据质量、业务建议、客户沟通和售前支持，不是纯算法研究岗。
- **调研补充：**官方岗位为 Permanent – Full Time，Hybrid，每周至少两天伦敦办公室；有营销渠道控制测试和 Marie Curie 地理预测建模案例。公司属 Accenture Song，但本岗团队/职级/合同安排需另问。详见[公司调研](../role/company-research.md)。
- **直接匹配：**Python / SQL / PySpark；数据质量与可复用管道；NLP / 统计建模；ByteDance 营销分析；Li Auto 跨职能项目交付。
- **真实缺口：**外部咨询和售前、Telecoms / Banking / Utilities、具名 Databricks / BI 工具尚无已确认经历。行业是优选；这些缺口不等于必然不合格，也不能包装成已有经验。
- **本次目标：**说明经历相关、沟通清楚、实际入职条件可行。HR 主动联系是积极信号，不是 offer 或对技术能力的最终判断。
- **不要展开：**电池机理、CDF/PSM 等推导、六个项目的全部细节；被追问再深入。
- **优先反问：**典型项目或团队结构；如办公地点影响搬迁，先问地点；最后确认下一轮。

## 2. 开场与自我介绍

开场即可：

> Hi Jamie, thanks for taking the time to speak with me. It’s good to meet you.

### Tell me a little about yourself.

> I’m currently a Data Scientist at Li Auto. I work on practical machine learning and analytics projects, from understanding the business problem and preparing the data to delivering something the team can use.
>
> My projects have included classifying after-sales work orders, prioritising vehicle risk investigations, and building reusable data features.
>
> Before that, I worked in data analytics at ByteDance, where I helped marketing teams understand audiences and decide what to promote.
>
> I’m now looking for a role where I can bring those two sides together: hands-on data science and helping people make better business decisions. That’s what interested me about this opportunity.

如 HR 打断追问，顺着问题回答，不急着把稿子念完。当前职位要按面试时真实状态调整。

## 3. 动机：说你想走向什么，而不是只说想离开什么

### What are you looking for in your next role?

> I’d like to stay hands-on with data and modelling, but work on a wider range of business problems. I also enjoy discussing the results with the people who will use them, rather than just handing over a model. A role with that mix of technical work and commercial problem-solving is what I’m looking for.

### Why are you interested in this role / Sagacity?

> What stood out to me was the mix of hands-on data science and work that directly supports client decisions. I enjoyed the marketing analysis I did at ByteDance, and since then I’ve gained more experience in modelling, data quality and delivering solutions at Li Auto. This feels like an opportunity to bring those experiences together and apply them to customer and marketing problems.

确认调研后，若确实符合你的兴趣，可接一句（不需要两句都说）：

> I liked seeing examples of both campaign analysis and predictive modelling on your website. That mix is quite close to the kind of work I’d like to do.

或者直接邀请对方补充：

> I’d be interested to hear which types of customer problems this team is focusing on at the moment.

不硬背产品名，不把公司官网的所有业务都当成这个岗位的实际工作。可以先用一句概括自己的理解，再邀请对方补充；具体业务与案例以[公司调研](../role/company-research.md)的来源为准：

> My understanding is that Sagacity helps clients use customer data to make better decisions, particularly around marketing and customer management. Is that a fair picture of the work this team does?

若问 Why now / why leaving：先肯定现有经验，再说明真实职业方向；家庭或搬迁因素可以简短补充，但不要虚构离职原因、贬低当前雇主。

## 4. 两个主项目：按问题 → 做法 → 用处说

### A. ByteDance：营销决策与沟通（最贴近客户/营销方向）

> At ByteDance, one project was about helping the marketing team decide which stories and content titles were worth continuing to promote. I combined consumption, sharing and search data, then built a daily scoring workflow and dashboard.
>
> I worked with the team to make sure the ranking reflected what mattered to the business and was easy to use. The main value was giving them a consistent way to prioritise their effort, rather than relying only on individual judgement.

若问 adoption：

> Around 60% of the intended internal users adopted it.

若问简历上的约 40%：

> We observed roughly 40% higher anchor-linked downloads across the team’s promoted videos in the following month. But that was a before-and-after comparison, not a controlled experiment, so I wouldn’t claim that the model caused the whole increase.

**内部提醒：**40% 不是全 app 下载增长，也不是因果增量；推广和预算决定由营销团队作出。Qishui 获客项目可作为补充：通过漏斗与跨产品受众匹配识别饱和内容方向，支持调整推广重点，没有已证实 uplift。

### B. Li Auto：工单 NLP（技术交付与运营价值）

> At Li Auto, I built a classification workflow for after-sales work orders. Manual classification was taking time and could be inconsistent, so I used text features and a Random Forest model to help automate it.
>
> Low-confidence cases still went to experts for review. On labelled samples, accuracy improved from 83% to 96%, and the workflow saved roughly 12 hours of manual work a week. For me, the important part was making it fit the team’s process, not just getting a good model score.

若问规模/方法：50k+ 工单、30+ 类别、TF-IDF、Random Forest；verified labels 周度重训。不要把 labelled-sample 指标说成全部线上工单无条件效果。

### C. 备选：Feature Store（他们问数据管道时用）

> I also built a reusable feature platform at Li Auto using Python, SQL and PySpark. We standardised feature definitions and added validation, historical backfills and metadata, so people could reuse reliable features instead of rebuilding them for each project. It reduced feature-development time by around 85%.

85% 仅指特征开发时间，不是总成本或算力下降；可说技术负责人，不据此声称正式人员管理。TB 级内部平台不等于用过 Databricks。

### D. 风险排序：只在对方追问时展开

> I built an explainable ranking system to help the team prioritise vehicle risk investigations. The score was used to narrow down which cases to look at first, rather than being presented as a vehicle’s probability of failure.

93% 指评估到的后续故障案例在更早评分快照中位于前 2% 的覆盖率；不是准确率、事故避免率或车辆故障概率。未经核实不称正式独立 holdout。寿命项目的质保成本结果是预测，不是已兑现节省。

## 5. 对短板的自然回答

### Have you worked directly with clients?

> Most of my experience so far has been with internal teams rather than external clients. I’ve worked closely with engineering, quality and after-sales colleagues to understand what they need, explain the findings and agree on practical next steps. I’d like to build on that experience in a client-facing role.

### Have you used Databricks?

仅在确实没有直接经验时：

> Not directly. I’ve used Python, SQL and PySpark on internal data platforms, including large-scale processing and data-quality checks. I’d need to get familiar with the platform-specific tools, but the underlying way of working is familiar.

### What about Power BI / Tableau?

目前没有已确认的具名工具经验；按实际情况回答。若只有内部看板：

> My dashboard experience has mainly been with internal tools rather than Power BI or Tableau. I’ve still had to decide what to show, make the results clear and check that the business team can use them. I’d need to learn the specific tool your team uses.

不要主动列一串不会的工具，也不要说“这些都一样”；说明可迁移部分和确实要学习的部分。

## 6. HR 实际条件：通话前填好

| 项目 | 目前记录 / 待确认 |
| --- | --- |
| 当前职位和所在地 | OnePage 写 Li Auto 2024-07–Present；旧准备稿记录北京，需按当前事实更新 |
| 搬迁 | 旧记录计划 2026 年 12 月搬伦敦；确切日期须确认，不能等同入职日期 |
| UK right to work | 之前本人确认无需担保的 dependant visa；核对当前 UKVI 状态与有效期 |
| Notice period | 未确认；填实际合同和可行安排 |
| Earliest start | 未确认；考虑离职、搬迁、工作权利等条件 |
| 薪酬 | 本人区间和 Sagacity budget 均未知；不复用 MarketCast 的薪资上限 |
| 出差与办公 | 官方 PDF 写 Permanent – Full Time、Hybrid，每周至少两天伦敦办公室及 UK client travel；本人可行性、固定办公日、具体工作地址和出差频率待确认 |
| 通话安排 | 日期、具体时段、时区、电话/视频方式待确认 |

工作权利如仍属实：

> I have a UK dependant visa with the right to work, so I don’t need employer sponsorship.

地点/入职：

> I’m currently based in [location] and planning to move to London in [month]. My notice period is [X], so the earliest realistic start date would be [date].

薪酬尚未确定时先问 budget：

> Do you have a salary range in mind for the role? I’d like to understand the responsibilities and overall package before giving a firm figure.

若继续要求期望数字：

> Based on the scope as I understand it, I’m looking for around [£X–£Y] base, though I’d also take the overall package and development opportunities into account.

出差可接受时：

> Yes, I’m comfortable travelling within the UK for client meetings. What does that usually look like in practice?

有实际限制就直接说，不代本人承诺。

## 7. 反问：了解部门、架构和工作方式

**不是一次问完的问卷。**HR 初聊选 1–2 个内容问题，再问 next steps；团队/技术负责人轮再深入。英国职场并不是统一模板，这些问题是为了确认这家公司的实际做法，而不是套用文化刻板印象。

**本次最推荐的顺序：**

1. `What sort of projects would someone in this role typically work on?`
2. `Could you tell me a little about the Analytics Team—how it’s organised and who this role reports to?`
3. 结束时：`What would the next stage involve?`

若时间很紧，只问团队问题和下一步；若地点影响搬迁，优先把其中一个内容问题换成办公/出差安排。Hiring Manager 轮优先选下面第 5、6、8、9 题，分别了解项目流程、技术分工、上手支持和成功标准。

### A. 这次问 HR：项目、汇报关系、办公与流程

**1. 日常项目：岗位实际在做什么？**

> What sort of projects would someone in this role typically work on?

听点：客户分析/分群/预测/运营优化/数据质量/报表各占多少；是否给具体近期例子。不要只听到“AI”就认为是模型开发。

**2. 团队和 line manager：谁负责你的日常工作？**

> Could you tell me a little about the Analytics Team—how it’s organised and who this role reports to?

听点：团队规模、Data & Analytics Manager、资深 DS、工程/BI 支持；正式汇报对象是否不同于项目负责人。

**3. 办公和出差：搬迁后的现实安排。**

> Where is the team based, and what’s the usual mix of office, remote and client-site work?

若只给 hybrid 标签，追问固定办公日、客户现场频率；具体差旅费用可在后续 HR/offer 阶段问，不在本次连续盘问。

**4. 下一轮：怎样有针对性准备？**

> What would the next stage involve, and is there anything you’d recommend I prepare?

### B. 问 Hiring Manager：团队分工、技术架构和客户交付

**5. 从 brief 到结果：谁在各阶段做什么？**

> Could you walk me through a recent project, from the initial client brief to delivery? Where did the data scientist fit in, and which other teams were involved?

听点：谁定义问题、谁拿数据、谁建模、谁做演示、谁上线维护；是否有真实 DS 参与，而不是只承担报表。

**6. 技术和工程边界：数据科学家要包办到什么程度？**

> How are data science and data engineering split in the team? What does the usual path from raw client data to a delivered model or insight look like?

听点：使用客户环境还是公司平台；Databricks/SQL/BI 的实际用途；管道、数据质量、代码审查、部署和监控由谁负责。若谈得深入再问栈，不在 HR 电话抛技术清单。

**7. 项目分配和优先级：多客户任务冲突谁来协调？**

> How are people assigned to projects, and how do you handle priorities when someone is working across more than one client?

听点：line manager vs project lead/account manager；临时需求、资源协调、项目数量；是否需要个人无上限地接受客户需求。

**8. 支持和成长：从内部交付转向外部客户怎么上手？**

> How do new data scientists usually get up to speed, particularly on the client-facing side? Is there a chance to shadow more experienced colleagues early on?

听点：onboarding、buddy/mentor、技术 review、客户会议 shadowing；不把自己表达成必须被手把手带，而是希望了解正常支持机制。

### C. 下一轮或 offer 阶段：了解英国职场的管理和协作

**9. 入职期待和反馈：怎样判断自己做得好？**

> What would a good first three months look like in this role, and how do you usually give feedback during that period?

听点：初期目标、定期 1:1、试用期 review（如适用）；评估看模型质量、客户反馈、交付时间、商业贡献中的哪些。后续可问长期 progression，不必初聊就追问多久晋升。

**10. 讨论不同意见：不是猜“英国人是否委婉”，而是问真实机制。**

> If the data points in a different direction from what a client initially expected, how does the team usually handle that conversation?

听点：能否提出不确定性或反对意见、经理如何支持、是否通过证据和范围协商；适合连接自己的观察性结果边界。

**11. 工作节奏：如何在忙的时候保障交付？**

> What does a typical week look like, and how does the team manage the busier periods around client deadlines?

听点：会期、专注时间、突发任务、deadline planning、调配支持；比直接问“英国是不是不加班”更具体自然。核心工时、额外工作安排及补偿需后续核实，不能靠文化印象假设。

**12. 团队与 Accenture Song 的关系（调研后，若时间允许）。**

> I noticed Sagacity is part of Accenture Song. How does that relationship affect the Analytics Team’s day-to-day work, if at all?

听点：客户来源、跨团队合作、资源、汇报/流程；不假设你会自动进入 Accenture 的职级、薪资或培训体系。

**Offer 阶段再核对：**书面合同中的岗位/雇主实体、薪酬和养老金等 package、试用期与 notice、年假及 bank holidays 是否另计、工时/混合安排、差旅报销。公司政策和法律最低要求是两件事；需要时查看正式文件和官方指引，不凭本稿作法律判断。

### 常见职场词：听到后知道该确认什么

| 词 | 本次可以怎样理解 | 注意 |
| --- | --- | --- |
| Line manager | 正式汇报对象，通常涉及工作目标、反馈和人员管理 | 不一定就是每个客户项目的负责人，职责需问清 |
| Project lead / project manager | 某个项目的方向、进度和交付协调 | 与 line manager 的分工因团队而异 |
| Account manager | 通常负责客户关系及商务协调 | 不假设对技术方案有同样决策权 |
| 1:1 / catch-up | 和经理或同事的定期沟通 | 可以问频率、议题和是否有明确反馈 |
| Probation / probation review | 试用期及阶段评估 | 时长、目标、notice 条款看正式合同，不自行套用惯例 |
| Progression | 职责、能力、级别或职业发展的路径 | 先问评估标准和支持，再在合适阶段问晋升节奏 |
| Hybrid | 办公室与远程的混合安排 | 标签不足以说明固定天数、地点或客户现场要求 |
| Client-facing | 直接与客户交流的工作 | 可能是需求、演示、解释结果、交付或售前，需问比例和支持 |

这些词有助于交流，但不是“英国公司都这样”的规则。直接问这支团队的实际做法即可。

## 8. 自然衔接与结束

只需要选一句真实回应，再接一个问题：

> That’s helpful, thank you. How would that work for someone joining the team?

> That sounds relevant to the kind of work I’ve enjoyed. Could you give me an example?

没听清：

> Sorry, could you repeat the last part?

不确定问题范围：

> Do you mean the modelling side, or how we delivered it to the business team?

结束：

> Thanks, Jamie. It’s been helpful to hear more about the role. I’m interested in learning more about the team and the projects. What would the next step be?

## 9. 通话后记什么

- 实际时间、方式、参加人；不要将邀约时间直接记成已发生。
- 团队/line manager、项目类别、技术和客户接触比重。
- 地点、office days、travel；薪资 budget 和到岗限制。
- 下一轮形式、日期、准备要求、是否有 take-home/case study。
- 分开记录对方明确说的话、本人理解和仍待确认事项。
