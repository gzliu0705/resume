"use strict";
// Public copy: the one-page General DS resume supplies title/role pairs where listed;
// the two-page master supplies the remaining content.
// Language slots: [简体中文, English, 日本語]. Internal outcome figures are omitted.
const careerSections={
 experience:["职业经历","Experience","職歴"],
 education:["教育","Education","学歴"],
 research:["科研成果","Selected research","主な研究実績"],
 skills:["技能与语言","Skills & languages","スキルと言語"]
};
const careerCopy={
 indexLabel:["职业经历页目录","Career sections","キャリアのセクション"],
 summary:["简介","Summary","概要"],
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
  honours:[["GPA 4.6/5.0 · 年级前 1%","GPA 4.6/5.0 · Top 1% of cohort","GPA 4.6/5.0・学年上位 1%"],["国家奖学金","National Scholarship","国家奨学金"],["优秀毕业生","Outstanding Graduate","優秀卒業生"],["江苏省三好学生","Jiangsu Province Outstanding Student","江蘇省優秀学生"],["MCM/ICM 数学建模竞赛荣誉提名 · 队长","MCM/ICM Honorable Mention · Team captain","MCM/ICM 数理モデリング大会・佳作（チームリーダー）"]]}
];
const careerUniversity=["南京大学","Nanjing University","南京大学"];
const careerPapers=[
 {role:"first",title:"First-principles studies on the crystal structure and electronic properties of two-dimensional RuO₂ and OsO₂",journal:"Physical Review B 109, 075411 (2024)",doi:"10.1103/PhysRevB.109.075411"},
 {role:"coFirst",title:"Crystal growth, transport, and magnetic properties of antiferromagnetic semimetal Ni₃In₂Se₂ crystals",journal:"Physical Review Materials 7, 084203 (2023)",doi:"10.1103/PhysRevMaterials.7.084203"},
 {role:"coAuthor",title:"Mode-selective anharmonicity induced by lone-pair electrons in layered oxyselenides",journal:"Physical Review B 109, 024302 (2024)",doi:"10.1103/PhysRevB.109.024302"},
 {role:"coAuthor",title:"Fermiology and Zeeman splitting of the topological metal β-ReO₂ probed by de Haas–van Alphen quantum oscillations under high magnetic fields",journal:"Physical Review B 110, 205109 (2024)",doi:"10.1103/PhysRevB.110.205109"}
];
const careerSkills=[
 {title:["基础工具","Core tools","主要ツール"],items:["Python","SQL / HiveSQL","PySpark","Git","Docker"]},
 {title:["建模方法","Modelling methods","モデリング手法"],items:[["统计建模","Statistical modelling","統計モデリング"],["因果推断","Causal inference","因果推論"],["风险排序","Risk ranking","リスク順位付け"],["特征工程","Feature engineering","特徴量エンジニアリング"],["自然语言处理","NLP","自然言語処理"]],project:"risk-ranking"},
 {title:["机器学习交付","ML delivery","機械学習の運用"],items:["MLOps",["特征库","Feature stores","特徴量ストア"],["批处理流程","Batch pipelines","バッチ処理"],["数据质量检查","Data-quality checks","データ品質管理"],["模型监控","Model monitoring","モデル監視"]],project:"feature-store"},
 {title:["产品工程","Product engineering","プロダクト開発"],items:[["网页和 API","Web & APIs","ウェブと API"],["异步分析","Asynchronous analysis","非同期分析"],"StarRocks",["结果版本管理","Versioned outputs","結果のバージョン管理"],["跨团队交付","Cross-functional delivery","部門横断の連携"]],project:"risk-workbench"},
 {title:["语言","Languages","言語"],items:[["普通话与粤语 · 母语","Mandarin & Cantonese · Native","中国語（普通話・広東語）・母語"],["英语 · 托福 104","English · TOEFL 104","英語・TOEFL 104"],["日语 · JLPT N1","Japanese · JLPT N1","日本語・JLPT N1"]]}
];

