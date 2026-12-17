"use strict";
// Local review copy: the one-page General DS resume supplies title/role pairs where listed;
// the two-page master supplies the metrics and remaining content. Review employer figures before publication.
// Language slots: [简体中文, English, 日本語].
const careerSections={
 experience:["职业经历","Experience","職歴"],
 education:["教育","Education","学歴"],
 research:["科研成果","Selected research","主な研究実績"],
 skills:["技能与语言","Skills & languages","スキルと言語"]
};
const careerCopy={
 summary:["简介","Summary","概要"],
 sectionIndex:["职业页面章节","Career sections","職歴ページ内のセクション"],
 caseLink:["查看完整案例","View full case study","ケーススタディを見る"],
 overview:[
  ["我是数据科学家，结合","I combine ","データサイエンティストとして、"],
  ["统计推断、应用机器学习和工程","statistical inference, applied machine learning and engineering","統計的推論・応用機械学習・エンジニアリング"],
  ["，将复杂的数据问题转化为团队可以执行的决策。我主导"," to turn ambiguous data problems into decisions teams can act on. I lead projects ","を組み合わせ、曖昧なデータ課題をチームが実行できる判断につなげます。"],
  ["从问题定义、特征工程、可解释建模到部署和交付","from problem framing and feature engineering through explainable modelling and deployment","課題設定、特徴量エンジニアリング、説明可能なモデリングから導入まで"],
  ["的项目，尤其关注罕见事件和观测数据。",", especially for rare outcomes and observational data.","を主導し、特に稀な事象と観測データを扱っています。"]
 ],
 disciplines:["应用机器学习 · 统计建模 · 决策科学","Applied ML · Statistical modelling · Decision science","応用機械学習・統計モデリング・意思決定科学"],
 employers:["任职机构","Employers","勤務先"],
 open:["正在考虑伦敦的数据科学岗位","Open to data science roles in London","ロンドンでデータサイエンス職を検討中"],
 visa:["英国家属签证有效期至 2032 年，可在英国工作，无需雇主担保","UK dependant visa valid until 2032 · Right to work without employer sponsorship","英国の家族帯同ビザは 2032 年まで有効・就労可・雇用主のスポンサー不要"],
 publications:["论文","Publications","論文"],
 patents:["专利","Patent","特許"],
 first:["第一作者","First author","筆頭著者"],
 coFirst:["共同第一作者","Co-first author","共同筆頭著者"],
 coAuthor:["共同作者","Co-author","共著者"],
 patent:["基于第一性原理和量子振荡测试的分析系统及方法","Analysis System and Method Based on First-Principles and Quantum Oscillation Testing","第一原理と量子振動測定に基づく解析システムおよび方法"],
 patentText:["共同发明人 · 专利权人为南京大学。","Named co-inventor · Patent holder: Nanjing University.","共同発明者 · 特許権者：南京大学。"],
 granted:["2025 年授权","Granted in 2025","2025 年に登録"],
 honours:["荣誉与竞赛","Honours & competitions","受賞・コンテスト"]
};
const careerExperience=[
 {key:"li-auto",logo:"li-auto.ico",org:["理想汽车","Li Auto","理想汽車"],site:"https://www.lixiang.com/",title:["数据科学家 · 电池智能部门","Data Scientist · Battery Intelligence Department","データサイエンティスト・バッテリーインテリジェンス部門"],
  period:["2024 年 7 月至 2026 年 12 月","Jul 2024 – Dec 2026","2024 年 7 月〜2026 年 12 月"],projects:["risk-ranking","battery-longevity","feature-store","risk-workbench","work-order-nlp"]},
 {key:"bytedance",logo:"bytedance.png",org:["字节跳动","ByteDance","ByteDance"],site:"https://www.bytedance.com/?locale=en",title:["数据分析","Data Analytics","データ分析"],period:["2023 年 5 月至 9 月","May – Sep 2023","2023 年 5 月〜9 月"],projects:["fanqie-ip","qishui-acquisition"]},
 {key:"soochow",logo:"soochow.ico",org:["东吴证券","Soochow Securities","東呉証券"],site:"https://www.dwzq.com.cn/",title:["股票研究","Equity Research","株式リサーチ"],period:["2021 年 11 月至 2022 年 3 月","Nov 2021 – Mar 2022","2021 年 11 月〜2022 年 3 月"],projects:["equity-research"]}
];
const careerEducation=[
 {degree:["硕士 · 计算材料科学","MSc · Computational Materials Science","修士・計算材料科学"],period:["2021 年 9 月至 2024 年 6 月","Sep 2021 – Jun 2024","2021 年 9 月〜2024 年 6 月"],
  project:"fermi-surface"},
 {degree:["本科 · 材料科学与工程","BSc · Materials Science & Engineering","学士・材料科学と工学"],period:["2017 年 9 月至 2021 年 7 月","Sep 2017 – Jul 2021","2017 年 9 月〜2021 年 7 月"],
  honours:[["GPA 4.6/5.0 · 年级前 1%","GPA 4.6/5.0 · Top 1% of cohort","GPA 4.6/5.0・学年上位 1%"],["国家奖学金","National Scholarship","国家奨学金"],["优秀毕业生","Outstanding Graduate","優秀卒業生"],["江苏省三好学生","Jiangsu Province Outstanding Student","江蘇省優秀学生"],["2020 年 MCM/ICM 数学建模竞赛荣誉提名 · 队长","MCM/ICM 2020 Honorable Mention · Team captain","MCM/ICM 2020 数理モデリング大会・佳作（チームリーダー）"]]}
];
const careerUniversity=["南京大学","Nanjing University","南京大学"];
const careerPapers=[
 {role:"first",title:["二维 RuO₂ 和 OsO₂ 晶体结构与电子性质的第一性原理研究","First-principles studies on the crystal structure and electronic properties of two-dimensional RuO₂ and OsO₂","二次元 RuO₂ および OsO₂ の結晶構造と電子物性の第一原理研究"],journal:"Physical Review B 109, 075411 (2024)",doi:"10.1103/PhysRevB.109.075411"},
 {role:"coFirst",title:["反铁磁半金属 Ni₃In₂Se₂ 的晶体生长、输运和磁性质","Crystal growth, transport, and magnetic properties of antiferromagnetic semimetal Ni₃In₂Se₂ crystals","反強磁性半金属 Ni₃In₂Se₂ の結晶成長、輸送特性および磁気特性"],journal:"Physical Review Materials 7, 084203 (2023)",doi:"10.1103/PhysRevMaterials.7.084203"},
 {role:"coAuthor",title:["层状氧硒化物中孤对电子诱导的模式选择性非谐性","Mode-selective anharmonicity induced by lone-pair electrons in layered oxyselenides","層状酸セレン化物における孤立電子対が誘起するモード選択的非調和性"],journal:"Physical Review B 109, 024302 (2024)",doi:"10.1103/PhysRevB.109.024302"},
 {role:"coAuthor",title:["利用强磁场下的德哈斯–范阿尔芬量子振荡探测拓扑金属 β-ReO₂ 的费米面与塞曼分裂","Fermiology and Zeeman splitting of the topological metal β-ReO₂ probed by de Haas–van Alphen quantum oscillations under high magnetic fields","強磁場下のド・ハース–ファン・アルフェン量子振動で探るトポロジカル金属 β-ReO₂ のフェルミ面とゼーマン分裂"],journal:"Physical Review B 110, 205109 (2024)",doi:"10.1103/PhysRevB.110.205109"}
];
const careerSkills=[
 {title:["基础工具","Core tools","主要ツール"],items:["Python","SQL / HiveSQL","PySpark","Git","Docker"]},
 {title:["建模方法","Modelling methods","モデリング手法"],items:[["统计建模","Statistical modelling","統計モデリング"],["因果推断","Causal inference","因果推論"],["风险排序","Risk ranking","リスク順位付け"],["特征工程","Feature engineering","特徴量エンジニアリング"],["自然语言处理","NLP","自然言語処理"]],project:"risk-ranking"},
 {title:["机器学习交付","ML delivery","機械学習の運用"],items:[["机器学习运维（MLOps）","MLOps","機械学習の運用（MLOps）"],["特征库","Feature stores","特徴量ストア"],["批处理流程","Batch pipelines","バッチ処理"],["数据质量检查","Data-quality checks","データ品質管理"],["模型监控","Model monitoring","モデル監視"]],project:"feature-store"},
 {title:["产品工程","Product engineering","プロダクト開発"],items:[["网页和 API","Web & APIs","ウェブと API"],["异步分析","Asynchronous analysis","非同期分析"],"StarRocks",["结果版本管理","Versioned outputs","結果のバージョン管理"],["跨团队交付","Cross-functional delivery","部門横断の連携"]],project:"risk-workbench"},
 {title:["语言","Languages","言語"],items:[["普通话与粤语 · 母语","Mandarin & Cantonese · Native","中国語（普通話・広東語）・母語"],["英语 · 托福 104","English · TOEFL 104","英語・TOEFL 104"],["日语 · JLPT N1","Japanese · JLPT N1","日本語・JLPT N1"]]}
];

