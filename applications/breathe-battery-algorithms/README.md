# Breathe — Battery Algorithm Development

**状态：**2026-11-18 按用户提供的 JD 创建的新岗位档案；简历为待本人核对的工作稿，尚未确认投递。用户提供的正文没有正式职位标题、岗位编号或链接；本目录使用 `Battery Algorithm Development` 描述方向，不将其冒充官网职位名称，也未核验招聘是否仍开放。

本档案与此前已投递的 [Breathe Talent Community](../Breathe/README.md) 独立；旧人才库 JD、源文件及 `submitted/` PDF 均保留原样。

## 文件入口

| 文件 | 用途 |
| --- | --- |
| [role/jd.md](role/jd.md) | 用户提供的完整英文 JD；不是官网核验结果 |
| [source/WentworthLiu_Breathe_Battery_Algorithms.tex](source/WentworthLiu_Breathe_Battery_Algorithms.tex) | 独立维护的定向一页简历 TeX |
| [working/WentworthLiu_Breathe_Battery_Algorithms.pdf](working/WentworthLiu_Breathe_Battery_Algorithms.pdf) | 已编译并检查的一页英文 PDF；待本人核对，未投递 |
| [working/resume.md](working/resume.md) | 与 PDF 对应的英文内容稿，便于逐句检查 |
| [working/cover-letter.md](working/cover-letter.md) | 英文求职信工作稿；以真实项目、合作方式和申请动机为主，未确认外发 |
| [working/jd-fit-notes.md](working/jd-fit-notes.md) | JD 匹配逻辑、事实来源、能力缺口与发出前检查 |
| `work/` | 编译日志、PDF 文本检查和版式预览；不是投递版本 |

## 本次精修

- 以用户指定的 [General DS OnePage](../../profile/resumes/WentworthLiu_General_DS_OnePage.tex) 为内容与版式起点，保留四个 Li Auto、两个 ByteDance 项目及教育、技能。对照 [MASTER](../../profile/resumes/MASTER.md) 与 [项目证据](../../evidence/README.md) 补入直接对应 JD 的 AI 辅助工作台和第一性原理材料研究，不覆盖通用简历。
- 将 SOH 衰减建模与 OTA 策略仿真放在首位，写清从目标、模型、候选策略到六个月评估和模型反馈的链路；强调数据驱动电池模型，不将它写成电化学模型或 BMS 控制代码。
- 风险算法保留技术取舍、可分解评分、验证和月度软件交付；`93% / top 2%` 使用后续失效车辆回看更早月度排序的覆盖口径，不称为独立前瞻验证、准确率或故障概率。
- AI 具体落在使用编码工具完成工作台设计、实现、审查、测试与部署；不暗示工作台运行时使用 LLM，也不把 AI 辅助开发写成自行完成全部全栈工程。
- 单栏文字、标准栏目和顺序技能行便于文本提取；一页排版保持原简历的项目名称与职责范围结构。

### 2026-11-18 按本人反馈修订

- 页眉保留 OnePage 的 Data Scientist 定位，并按本人最新要求加入 Battery Intelligence：`Data Scientist | Battery Intelligence | Applied ML, Statistical Modelling & Decision Science`；Summary 开头同步突出电池智能背景，不堆叠岗位专用关键词。
- 项目名称恢复自然表达；段落参照 OnePage，按「要解决的问题/用途 → 价值或结果 → 关键方法与交付」重排。寿命项目先讲干预目标和预测质保价值，安全项目先讲调查优先级和覆盖，Feature Store 先讲碎片化开发和效率，NLP 先讲人工分类负担和自动化结果。
- AI 工作台保留真实的调查用途、辅助开发方式和本人职责，不以 JD 式的技术能力清单开篇；所有指标、归因限定和未投递状态不变。
- 按本人最新要求删除简历中两处否定性解释，保留 `projection`、`retrospective review` 和 `investigation coverage` 的事实描述；其余项目内容不变。

## 生成检查（2026-11-18）

- PDF 已确认是 **1 页 A4**；正文沿用 OnePage 的 9.4 pt，保留全部七个项目及 Summary、Experience、Education、Skills 四个栏目。
- 已逐段检查 TeX、英文内容稿与 PDF 提取文字的 15 段正文/技能内容一致；量化成果的归因限定均保留。
- 已查看 [版式预览](work/resume-preview.png)，没有裁切、栏目遗漏或 LaTeX overfull/underfull 警告；所有本档案 Markdown 文件链接检查通过。
- 本 PDF 由当前 TeX 编译并移至 `working/`；编译日志及 [文字检查结果](work/resume-extracted.txt) 留在 `work/`。这项生成验证不等于项目指标独立核验或本人确认投递。

## 发出前核对

1. `93% / top 2%` 的评估集合、训练成员、快照与失效时间线、重复计数及公开权限；工单 `50k+ / 83% → 96%` 的评估集与分母；约 85% 和约 60% 的统计口径。
2. 质保成本是单一车型的数千万元人民币 **projection**，不是财务已实现节省；Fanqie 约 40% 是团队推广视频锚点链路下载的前后月度观察，不是模型的因果效果。
3. 现有材料未证明 physics-based / equivalent-circuit battery models、battery-in-the-loop / HIL、嵌入式算法集成、对外客户演讲或正式里程碑/风险管理职责；简历不虚构这些经历。若确有补充，请提供具体方法、职责和验证记录后再更新。
4. 联系方式、正式职称、实际所在地、伦敦到岗时间与英国工作资格按当前真实情况核对。页眉只写 `Open to London opportunities`，不公开签证类型或到期日。
5. 本次没有投递事实，不创建 `submitted/`。实际投递经本人确认后，再按 [STRUCTURE.md](../STRUCTURE.md) 归档当时使用的文件。