// IDs match the homepage covers and detail routes. Keep internal metrics off the site.
const careerProjects={
 "risk-ranking":{
  title:["安全风险排序与模型运维","Safety Risk Ranking & MLOps","安全リスクの順位付けと MLOps"],
  role:["从零到一技术主导","0-to-1 Technical Lead","ゼロからの技術開発を主導"],
  summary:[
   ["主导开发","Led development of an ","開発を主導した"],
   ["可解释的相对风险评分","explainable relative-risk score","説明可能な相対リスクスコア"],
   ["，用于在标签稀缺时确定罕见热失控案例的排查优先级。用 Mann–Whitney 检验和相关性聚类筛选特征，按平台归一化后，以拟合的累积分布计分。交付"," to prioritise investigation of rare thermal-runaway cases with scarce labels. Screened features with Mann–Whitney tests and correlation clustering, then scored with fitted cumulative distributions and platform-aware normalisation. Delivered ","は、ラベルが少ない状況で、稀な熱暴走事例の調査に優先順位を付けるものです。Mann–Whitney 検定と相関クラスタリングで特徴量を選び、プラットフォーム別の正規化と当てはめた累積分布を使ってスコア化。"],
   ["Docker 批量训练与评分流程","Docker-packaged batch training and scoring","Docker によるバッチ学習とスコアリング"],
   ["，含质量检查、API 发布和监控。分数是相对排序，不是故障概率。",", with quality checks, API publication and monitoring. The score ranks cases rather than estimating failure probabilities.","に品質チェック、API 公開、監視を組み込みました。スコアは相対順位であり、故障確率ではありません。"]
  ],
  methods:[["Mann–Whitney 检验","Mann–Whitney tests","Mann–Whitney 検定"],["相关性聚类","Correlation clustering","相関クラスタリング"],["拟合分布评分","Fitted CDF scoring","当てはめた累積分布による採点"],"MLOps"]},
 "battery-longevity":{
  title:["电池寿命与 OTA 策略","Battery Longevity & OTA Strategy","バッテリー寿命と OTA 戦略"],
  role:["端到端分析主导","End-to-End Analytics Lead","分析全体を主導"],
  summary:[
   ["主导","Led ","主導したのは、"],
   ["电池寿命的因果分析与分群干预评估","causal analysis and cohort-targeted intervention evaluation","バッテリー寿命の因果分析と車両群別の介入評価"],
   ["。用倾向得分匹配、处理组平均处理效应和剂量反应分析识别可干预的使用行为。预测电池健康度轨迹，与工程和售后团队评估"," for battery longevity. Used propensity score matching, treatment-effect estimation and dose–response analysis to identify behaviours that could be changed. Forecast battery state of health and worked with engineering and after-sales teams to evaluate ","です。傾向スコアマッチング、処置群の平均処置効果、用量反応分析で改善可能な利用行動を特定。バッテリー健全度を予測し、技術・アフターサービス部門と"],
   ["分阶段 OTA 更新","a staged over-the-air software rollout","段階的な OTA 更新"],
   ["。保修收益属于预测，未作为实际节省。",". Warranty benefits were projected, not realised savings.","を評価しました。保証費用の削減は予測であり、実績ではありません。"]
  ],
  methods:[["倾向得分匹配","Propensity score matching","傾向スコアマッチング"],["处理组平均处理效应","Average treatment effect on the treated","処置群の平均処置効果"],["剂量反应分析","Dose–response analysis","用量反応分析"],["电池健康度预测","State-of-health forecasting","健全度の予測"]]},
 "feature-store":{
  title:["离线特征库","Offline Feature Store","オフライン特徴量ストア"],
  role:["从零到一技术主导","0-to-1 Technical Lead","ゼロからの技術開発を主導"],
  summary:[
   ["从零主导搭建","Led the build of a ","ゼロから構築を主導した"],
   ["部门级离线特征库","department-wide offline feature store","部門共通のオフライン特徴量ストア"],
   ["。设计 Git 管理的 YAML 注册表和数据血缘模型，以"," from scratch. Designed a Git-controlled YAML registry and lineage model. Used ","では、Git 管理の YAML 登録簿とデータリネージを設計。"],
   ["PySpark 批处理","PySpark batch pipelines","PySpark のバッチ処理"],
   ["对齐时间并聚合跨信号数据，加入入库校验、历史回填及监控。分析、训练、评分和调查由此共用同一套特征定义。"," for temporal alignment and cross-signal aggregation, with ingestion checks, historical backfills and monitoring. Analysis, training, scoring and investigations could reuse the same feature definitions.","で時刻整合と信号間の集計を行い、取り込み検証、履歴の補完、監視を実装。分析、学習、スコアリング、調査で特徴量の定義を共通化しました。"]
  ],
  methods:["PySpark",["特征工程","Feature engineering","特徴量エンジニアリング"],["时间对齐与聚合","Temporal alignment & aggregation","時刻整合と集計"],["数据质量检查","Data-quality checks","データ品質管理"]]},
 "risk-workbench":{
  title:["AI 辅助的风险研判与调查产品","AI-Assisted Risk Intelligence & Investigation Product","AI を活用したリスク分析・調査プロダクト"],
  role:["云端产品交付主导","Cloud Product Delivery Lead","クラウドでのプロダクト提供を主導"],
  summary:[
   ["主导交付","Led cloud delivery of an ","クラウドで提供を主導した"],
   ["风险调查工作台","evidence-based risk investigation workbench","リスク調査ワークベンチ"],
   ["，开发中使用 AI 编程辅助。把同群基准、车辆历史回放、特征解释、相似性分析和历史故障证据接入同一流程。采用"," with AI coding assistance. Connected cohort benchmarks, vehicle-level replay, feature explanations, similarity analysis and historical failure evidence. Used ","は、AI のコーディング支援を活用して開発。車両群の比較、履歴の再生、特徴量の説明、類似度分析、過去の故障事例を一つにまとめました。"],
   ["Web、API 与异步任务架构","a Web, API and asynchronous worker architecture","Web・API・非同期ワーカー構成"],
   ["，结合 StarRocks 分析、访问控制和结果版本管理，支持复查。"," with StarRocks-backed analytics, controlled access and versioned outputs for reproducible reviews.","に StarRocks、アクセス管理、結果のバージョン管理を組み合わせ、同じ条件で調査を再現できるようにしました。"]
  ],
  methods:[["群体基准比较","Cohort benchmarking","コホート比較"],["相似性分析","Similarity analysis","類似度分析"],["异步分析","Asynchronous analysis","非同期分析"],["结果版本管理","Versioned outputs","結果のバージョン管理"]]},
 "work-order-nlp":{
  title:["售后工单 NLP 分类","After-Sales NLP Classification","アフターサービス記録の NLP 分類"],
  role:["模型与工作流程交付","Model & Workflow Delivery","モデル・業務フローの導入"],
  summary:[
   ["搭建","Built a ","構築した"],
   ["人机协作的售后工单分类系统","human-in-the-loop classifier for noisy after-sales work orders","人による確認を組み込んだサービス記録の分類器"],
   ["，与售后专家共同制定标签体系。用关键词级 F1 评估术语，使用领域 TF-IDF 特征训练随机森林。把"," and co-designed its taxonomy with after-sales experts. Evaluated expert terms using keyword-level F1 and trained a random forest on domain-informed TF-IDF features. Routed ","では、専門家とラベル体系を設計。用語をキーワード単位の F1 で評価し、業務用語を反映した TF-IDF 特徴量でランダムフォレストを学習しました。"],
   ["低置信度案例交由专家复核","low-confidence cases to expert review","信頼度の低い事例は専門家が確認"],
   ["，确认后的标签用于定期再训练。"," and used verified labels for regular retraining.","し、検証済みのラベルを定期的な再学習に利用しました。"]
  ],
  methods:["TF-IDF",["随机森林","Random forest","ランダムフォレスト"],["关键词级 F1","Keyword-level F1","キーワード単位の F1"],["人工复核","Human-in-the-loop review","人による確認"]]},
 "fanqie-ip":{
  title:["番茄小说 IP 热度模型","Fanqie IP Popularity Model","番茄小説 IP の人気モデル"],
  role:["模型与看板负责人","Model & Dashboard Owner","モデル・ダッシュボード担当"],
  summary:[
   ["构建并部署","Built and deployed a ","構築・導入した"],
   ["每日 IP 热度模型","daily IP popularity model","IP 人気の日次モデル"],
   ["，自动整合站内外的消费、传播和搜索信号，监控数据质量。结合"," with automated integration of internal and external consumption, distribution and search signals and data-quality monitoring. Combined ","は、利用・拡散・検索の社内外のデータを自動で統合し、品質を監視。"],
   ["PCA 统计权重与 AHP 业务权重","PCA-derived statistical weights with business-agreed AHP weights","PCA による統計的な重みと AHP で合意した業務上の重み"],
   ["，为市场团队识别增长中的作品和比较推广优先级。"," to surface emerging titles and inform promotion priorities.","を組み合わせ、伸び始めた作品の発見と宣伝の優先順位付けを支援しました。"]
  ],
  methods:[["主成分分析","Principal component analysis","主成分分析"],["层次分析法","Analytic hierarchy process","階層分析法"],["自动化数据管道","Automated ETL","データ処理の自動化"]]},
 "qishui-acquisition":{
  title:["汽水音乐获客定向","Qishui Music Acquisition Targeting","汽水音楽の新規ユーザー獲得ターゲティング"],
  role:["获客问题诊断","Acquisition Diagnostics","新規ユーザー獲得の課題分析"],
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
  summary:[
   ["开发","Developed an ","開発した"],
   ["开源三维费米面分析工具","open-source 3D Fermi-surface analysis tool","オープンソースの三次元フェルミ面解析ツール"],
   ["。用 marching cubes 重建曲面，用 HDBSCAN 划分区域，把计算所得的量子振荡轨道映射到相应区域。工具使用 SKEAF 输出，不是重写 SKEAF。",". Used marching cubes to reconstruct the surface and HDBSCAN to cluster regions, then mapped calculated quantum-oscillation orbits to those regions. The tool uses SKEAF output and does not reimplement SKEAF.","では、marching cubes で曲面を再構成し、HDBSCAN で領域を分割。計算した量子振動軌道を対応する領域に重ねました。SKEAF の出力を利用し、SKEAF 自体は実装していません。"]
  ],
  methods:["Marching cubes","HDBSCAN",["三维可视化","3D visualisation","三次元可視化"]]}
};