// IDs match the homepage covers and detail routes. Resume metrics below are for local review.
const careerProjects={
 "risk-ranking":{
  title:["安全风险排序与模型运维","Safety Risk Ranking & MLOps","安全リスクの順位付けと MLOps"],
  role:["从零到一技术主导","0-to-1 Technical Lead","ゼロからの技術開発を主導"],
  impact:["排名前 2% 的车辆覆盖了 93% 的评估案例","The top-ranked 2% of vehicles captured 93% of evaluated cases.","順位上位 2% の車両が評価対象事例の 93% をカバーしました。"],
  summary:[
   ["主导开发","Led development of an ","開発を主導した"],
   ["可解释的相对风险评分","explainable relative-risk score","説明可能な相対リスクスコア"],
   ["，在标签稀缺时为罕见热失控案例的排查排序。"," to prioritise rare thermal-runaway investigations with scarce labels. ","は、ラベルが少ない状況で、稀な熱暴走事例の調査に優先順位を付けるものです。"],
   ["排名前 2% 的车辆覆盖了 93% 的评估案例","The top-ranked 2% of vehicles captured 93% of evaluated cases","順位上位 2% の車両に評価対象事例の 93% が含まれ"],
   ["，把排查范围从数万辆缩小到数千辆。评分用于排序，不代表故障概率。用 Mann–Whitney 检验和相关性聚类筛选来自特征库的",", narrowing the review pool from tens of thousands of vehicles to thousands. The score ranks cases rather than estimating failure probabilities. Used Mann–Whitney screening and correlation clustering on ","、調査対象を数万台から数千台に絞り込みました。スコアは相対順位であり、故障確率ではありません。特徴量ストアの"],
   ["1,500 多项车辆行为特征","1,500+ vehicle-behaviour features","1,500 以上の車両行動特徴量"],
   ["，按平台归一化后以拟合的累积分布计分。交付每月运行的 Docker 批量训练与评分流程，配套质量检查、API 发布和监控。"," from the Feature Store, then scored with fitted cumulative distributions and platform-aware normalisation. Delivered monthly Docker-packaged batch training and scoring with quality checks, API publication and monitoring.","を Mann–Whitney 検定と相関クラスタリングで選別し、プラットフォーム別の正規化と当てはめた累積分布でスコア化。Docker による月次のバッチ学習・スコアリングに品質チェック、API 公開、監視を組み込みました。"]
  ],
  methods:[["Mann–Whitney 检验","Mann–Whitney tests","Mann–Whitney 検定"],["相关性聚类","Correlation clustering","相関クラスタリング"],["拟合分布评分","Fitted CDF scoring","当てはめた累積分布による採点"],["机器学习运维（MLOps）","MLOps","機械学習の運用（MLOps）"]]},
 "battery-longevity":{
  title:["电池寿命与 OTA 策略","Battery Longevity & OTA Strategy","バッテリー寿命と OTA 戦略"],
  role:["端到端分析主导","End-to-End Analytics Lead","分析全体を主導"],
  impact:["单一车型预计可避免数千万元人民币的保修成本，并非已实现的节省","Projected tens of millions of RMB in avoided warranty costs for one vehicle model, not realised savings.","1 車種で数千万元の保証費用を回避できると推計。実際の削減額ではありません。"],
  summary:[
   ["主导","Led ","主導したのは、"],
   ["电池寿命的因果分析与分群干预评估","causal analysis and cohort-targeted intervention evaluation","バッテリー寿命の因果分析と車両群別の介入評価"],
   ["。用倾向得分匹配、处理组平均处理效应和剂量反应分析识别可干预的使用行为。预测电池健康度轨迹，与工程和售后团队评估分阶段 OTA 更新。基于六个月的匹配队列和同车反事实评估，"," for battery longevity. Used propensity score matching, average treatment effects on the treated and dose–response analysis to identify behaviours that could be changed. Forecast battery state of health and evaluated a staged over-the-air software rollout with engineering and after-sales teams. Six-month matched-cohort and within-vehicle counterfactual evaluations supported a ","です。傾向スコアマッチング、処置群の平均処置効果、用量反応分析で改善可能な利用行動を特定。バッテリー健全度を予測し、技術・アフターサービス部門と段階的な OTA 更新を評価しました。6 か月間のマッチング済みコホート評価と同一車両の反実仮想評価に基づき、"],
   ["预计单一车型可避免数千万元人民币的保修成本","projection of tens of millions of RMB in avoided warranty costs for one vehicle model","1 車種で数千万元の保証費用を回避できると推計しました"],
   ["，并非已实现的节省。",", not realised savings.","。実際の削減額ではありません。"]
  ],
  methods:[["倾向得分匹配","Propensity score matching","傾向スコアマッチング"],["处理组平均处理效应","Average treatment effect on the treated","処置群の平均処置効果"],["剂量反应分析","Dose–response analysis","用量反応分析"],["电池健康度预测","State-of-health forecasting","健全度の予測"]]},
 "feature-store":{
  title:["离线特征库","Offline Feature Store","オフライン特徴量ストア"],
  role:["从零到一技术主导","0-to-1 Technical Lead","ゼロからの技術開発を主導"],
  impact:["特征开发时间缩短约 85%","Cut feature-development time by approximately 85%.","特徴量の開発時間を約 85% 短縮しました。"],
  summary:[
   ["从零主导搭建部门级离线特征库，覆盖","Led the build of a department-wide offline feature store from scratch. It covered ","部門共通のオフライン特徴量ストアの構築をゼロから主導。"],
   ["1,500 多项车辆周期行为特征","1,500+ vehicle-cycle behaviour features","1,500 以上の車両サイクル行動特徴量"],
   ["，将"," and cut ","をカバーし、"],
   ["特征开发时间缩短约 85%","feature-development time by approximately 85%","特徴量の開発時間を約 85% 短縮しました"],
   ["，并减少了重复计算和存储。设计 Git 管理的 YAML 注册表和数据血缘模型，用 PySpark 对齐时间并聚合跨信号数据，加入入库校验、历史回填及监控。分析、训练、评分和调查由此共用同一套特征定义。"," while reducing duplicated computation and storage. Designed a Git-controlled YAML registry and lineage model. Used PySpark for temporal alignment and cross-signal aggregation, with ingestion checks, historical backfills and monitoring. Analysis, training, scoring and investigations could reuse the same feature definitions.","。重複する計算やデータ保存も削減。Git 管理の YAML 登録簿とデータリネージを設計し、PySpark で時刻整合と信号間の集計を実装しました。取り込み検証、履歴の補完、監視を組み込み、分析・学習・スコアリング・調査で定義を共通化しました。"]
  ],
  methods:["PySpark",["特征工程","Feature engineering","特徴量エンジニアリング"],["时间对齐与聚合","Temporal alignment & aggregation","時刻整合と集計"],["数据质量检查","Data-quality checks","データ品質管理"]]},
 "risk-workbench":{
  title:["AI 辅助的风险研判与调查产品","AI-Assisted Risk Intelligence & Investigation Product","AI を活用したリスク分析・調査プロダクト"],
  role:["云端产品交付主导","Cloud Product Delivery Lead","クラウドでのプロダクト提供を主導"],
  impact:["20 多名内部用户使用工作台，每月共分析 1,000 多辆车","20+ internal users used the workbench to analyse 1,000+ vehicles monthly.","20 人以上の社内ユーザーがこのツールを利用し、月に 1,000 台以上を分析しました。"],
  summary:[
   ["主导风险调查工作台的云端交付，开发中使用 AI 编程辅助。","Led cloud delivery of an evidence-based risk investigation workbench with AI coding assistance. ","リスク調査ワークベンチのクラウド提供を主導し、開発に AI のコーディング支援を活用しました。"],
   ["20 多名内部用户用该平台每月分析 1,000 多辆车","20+ internal users used the workbench to analyse 1,000+ vehicles monthly","20 人以上の社内ユーザーがこのツールで月に 1,000 台以上の車両を分析"],
   ["。把同群基准、车辆历史回放、特征解释、相似性分析和历史故障证据接入同一流程。采用",". Connected cohort benchmarks, vehicle-level replay, feature explanations, similarity analysis and historical failure evidence in a single workflow. Used ","しました。車両群の比較、履歴の再生、特徴量の説明、類似度分析、過去の故障事例を一つにまとめました。"],
   ["Web、API 与异步任务架构","a Web, API and asynchronous worker architecture","Web・API・非同期ワーカー構成"],
   ["，结合 StarRocks 分析、访问控制和结果版本管理，支持复查。"," with StarRocks-backed analytics, controlled access and versioned outputs for reproducible reviews.","に StarRocks、アクセス管理、結果のバージョン管理を組み合わせ、同じ条件で調査を再現できるようにしました。"]
  ],
  methods:[["群体基准比较","Cohort benchmarking","コホート比較"],["相似性分析","Similarity analysis","類似度分析"],["异步分析","Asynchronous analysis","非同期分析"],["结果版本管理","Versioned outputs","結果のバージョン管理"]]},
 "work-order-nlp":{
  title:["售后工单 NLP 分类","After-Sales NLP Classification","アフターサービス記録の NLP 分類"],
  role:["模型与工作流程交付","Model & Workflow Delivery","モデル・業務フローの導入"],
  impact:["三个月内将工单分类准确率从 83% 提升到 96%","Raised work-order classification accuracy from 83% to 96% within three months.","アフターサービス記録の分類正解率が 3 か月で 83% から 96% に向上しました。"],
  summary:[
   ["搭建人机协作的售后工单分类系统，覆盖","Built a human-in-the-loop classification system for ","人による確認を組み込んだ分類システムを構築し、"],
   ["5 万多条含噪工单和 30 多个类别","50,000+ noisy after-sales work orders across 30+ categories","5 万件以上のノイズを含むアフターサービス記録と 30 以上のカテゴリ"],
   ["。与售后专家共同制定标签体系，用关键词级 F1 评估术语，并使用领域 TF-IDF 特征训练随机森林。低置信度案例交由专家复核，经验证的标签用于每周再训练。系统实现了",". Co-designed the taxonomy with after-sales experts, evaluated expert terms using keyword-level F1 and trained a random forest on domain-informed TF-IDF features. Routed low-confidence cases to experts and used verified labels for weekly retraining. The system automated ","に対応しました。専門家とラベル体系を設計し、用語をキーワード単位の F1 で評価。業務用語を反映した TF-IDF 特徴量でランダムフォレストを学習しました。信頼度の低い事例は専門家が確認し、検証済みのラベルを毎週の再学習に利用しました。"],
   ["超过 93% 的已标注样本自动分类","classification of over 93% of labelled samples","ラベル付きサンプルの 93% 超を自動分類"],
   ["，并在"," and ","し、"],
   ["三个月内将准确率从 83% 提升到 96%","raised accuracy from 83% to 96% within three months","3 か月で正解率が 83% から 96% に向上"],
   ["，加权 F1 大于 0.90，每周替代约 12 小时的人工分类工作。"," (weighted F1 above 0.90), replacing roughly 12 hours of manual classification per week.","しました。重み付き F1 は 0.90 を上回り、手作業での分類が週に約 12 時間減りました。"]
  ],
  methods:[["词频–逆文档频率（TF-IDF）","TF-IDF","単語頻度・逆文書頻度（TF-IDF）"],["随机森林","Random forest","ランダムフォレスト"],["关键词级 F1","Keyword-level F1","キーワード単位の F1"],["人工复核","Human-in-the-loop review","人による確認"]]},
 "fanqie-ip":{
  title:["番茄小说 IP 热度模型","Fanqie IP Popularity Model","番茄小説 IP の人気モデル"],
  role:["模型与看板负责人","Model & Dashboard Owner","モデル・ダッシュボード担当"],
  impact:["目标内部用户的采用率约 60%","Approximately 60% adoption among target internal users.","対象の社内ユーザーの利用率は約 60% でした。"],
  summary:[
   ["在云端部署每日 IP 热度模型，自动整合站内外的消费、传播和搜索信号，监控数据质量。结合","Built and cloud-deployed a daily IP popularity model. Automated integration and quality monitoring for internal and external consumption, distribution and search signals. Combined ","IP 人気の日次モデルをクラウドに導入し、社内外の利用・拡散・検索データを自動統合して品質を監視しました。"],
   ["PCA 统计权重与 AHP 业务权重","PCA-derived statistical weights with business-agreed AHP weights","PCA による統計的な重みと AHP で合意した業務上の重み"],
   ["，帮助市场团队识别增长中的作品和调整推广优先级。目标内部用户的"," to surface emerging titles and inform promotion priorities. Reached ","を組み合わせ、伸び始めた作品の発見と宣伝の優先順位付けを支援しました。対象の社内ユーザーの"],
   ["采用率约 60%","approximately 60% adoption among target internal users","利用率は約 60%"],
   ["。业务复盘发现，调整推广优先级后的一个月，团队推广视频经锚点带来的应用下载量较前一个月",". A business retrospective found that, in the month after marketing adjusted priorities, anchor-tracked app downloads across team-promoted videos were ","でした。業務レビューでは、宣伝の優先順位を調整した後の 1 か月間に、チームが宣伝した動画のリンク経由で計測したアプリのダウンロード数が前の 1 か月間より"],
   ["高约 40%","approximately 40% higher than in the preceding month","約 40% 多い"],
   ["。这是相邻月份的观察性比较，不是模型的因果效果，也不代表应用整体下载量增长。",". This observational comparison does not establish a causal effect of the model or growth in total app downloads.","ことが確認されました。この観察的な比較は、モデルの因果効果やアプリ全体のダウンロード増加を示すものではありません。"]
  ],
  methods:[["主成分分析","Principal component analysis","主成分分析"],["层次分析法","Analytic hierarchy process","階層分析法"],["自动化数据管道","Automated ETL","データ処理の自動化"]]},
 "qishui-acquisition":{
  title:["汽水音乐获客定向","Qishui Music Acquisition Targeting","汽水音楽の新規ユーザー獲得ターゲティング"],
  role:["获客问题诊断","Acquisition Diagnostics","新規ユーザー獲得の課題分析"],
  impact:["识别出受众饱和，帮助市场团队调整推广方向","Identified audience saturation and helped marketing redirect promotion.","対象ユーザー層の飽和を特定し、宣伝先の見直しを支援しました。"],
  summary:[
   ["诊断视频推广的新用户激活下滑，识别出","Diagnosed ","動画経由の新規アクティベーション減少を分析し、"],
   ["受众饱和","audience saturation","対象ユーザー層の飽和"],
   ["问题。通过漏斗分析和跨产品人群匹配，比较各内容垂类的已安装用户渗透率与新用户激活率，"," behind falling new-user activations in video-led acquisition. Used funnel analysis and cross-product audience matching to compare installed-user penetration and new-user activation by content vertical, ","を特定。ファネル分析と製品間のユーザー照合で、分野別に既存ユーザーの割合と新規アクティベーション率を比較し、"],
   ["帮助市场团队调整推广方向","helping marketing redirect promotion","宣伝先の見直しを支援"],
   ["。",".","しました。"]
  ],
  methods:[["漏斗分析","Funnel analysis","ファネル分析"],["跨产品人群匹配","Cross-product audience matching","製品間のユーザー照合"],["分群比较","Segment comparison","セグメント比較"]]},
 "equity-research":{
  title:["Harmonic Drive Systems","Harmonic Drive Systems","ハーモニック・ドライブ・システムズ"],
  role:["股票研究分析师","Equity Research Analyst","株式リサーチアナリスト"],
  impact:["构建定量股价情景，支持投资研究","Built quantitative price scenarios to inform investment research.","株価の定量シナリオを作成し、投資調査を支援しました。"],
  summary:[
   ["研究","Researched ","調査対象は"],
   ["Harmonic Drive Systems","Harmonic Drive Systems","ハーモニック・ドライブ・システムズ"],
   ["。综合公司基本面、竞争格局、经营表现和市场条件，用"," by combining fundamentals, competitive positioning, operating performance and market conditions. Built ","です。ファンダメンタルズ、競争環境、業績、市場動向を総合し、"],
   ["定量股价情景","quantitative price scenarios","株価の定量シナリオ"],
   ["支持短、中、长期的投资研究。"," to inform short-, medium- and long-term investment research.","で短期・中期・長期の投資調査を支援しました。"]
  ],
  methods:[["基本面研究","Fundamental analysis","ファンダメンタルズ分析"],["情景分析","Scenario analysis","シナリオ分析"],["定量建模","Quantitative modelling","定量モデリング"]]},
 "fermi-surface":{
  title:["开源三维费米面分析工具","Open-source 3D Fermi-surface Analysis Tool","オープンソースの三次元フェルミ面解析ツール"],
  role:["工具开发","Tool Development","ツール開発"],
  impact:["用 SKEAF 的输出将计算所得的量子振荡轨道映射到三维费米面的对应区域","Mapped calculated quantum-oscillation orbits to regions of a 3D Fermi surface using SKEAF output.","SKEAF の出力を利用し、計算した量子振動軌道を三次元フェルミ面の対応する領域に重ねました。"],
  summary:[
   ["开发","Developed an ","開発した"],
   ["开源三维费米面分析工具","open-source 3D Fermi-surface analysis tool","オープンソースの三次元フェルミ面解析ツール"],
   ["。用 marching cubes 重建曲面，用 HDBSCAN 划分区域，把计算所得的量子振荡轨道映射到相应区域。工具使用 SKEAF 输出，不是重写 SKEAF。",". Used marching cubes to reconstruct the surface and HDBSCAN to cluster regions, then mapped calculated quantum-oscillation orbits to those regions. The tool uses SKEAF output and does not reimplement SKEAF.","では、marching cubes で曲面を再構成し、HDBSCAN で領域を分割。計算した量子振動軌道を対応する領域に重ねました。SKEAF の出力を利用し、SKEAF 自体は実装していません。"]
  ],
  methods:[["移动立方体法（Marching cubes）","Marching cubes","マーチングキューブ法"],["层次密度聚类（HDBSCAN）","HDBSCAN","階層型密度ベースクラスタリング（HDBSCAN）"],["三维可视化","3D visualisation","三次元可視化"]]}
};
