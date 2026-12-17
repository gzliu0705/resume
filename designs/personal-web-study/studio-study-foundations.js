const studyFoundations = [
  {
    id: 'study-data-basics',
    kind: 'lesson',
    title: ['数据科学入门：零基础预备课', 'Data science from scratch: the foundations', 'データサイエンス入門：ゼロからの準備講座'],
    summary: [
      '不需要微积分。先定义业务问题、分析单位和指标，再读懂概率与区间，最后用 Python 算一次点击率。',
      'No calculus required. Define the business question, unit, and metric, learn what probability and intervals tell you, then calculate a click rate in Python.',
      '微積分は不要です。業務上の問い、分析単位、指標を定め、確率と区間の意味を学んでから、Python でクリック率を計算します。'
    ],
    blocks: [
      ['h', ['1. 先分清业务问题和方法', '1. Start with the business question, not the method', '1. 手法より先に、業務上の問いを整理する']],
      ['p', [
        '一家企业问：“新营销活动能否带来更多订单？下个月需要多少服务能力？”这其实是两个问题。',
        'A company asks: “Will the new marketing campaign generate more orders? How much capacity will we need next month?” These are two different questions.',
        'ある企業が「新しい販促施策で注文は増えるか。来月はどれだけの対応能力が必要か」と聞いてきました。これは別々の問いです。'
      ]],
      ['list', [
        ['活动是否造成改变？需要可信的实验或因果设计。A/B 测试用随机分配建立可比较的对照。', 'Did the campaign cause a change? Use a credible experiment or causal design. A/B testing uses random assignment to create comparable groups.', '施策が変化を引き起こしたのか。信頼できる実験や因果推論の設計が必要です。A/B テストではランダム割り付けにより比較可能なグループを作ります。'],
        ['未来会有多少需求？用时间序列预测。预测得准不代表知道需求为何增长。', 'How much demand will there be? Use time-series forecasting. Accurate forecasts do not tell you why demand grew.', '将来の需要はどれくらいか。時系列予測を使います。予測が当たっても、需要が伸びた理由まで分かるわけではありません。'],
        ['贝叶斯方法是在看到数据后更新不确定性的一类推断方法，可用于实验分析，也可用于预测；三者不是互斥的选项。', 'Bayesian inference updates uncertainty after seeing data. It can be used to analyze an experiment or make a forecast; these are not mutually exclusive choices.', 'ベイズ推論は、データを見た後で不確実性についての見方を更新する方法です。実験の分析にも予測にも使え、三者は排他的な選択肢ではありません。']
      ]],
      ['p', [
        '选方法前，先用一句话写下你要做的决策、研究对象、时间范围和衡量指标。问题定义错了，算得再精确也没用。',
        'Before choosing a method, write one sentence naming the decision, who or what it concerns, the time frame, and the metric. A precise calculation cannot rescue the wrong question.',
        '手法を選ぶ前に、何を決めたいのか、対象は何か、期間と指標は何かを一文にまとめます。問いが間違っていれば、精密に計算しても役に立ちません。'
      ]],
      ['h', ['2. 从一张表看懂指标', '2. Read the metrics from a table', '2. 表から指標を読み解く']],
      ['p', ['下面是假设的教学数据，每行代表一位用户。', 'This example uses fictional teaching data. Each row is one user.', '以下は教材用の架空データです。1 行が 1 人のユーザーを表します。']],
      ['table', [
        ['用户', 'User', 'ユーザー'], ['随机分组', 'Randomly assigned group', 'ランダム割り付け先'], ['一周内是否购买', 'Purchased within one week?', '1 週間以内に購入したか'], ['一周内订单收入', 'Order revenue within one week', '1 週間以内の注文売上']
      ], [
        [['甲', 'User 1', 'ユーザー 1'], ['对照组', 'Control', '対照群'], ['0', '0', '0'], ['0 元', 'CNY 0', '0 元']],
        [['乙', 'User 2', 'ユーザー 2'], ['对照组', 'Control', '対照群'], ['1', '1', '1'], ['100 元', 'CNY 100', '100 元']],
        [['丙', 'User 3', 'ユーザー 3'], ['新方案', 'New version', '新案'], ['0', '0', '0'], ['0 元', 'CNY 0', '0 元']],
        [['丁', 'User 4', 'ユーザー 4'], ['新方案', 'New version', '新案'], ['1', '1', '1'], ['150 元', 'CNY 150', '150 元']]
      ]],
      ['list', [
        ['分析单位：每人一行，分母按人数算；订单表可能一人多单，订单行数不等于用户数。', 'Unit: count users in the denominator. An order table can have multiple rows for one user; order rows are not user counts.', '分析単位：分母はユーザー数です。注文表では 1 人が複数回注文することがあるため、注文行数はユーザー数と一致しません。'],
        ['购买率：是否购买记为 0 或 1，平均数就是购买率。对照组和新方案都是 1/2 = 50%。', 'Purchase rate: average the 0/1 purchase indicator. Both the control and the new version have a rate of 1/2 = 50%.', '購入率：購入の有無を 0 または 1 で記録したとき、その平均が購入率です。対照群も新案も 1/2 = 50% です。'],
        ['人均收入：总收入除以全部入组用户数。新方案为 (0 + 150)/2 = 75 元/人，而不是只算买家的 150 元/人；对照组是 50 元/人。', 'Revenue per user: divide total revenue by all assigned users. The new version gives (0 + 150)/2 = CNY 75 per user, not CNY 150 per buyer. The control gives CNY 50 per user.', 'ユーザー当たり売上：総売上を割り付けられた全ユーザー数で割ります。新案は (0 + 150)/2 = 75 元/人で、購入者だけの 150 元/人ではありません。対照群は 50 元/人です。'],
        ['绝对差：新方案减对照组。购买率差为 0 个百分点，人均收入差为 25 元/人；这四人的样本不足以做决策。', 'Absolute difference: subtract the control from the new version. The purchase-rate difference is 0 percentage points and the revenue difference is CNY 25 per user. Four users are not enough to make a decision.', '絶対差：新案から対照群を引きます。購入率の差は 0 パーセントポイント、ユーザー当たり売上の差は 25 元/人です。4 人のデータだけでは判断できません。'],
        ['相对变化：(新方案 − 对照组) ÷ 对照组。对照组指标为零时不能这样算，要换一个合适的指标。', 'Relative change: (new version − control) ÷ control. If the control metric is zero, choose another metric rather than dividing by zero.', '相対変化：(新案 − 対照群) ÷ 対照群。対照群の指標がゼロなら、この計算はできないので別の適切な指標を使います。']
      ]],
      ['p', [
        '实际项目先追踪人数：谁符合资格、谁被分配、谁成功收到、谁购买、谁最终出现在数据表。每一步人数变化都可能引入选择偏差。若配送失败未造成结果数据缺失，意向性分析应以所有符合资格且已分配的用户为分母，按原分组比较；不要事后只选成功送达者或买家。若结果缺失，先查明原因，不要把缺失当作零。',
        'Track who is eligible, assigned, successfully reached, makes a purchase, and ends up in the table. Each drop-off can introduce selection bias. If delivery failures do not leave outcomes missing, use all eligible assigned users in the denominator and compare by original assignment: this is intention-to-treat analysis. Do not restrict the comparison afterward to recipients or buyers. If outcomes are missing, investigate rather than recording them as zeros.',
        '実務では、対象条件を満たした人、割り付けられた人、配信が届いた人、購入した人、最終的に表に載った人の人数を追います。各段階で選択バイアスが生じる可能性があります。配信失敗によって結果が欠測していなければ、適格で割り付けられた全員を分母にし、最初の割り付け先で比較します。これが ITT（割り付けどおりに解析する方法）です。事後に配信成功者や購入者だけに絞らず、欠測があればゼロとせずに原因を調べます。'
      ]],
      ['h', ['3. 概率、抽样波动和区间', '3. Probability, sampling variation, and intervals', '3. 確率、標本のばらつき、区間']],
      ['p', [
        '概率是在明确的模型或规则下，对某事件发生的不确定程度。10/100 = 10% 是观察比例，不保证总体比例恰好是 10%。再抽 100 人，比例可能不同，这就是抽样波动。',
        'Probability expresses uncertainty about an event under stated rules or a model. An observed rate of 10/100 = 10% does not establish that the population rate is exactly 10%. Another sample of 100 could give a different rate: that is sampling variation.',
        '確率は、明示した規則やモデルのもとで出来事が起こる不確かさを表します。10/100 = 10% は観測した割合で、母集団の割合が正確に 10% だと分かったわけではありません。別の 100 人では割合が変わることがあります。これが標本のばらつきです。'
      ]],
      ['list', [
        ['贝叶斯可信区间：在给定先验、模型和数据下，参数的后验分布有指定比例的概率落在区间内。', 'Bayesian credible interval: under the chosen prior, model, and data, the interval contains a specified share of the parameter’s posterior probability.', 'ベイズの信用区間：事前分布、モデル、データを与えたとき、パラメータの事後確率が定められた割合だけ入る区間です。'],
        ['频率学派置信区间：用同样的方法反复抽样并构造区间，指定比例的区间会在长期覆盖固定真值。', 'Frequentist confidence interval: over repeated samples, intervals constructed by the same procedure cover the fixed true value at the stated long-run rate.', '頻度論の信頼区間：同じ手順で標本抽出と区間の計算を繰り返すと、真値を含む区間の割合が長期的に所定の水準になります。'],
        ['预测区间：描述未来观测值可能落在哪里，还包含未来的随机波动，不能用参数区间代替。', 'Prediction interval: describes where a future observation could fall. It includes future random variation, so a parameter interval is not a substitute.', '予測区間：将来の観測値が取り得る範囲を表します。将来の偶然のばらつきも含むため、パラメータの区間では代用できません。']
      ]],
      ['p', [
        '样本多通常让平均水平的估计更稳定，但不能修复错误埋点、非随机分流或预测中的未来数据泄漏。区间窄，也不意味着效果在业务上足够大。',
        'Larger samples usually stabilize estimates of an average, but they cannot fix broken tracking, nonrandom assignment, or leakage of future data into a forecast. A narrow interval does not make an effect large enough to matter.',
        '標本が大きいほど平均の推定は通常安定しますが、計測の不備、非ランダムな割り付け、予測時の未来データの混入は直りません。区間が狭くても、事業上十分な効果とは限りません。'
      ]],
      ['h', ['4. 用 Python 做一个最小练习', '4. Try a minimal Python example', '4. Python で最小限の計算を試す']],
      ['p', [
        '在终端查看 Python 版本并试算。用 Python 3 即可，本系列代码只用标准库。Windows 上若没有 python 命令，可用 py -3 替代。',
        'Check your Python version and try a calculation in a terminal. Use Python 3; the examples in this series need only the standard library. On Windows, use py -3 if the python command is unavailable.',
        'ターミナルで Python のバージョンを確認し、計算を試します。Python 3 の標準ライブラリだけで動きます。Windows で python コマンドが使えなければ、py -3 で代用できます。'
      ]],
      ['code', `python --version
python -c "print(10 / 80)"`],
      ['p', ['接下来，把 10 次点击和 80 位符合分母定义的用户写成变量。', 'Now put the 10 clicks and 80 eligible users in variables.', '次に、クリックした 10 人と分母の定義を満たす 80 人を変数に入れます。']],
      ['code', `clicks = 10
users = 80
click_rate = clicks / users
print(f"{click_rate:.1%}")`],
      ['p', [
        '预期输出 12.5%。/ 表示除法，:.1% 将比例显示为一位小数的百分数。遇到 ZeroDivisionError，先查分母是否为零；遇到 FileNotFoundError，检查工作目录和数据文件的位置。固定随机种子能复现模拟或抽样结果，不会把观察数据变成随机实验。',
        'Expect 12.5%. The slash divides, and :.1% formats the proportion as a percentage with one decimal place. For ZeroDivisionError, check whether the denominator is zero; for FileNotFoundError, check the working directory and the data file’s location. A fixed random seed makes simulation or sampling reproducible; it does not turn observational data into a randomized experiment.',
        '出力は 12.5% です。/ は除算、:.1% は比率を小数第 1 位までのパーセントで表示する指定です。ZeroDivisionError なら分母が 0 でないか、FileNotFoundError なら作業ディレクトリとデータの場所を確認します。乱数シードを固定するとシミュレーションや抽出を再現できますが、観察データがランダム化実験になるわけではありません。'
      ]],
      ['p', [
        '做数据实操时从项目根目录运行实操页给出的命令；含空格的路径用双引号括起来。先读数据来源与使用条款，不要把基于公开数据的演示写成自己的工作经历。',
        'For the hands-on project, run the commands given in the lab from the project root. Put paths containing spaces in double quotes. Read the data provenance and terms of use first, and do not present a public-data exercise as your own work experience.',
        '実習では、実習ページのコマンドをプロジェクトのルートから実行し、空白を含むパスは半角の二重引用符で囲みます。先にデータの出所と利用条件を確認し、公開データを使った演習を自分の実務経験として扱わないでください。'
      ]],
      ['h', ['5. 审阅项目的七项检查', '5. Seven checks for reading a project', '5. プロジェクトを読むときの 7 項目']],
      ['list', [
        ['问题：在问关联、因果，还是未来会发生什么？', 'Question: association, causation, or what will happen next?', '問い：関連、因果、それとも将来の予測か。'],
        ['单位：一行是一人、一笔订单、一天，还是一次曝光？有无重复？', 'Unit: is a row a user, order, day, or impression? Are units repeated?', '単位：1 行は 1 人、1 注文、1 日、1 回の表示のどれか。重複はあるか。'],
        ['时间：观察窗口一致吗？预测时就能拿到这些输入吗？', 'Time: are observation windows consistent? Will the inputs be available when the forecast is made?', '時間：観測期間はそろっているか。予測時点で入力を入手できるか。'],
        ['口径：分子、分母、缺失、零值、退款和币种都定义了吗？', 'Definitions: are numerator, denominator, missing values, zeros, refunds, and currency defined?', '集計定義：分子、分母、欠測、ゼロ値、返金、通貨は定義されているか。'],
        ['比较：基线是什么？人群可比吗？指标是否事先确定？', 'Comparison: what is the baseline, are groups comparable, and were metrics chosen in advance?', '比較：基準は何か。集団は比較可能か。指標は事前に決めたか。'],
        ['不确定性：除了平均数，还报告效果大小、区间和潜在损失。', 'Uncertainty: report effect size, intervals, and potential losses, not just averages.', '不確実性：平均だけでなく、効果の大きさ、区間、潜在的な損失も示す。'],
        ['结论边界：哪些结果不能外推？证据来自随机实验、观察关联，还是预测？', 'Limits: which results cannot be generalized? Is the evidence a randomized experiment, an observational association, or a forecast?', '結論の範囲：どの結果は一般化できないか。根拠はランダム化実験、観察上の関連、予測のどれか。']
      ]],
      ['p', [
        '自测：同事用新方案 100 位购买者的人均消费，对比旧方案 1,000 位被分配用户的人均消费，就说新方案带来更多收入。哪里有问题？',
        'Self-check: a colleague compares average spending among 100 buyers on the new version with average spending among 1,000 assigned users on the old version and concludes the new version generated more revenue. What went wrong?',
        '確認問題：同僚は、新案の購入者 100 人の平均支出と、旧案に割り付けられたユーザー 1,000 人の平均支出を比べ、新案の方が売上を増やしたと言いました。何が問題でしょうか。'
      ]],
      ['p', [
        '参考答案：一组只含购买者，一组包含全部被分配者，分母和选择规则不一致。用相同定义的入组用户作分母，保留未购买者的零收入，并检查随机分流与结果缺失，再评估按意向性原则计算的人均收入差。',
        'Answer: one group counts only buyers, the other counts everyone assigned. The denominators and selection rules differ. Use the same eligibility and assignment definition in both groups, retain zero revenue for non-buyers, and check randomization and missing outcomes before estimating the intention-to-treat difference in revenue per user.',
        '解答：一方は購入者だけ、もう一方は割り付けられた全員で、分母と選択ルールが異なります。両群で同じ定義の割り付け対象者を分母にし、非購入者の売上 0 を残します。ランダム割り付けと結果の欠測を確認してから、ITT によるユーザー当たり売上の差を評価します。'
      ]],
      ['p', ['先跑一次上面的点击率代码，再按顺序进入三个专题和数据实操。', 'Run the click-rate example, then take the three lessons in order before trying the lab.', '上のクリック率のコードを実行してから、3 つの講座を順に読み、実習に進みましょう。']],
      ['link', 'study-bayes', ['贝叶斯方法', 'Bayesian inference', 'ベイズ推論']],
      ['link', 'study-ab-testing', ['A/B 测试', 'A/B testing', 'A/B テスト']],
      ['link', 'study-forecasting', ['时间序列预测', 'Time-series forecasting', '時系列予測']],
      ['link', 'study-lab', ['真实数据实操：也可以从第一阶段开始，遇到概念再回来查', 'Real-data lab: you can also start with stage one and return here as needed', '実データ実習：第 1 段階から始め、必要に応じてここに戻ることもできます']],
      ['link', 'study-python', ['Python 练习', 'Python practice', 'Python の練習']]
    ]
  },
  {
    id: 'study-bayes',
    kind: 'lesson',
    title: ['贝叶斯方法：从猜测到更新判断', 'Bayesian inference: from an initial guess to an updated judgment', 'ベイズ推論：最初の見立てをデータで更新する'],
    summary: [
      '用一周点击率的例子理解先验、似然和后验，手算 Beta–二项更新，再检验结论对先验有多敏感。',
      'Use a one-week click-rate example to learn priors, likelihoods, and posteriors. Work through a beta–binomial update by hand and check how sensitive it is to the prior.',
      '1 週間のクリック率を題材に、事前分布、尤度、事後分布を学びます。ベータ・二項モデルで更新を手計算し、事前分布を変えると結論がどう変わるか確かめます。'
    ],
    blocks: [
      ['p', [
        '这是一家虚构的内容平台，想提高收到推荐后在一周内点击的用户比例。数字只用于教学，不是个人项目或真实公司数据。初学者可用约 40 分钟读第 1–5 节、手算和运行代码，再用约 60 分钟读第 6–9 节、完成练习，并试着向非技术同事解释先验敏感性。学完应能估计达标概率，也知道它不等于因果结论。',
        'A fictional content platform wants more users who receive a recommendation to click within a week. The numbers are for teaching, not from a personal project or a real company. Spend about 40 minutes on sections 1–5, the hand calculation, and the code. Allow another 60 minutes for sections 6–9, the exercises, and explaining prior sensitivity to a nontechnical colleague. You should be able to estimate a target probability and explain why it is not a causal conclusion.',
        '架空のコンテンツサービスで、おすすめを受け取ってから 1 週間以内にクリックする人を増やしたいとします。数値は教材用で、個人の実績や実在企業のデータではありません。まず約 40 分で第 1〜5 節を読み、手計算とコードを試します。さらに約 60 分で第 6〜9 節と演習に取り組み、事前分布への感度を専門外の同僚に説明してみましょう。目標を上回る確率を求め、それが因果関係を示さないことを説明できれば到達点です。'
      ]],
      ['h', ['1. 点击率有没有超过 10%？', '1. Is the click rate above 10%?', '1. クリック率は 10% を上回るか']],
      ['p', [
        '类似推荐过去的点击率约为 10%，但不一定适用于新方式。新推荐展示给 80 位用户，其中 10 人点击，观察点击率为 10/80 = 12.5%。这个比例只描述这 80 位用户。我们要用历史信息和这次观察，更新对未知总体点击率 p 的判断。',
        'Similar recommendations historically had a click rate around 10%, but that may not hold for the new version. Of 80 users shown the new recommendation, 10 clicked: the observed rate is 10/80 = 12.5%. That describes these 80 users. We want to combine past information and new evidence to update what we know about the unknown population rate p.',
        '類似のお勧めのクリック率は過去に約 10% でしたが、新方式にも当てはまるとは限りません。新しい推薦を表示した 80 人のうち 10 人がクリックし、観測クリック率は 10/80 = 12.5% でした。この値は観測した 80 人のものです。過去の情報と今回のデータを合わせて、未知の母集団クリック率 p についての見方を更新します。'
      ]],
      ['formula', 'P(H | D) = P(D | H) × P(H) / P(D)'],
      ['list', [
        ['H 是假设，D 是数据（例如 80 人中有 10 人点击）。P(H) 是看到数据前对假设的判断，也就是先验。', 'H is a hypothesis and D is the data (for example, 10 of 80 users clicked). P(H) is the prior: what you believe about the hypothesis before seeing the data.', 'H は仮説、D はデータです（例：80 人中 10 人がクリック）。P(H) は、データを見る前の仮説についての判断、つまり事前確率です。'],
        ['P(D | H) 是似然：在假设成立时，观察到这组数据的可能性。P(D) 负责归一化。', 'P(D | H) is the likelihood: how probable the observed data would be under the hypothesis. P(D) is the normalizing term.', 'P(D | H) は尤度です。仮説のもとで観測データがどれほど起こりやすいかを表します。分母の P(D) は正規化のための項です。'],
        ['P(H | D) 是后验：看到数据后更新的判断。对连续的 p，我们用后验分布描述不确定性，而不是给某个精确值分配概率。', 'P(H | D) is the posterior: the updated judgment after observing the data. For continuous p, uncertainty is described by a posterior distribution rather than a probability at a single exact value.', 'P(H | D) はデータを見た後の判断、つまり事後確率です。p が連続値なら、特定の一点の確率ではなく、事後分布で不確実性を表します。']
      ]],
      ['p', [
        '不要把条件方向颠倒。即使某个检测很容易检出确实存在的问题，阳性也不保证一定有问题；还要看问题原本有多常见。',
        'Do not reverse the conditioning. A test may readily detect a real problem, but a positive result does not prove the problem is present; its base rate matters too.',
        '条件の向きを逆にしないことが大切です。問題があるときに検査で検出しやすいとしても、陽性だからといって問題があるとは限りません。もともとどれほど頻繁に起きる問題かも関係します。'
      ]],
      ['h', ['2. 手算一次更新', '2. Work through the update by hand', '2. 更新を手計算する']],
      ['p', [
        '每位用户只记录一次：点过记 1，没点记 0。简化假设是每人有相同点击概率 p，给定 p 后用户结果相互独立，于是点击人数服从二项分布。真实用户并不一定相同或独立。',
        'Record one outcome per user: 1 for a click, 0 otherwise. Assume for now that everyone has the same click probability p and that outcomes are independent given p. The total number of users who click then follows a binomial distribution. Real users may differ or influence one another.',
        '記録は 1 人につき 1 回です。クリックありを 1、なしを 0 とします。ここでは全員のクリック確率を同じ p とし、p を与えればユーザー間の結果は独立だと仮定します。このときクリック人数は二項分布に従います。実際にはユーザーに違いがあり、結果が独立でないこともあります。'
      ]],
      ['p', [
        '用 Beta(α, β) 描述 0 到 1 之间的 p，先验均值为 α/(α + β)。在均值相同的情况下，α + β 越大，分布越集中。可把 α 和 β 直观地理解成伪成功数和伪失败数，但它们不等于实际独立历史样本数。取 Beta(4, 36)，先验均值为 4/40 = 10%。观察 n = 80 位用户、x = 10 人点击，也就是 70 人没点。',
        'Use Beta(α, β) as the prior for p, which lies between 0 and 1. Its mean is α/(α + β). At the same mean, a larger α + β gives a tighter prior. Think of α and β as success and failure pseudocounts, not necessarily as counts of actual independent past observations. With Beta(4, 36) the prior mean is 4/40 = 10%. Observe n = 80 users and x = 10 clicks, leaving 70 non-clickers.',
        '0 から 1 の p の事前分布を Beta(α, β) とします。平均は α/(α + β) です。平均が同じなら、α + β が大きいほど分布は集中します。α と β は成功・失敗の擬似カウントと考えられますが、実際に観測した独立な過去データの件数とは限りません。Beta(4, 36) の事前平均は 4/40 = 10% です。n = 80 人中、クリックしたのは x = 10 人、しなかったのは 70 人です。'
      ]],
      ['formula', 'Beta(α + x, β + n − x) = Beta(4 + 10, 36 + 70) = Beta(14, 106)'],
      ['formula', '14 / (14 + 106) ≈ 11.67%'],
      ['p', [
        '12.5% 是观察值；11.67% 是这个先验与模型下的后验均值。模型没有改变数据，而是用数据更新了判断。反复从后验抽取 p，约 69.5% 的抽样值超过 10%。这不是说 69.5% 的用户会点击，或上线有 69.5% 的概率赚钱。',
        '12.5% is the observed rate; 11.67% is the posterior mean under this prior and model. The data have not changed. The estimate has been updated using them. About 69.5% of draws of p from this posterior exceed 10%. That is not the share of users who will click or the chance that launching will be profitable.',
        '12.5% は観測値、11.67% はこの事前分布とモデルでの事後平均です。データを書き換えたのではなく、データを使って推定を更新しました。事後分布から p を繰り返し抽出すると、約 69.5% が 10% を超えます。ユーザーの 69.5% がクリックするという意味でも、リリースが利益を上げる確率が 69.5% という意味でもありません。'
      ]],
      ['h', ['3. 用 Python 标准库运行', '3. Run it with the Python standard library', '3. Python の標準ライブラリで実行する']],
      ['p', [
        '固定 10/80 这组观测，用 Python 3 从后验抽样 30,000 次。随机种子 2025 用于复现模拟，不是重新生成观测数据。下面依次输出观察比例、后验均值、区间的两个端点和达标概率。',
        'Keep the observed 10/80 fixed and draw 30,000 samples from the posterior in Python 3. Seed 2025 makes the simulation reproducible; it does not regenerate the observations. The four lines of output are the observed rate, the posterior mean, both interval endpoints, and the probability of exceeding the target.',
        '観測値 10/80 を固定し、Python 3 で事後分布から 30,000 回抽出します。シード 2025 は計算を再現するためのもので、観測データを作り直すわけではありません。下のコードは、観測比率、事後平均、区間の両端、目標を上回る確率の順に出力します。'
      ]],
      ['code', `import random

rng = random.Random(2025)
prior_success, prior_failure = 4, 36
clicks, users = 10, 80

alpha = prior_success + clicks
beta = prior_failure + users - clicks
samples = sorted(rng.betavariate(alpha, beta) for _ in range(30_000))

mean_p = alpha / (alpha + beta)
lo = samples[int(0.025 * len(samples))]
hi = samples[int(0.975 * len(samples)) - 1]
prob_over_target = sum(p > 0.10 for p in samples) / len(samples)

print(f"{clicks / users:.2%}")
print(f"{mean_p:.2%}")
print(f"[{lo:.2%}, {hi:.2%}]")
print(f"{prob_over_target:.1%}")`],
      ['p', [
        '参考结果：观察值 12.50%，后验均值 11.67%，近似 95% 可信区间 [6.60%, 17.94%]，超过 10% 的后验概率约 69.5%。模拟有误差，改变抽样次数后末位可能不同。区间中包含约 95% 的后验概率，这是以先验、模型和数据为条件的说法，而不是频率学派区间在重复抽样中的长期覆盖率。',
        'Reference output: 12.50% observed, 11.67% posterior mean, approximate 95% credible interval [6.60%, 17.94%], and about 69.5% posterior probability of exceeding 10%. The last digits can change with the number of draws. About 95% of posterior probability lies in the interval, given the prior, model, and data. This is not the long-run coverage of a frequentist interval under repeated sampling.',
        '出力の目安は、観測値 12.50%、事後平均 11.67%、近似 95% 信用区間 [6.60%, 17.94%]、10% を超える事後確率は約 69.5% です。抽出回数を変えると末尾の桁が変わることがあります。この区間には、事前分布・モデル・データを前提として事後確率の約 95% が入ります。頻度論でいう反復標本抽出時の長期的な被覆率とは別の意味です。'
      ]],
      ['h', ['4. 实际工作中什么时候用', '4. When to use it at work', '4. 実務で使う場面']],
      ['table', [
        ['业务问题', 'Business question', '業務上の問い'], ['贝叶斯做法', 'Bayesian approach', 'ベイズでの対応'], ['怎么解释', 'How to explain it', '説明の仕方']
      ], [
        [['功能刚上线，样本少', 'A newly launched feature has few observations', '機能を公開したばかりでサンプルが少ない'], ['结合合理先验与早期数据，报告后验区间', 'Combine a justified prior and early data; report a credible interval', '根拠のある事前分布と初期データを合わせ、信用区間を報告する'], ['不要把小样本的 12.5% 当成定值', 'Do not treat 12.5% from a small sample as fixed', '少数の観測から得た 12.5% を確定値として扱わない']],
        [['是否达标？', 'Are we above target?', '目標を上回っているか'], ['计算超过目标值的后验概率', 'Calculate the posterior probability of beating the target', '目標値を上回る事後確率を求める'], ['在这些假设下，超过目标有多大把握', 'State the chance of exceeding the target under the assumptions', 'この仮定のもとで目標を超える確率を伝える']],
        [['各地区样本量差异大', 'Sample sizes vary widely by region', '地域間でサンプル数に大きな差がある'], ['用分层模型，让数据少的地区借用总体信息', 'Use a hierarchical model so data-poor regions borrow information', '階層モデルで、データが少ない地域にも全体の情報を使う'], ['小地区不易被几次点击带偏；大地区更依赖本地数据', 'A few clicks have less sway in a small region; larger regions rely more on their own evidence', '小さな地域は数回のクリックに左右されにくく、大きな地域では独自のデータがより強く反映される']],
        [['预测投放或留存', 'Forecast campaign performance or retention', '配信の成果や継続率を予測する'], ['用后验预测纳入参数与未来结果的不确定性', 'Use posterior prediction for uncertainty in parameters and future outcomes', '事後予測でパラメータと将来の結果の不確実性を反映する'], ['报告范围，不只报一个点', 'Report a range, not just a point', '一点の予測値だけでなく範囲も示す']],
        [['权衡收益与风险', 'Balance upside and risk', '利益とリスクを比較する'], ['把后验与成本、收益和损失函数结合', 'Combine the posterior with costs, benefits, and a loss function', '事後分布に費用、便益、損失関数を組み合わせる'], ['概率高也要算失败代价', 'A high probability does not remove the cost of failure', '成功確率が高くても失敗の代償を見積もる']]
      ]],
      ['p', [
        '先定义分析单位和目标指标、说明先验来源，再写下数据如何产生的假设。计算后验，检查先验敏感性和模型能否解释数据，最后一起汇报概率、收益与风险。不要看过数据以后才挑一个支持结论的先验。',
        'Define the unit and target metric, document the prior’s source, and state how the data are assumed to arise. Compute the posterior, check prior sensitivity and whether the model can account for the data, then report the probability alongside benefits and risks. Do not pick a supportive prior after seeing the results.',
        '分析単位と目標指標を定め、事前分布の根拠を示し、データがどう生じたかの仮定を書きます。事後分布を計算し、事前分布への感度とモデルでデータを説明できるかを確認してから、確率と利益、リスクを一緒に伝えます。結果を見てから都合のよい事前分布を選んではいけません。'
      ]],
      ['h', ['5. 换先验做敏感性检查', '5. Check sensitivity to the prior', '5. 事前分布を変えて感度を確かめる']],
      ['p', ['保持同一组数据：80 人中 10 人点击。', 'Keep the data fixed: 10 clicks out of 80 users.', 'データは同じく 80 人中 10 人がクリックした場合です。']],
      ['table', [
        ['先验', 'Prior', '事前分布'], ['先验均值', 'Prior mean', '事前平均'], ['后验均值', 'Posterior mean', '事後平均'], ['提醒', 'What to notice', '注意点']
      ], [
        [['Beta(1, 1)', 'Beta(1, 1)', 'Beta(1, 1)'], ['50%（均匀）', '50% (uniform)', '50%（一様）'], ['11/82 ≈ 13.41%', '11/82 ≈ 13.41%', '11/82 ≈ 13.41%'], ['均匀不代表对所有问题都无信息', 'Uniform does not mean uninformative for every question', '一様だからといって、どんな問いでも無情報とは限らない']],
        [['Beta(4, 36)', 'Beta(4, 36)', 'Beta(4, 36)'], ['10%', '10%', '10%'], ['14/120 ≈ 11.67%', '14/120 ≈ 11.67%', '14/120 ≈ 11.67%'], ['符合本例的历史水平', 'Matches the historical level in this example', 'この例の過去の水準に合う']],
        [['Beta(40, 360)', 'Beta(40, 360)', 'Beta(40, 360)'], ['10%', '10%', '10%'], ['50/480 ≈ 10.42%', '50/480 ≈ 10.42%', '50/480 ≈ 10.42%'], ['均值相同，但先验更强，后验更接近 10%', 'Same mean, but the stronger prior pulls the posterior closer to 10%', '事前平均は同じだが、より強い事前分布が事後平均を 10% に引き寄せる']]
      ]],
      ['p', [
        '如果结论在几个合理先验下发生很大变化，就说数据还不够；不要把很强的先验包装成客观事实。',
        'If the conclusion changes substantially across reasonable priors, say the data are not yet sufficient. Do not present a strong prior as an objective fact.',
        '妥当な事前分布の選び方によって結論が大きく変わるなら、まだデータが足りないと伝えます。強い事前分布を客観的な事実として扱わないようにします。'
      ]],
      ['h', ['6. 接到 A/B 测试与预测', '6. Connect it to A/B testing and prediction', '6. A/B テストと予測につなげる']],
      ['p', [
        'A/B 测试是实验设计，贝叶斯是分析不确定性的方法。随机分组后，可以分别为 A、B 两组建立 Beta 后验，抽样两组点击率并相减，用差值大于零的比例估计 B 优于 A 的后验概率。解释这个概率时，仍要检查随机分配、事先定义的指标和一致的观察窗口。',
        'A/B testing is an experimental design. Bayesian inference is a way to analyze uncertainty. After random assignment, fit a beta posterior for each arm, draw both click rates, and subtract A from B. The share of positive differences estimates the posterior probability that B is better. Its interpretation still depends on random assignment, predefined metrics, and comparable observation windows.',
        'A/B テストは実験の設計で、ベイズ推論は不確実性を分析する手法です。ランダムに割り付けた後、A 群と B 群それぞれのベータ事後分布からクリック率を抽出し、B から A を引きます。差が正の割合で、B が A を上回る事後確率を推定できます。その解釈には、ランダム割り付け、事前に決めた指標、そろった観測期間の確認が必要です。'
      ]],
      ['p', [
        '若有同一用户反复曝光或社交传播导致的干扰，结果不再是独立的伯努利试验，简单模型的区间可能过窄。可按用户聚合、采用分层模型或选用能处理相关性的方法。还要区别平均点击率 p 有多不确定与下周实际会有多少人点击；后者还包含未来随机波动，预测区间不能用参数可信区间代替。',
        'Repeated impressions per user or social spillovers can break the independent Bernoulli assumption and make the simple model’s intervals too narrow. Consider user-level aggregation, hierarchical modeling, or a method that allows dependence. Also distinguish uncertainty about p from uncertainty about how many people will actually click next week. Future outcomes add random variation and generally need a wider predictive range on the corresponding outcome scale; a parameter interval cannot replace it.',
        '同じユーザーへの複数回表示や共有による干渉があると、独立なベルヌーイ試行の仮定が崩れ、単純なモデルでは区間が狭すぎることがあります。ユーザー単位で集約するか、階層モデルや相関を考慮する方法を検討します。また、平均クリック率 p がどれほど不確かかと、来週実際に何人クリックするかは別の問いです。後者には将来の偶然のばらつきもあるため、パラメータの信用区間では代用できません。'
      ]],
      ['h', ['7. 常见的五个坑', '7. Five common pitfalls', '7. よくある 5 つの落とし穴']],
      ['list', [
        ['把先验当随意猜测：用同类历史实验或领域经验，并交代来源、时效和可信度。', 'Treating the prior as a guess: use relevant past experiments or domain knowledge and explain their source, recency, and credibility.', '事前分布を当てずっぽうで決める：関連する過去の実験や専門知識を使い、出所、時期、信頼性を示す。'],
        ['用高后验概率直接决定上线：先比较收益、成本和风险。', 'Launching based on a high posterior probability alone: compare benefits, costs, and risks first.', '高い事後確率だけで公開を決める：先に便益、費用、リスクを比較する。'],
        ['把关联当因果：观察数据的后验不能自动证明推荐方式带来更多点击。', 'Confusing association and causation: a posterior from observational data cannot by itself establish that a recommendation method caused more clicks.', '関連を因果と取り違える：観察データの事後分布だけでは、推薦方式がクリックを増やしたとは言えない。'],
        ['重复使用数据：进入先验的历史数据，不可再当成新样本用于更新。', 'Double-counting evidence: do not treat historical data already in the prior as new observations for the update.', 'データを二重に使う：事前分布に使った過去データを、新しい観測として再度更新に使わない。'],
        ['忽略用户差异：统一的 p 可能掩盖群体之间的重要差别。', 'Ignoring heterogeneity: a single p can hide important differences between user groups.', 'ユーザーの違いを無視する：単一の p では、ユーザー群の重要な違いが見えなくなることがある。']
      ]],
      ['h', ['8. 练习与参考答案', '8. Exercises and answers', '8. 演習と解答']],
      ['list', [
        ['A. 先验为 Beta(2, 18)，20 人中 4 人点击。求观察点击率、后验分布和后验均值。', 'A. Start with Beta(2, 18) and observe 4 clicks among 20 users. Find the observed rate, posterior distribution, and posterior mean.', 'A. 事前分布が Beta(2, 18) で、20 人中 4 人がクリックしました。観測率、事後分布、事後平均を求めてください。'],
        ['B. 把代码里的 prior_success 和 prior_failure 改为 40 和 360。后验均值更接近 10% 还是 12.5%？为什么？', 'B. Change prior_success and prior_failure to 40 and 360. Is the posterior mean closer to 10% or 12.5%, and why?', 'B. コードの prior_success と prior_failure を 40 と 360 に変えてください。事後平均は 10% と 12.5% のどちらに近くなりますか。なぜでしょうか。'],
        ['C. 新方案有 90% 的后验概率略优于旧方案，但若变差就会损失很多收入。能直接上线吗？还需要哪两项信息？', 'C. The new version has a 90% posterior chance of being slightly better, but it will lose substantial revenue if it performs worse. Would you launch? What two pieces of information do you still need?', 'C. 新案が旧案をわずかに上回る事後確率は 90% ですが、悪化した場合は売上を大きく失います。そのまま公開しますか。ほかにどの 2 つの情報が必要でしょうか。']
      ]],
      ['list', [
        ['A 的答案：4/20 = 20%；后验是 Beta(6, 34)；均值为 6/40 = 15%。', 'Answer A: 4/20 = 20%; posterior Beta(6, 34); mean 6/40 = 15%.', 'A の解答：観測率は 4/20 = 20%、事後分布は Beta(6, 34)、事後平均は 6/40 = 15% です。'],
        ['B 的答案：50/480 ≈ 10.42%，更接近 10%。相对于小样本，强先验在更新中占的权重更大。', 'Answer B: 50/480 ≈ 10.42%, closer to 10%. The stronger prior has greater weight relative to the small sample.', 'B の解答：50/480 ≈ 10.42% で、10% に近くなります。標本が小さいので、更新では強い事前分布の重みが大きくなります。'],
        ['C 的答案：不能只凭概率上线。至少要看效果变好或变差的幅度分布，以及每种结果的业务收益和损失；还要检查实验质量。', 'Answer C: do not launch based on that probability alone. Examine the distribution of how much better or worse it might be, and the business gains or losses for those outcomes. Check the quality of the experiment as well.', 'C の解答：この確率だけでは公開を決められません。どの程度改善・悪化するかの分布と、結果ごとの利益・損失が必要です。実験の質も確認します。']
      ]],
      ['h', ['9. 面试中的一分钟复述', '9. A one-minute interview answer', '9. 面接での 1 分間の説明']],
      ['p', [
        '“贝叶斯分析把有依据的先前信息与新数据结合，得到参数的后验分布，而不只报点估计。样本少时，我会报告达标概率和可信区间，并检查先验敏感性。要说方案造成了增长，还需要可信的实验或因果设计。”',
        '“Bayesian analysis combines justified prior information with new data to obtain a posterior distribution, not just a point estimate. With a small sample, I report a target probability and a credible interval, and check how sensitive they are to the prior. Saying the change caused growth still requires a credible experiment or causal design.”',
        '「ベイズ分析では、根拠のある事前情報に新しいデータを合わせ、点推定だけでなく事後分布を得ます。少数の標本なら、目標を上回る確率と信用区間を示し、事前分布への感度も確認します。施策が成長をもたらしたと言うには、信頼できる実験や因果推論の設計が別途必要です。」'
      ]],
      ['link', 'study-data-basics', ['补上术语与 Python 基础', 'Review terminology and Python basics', '用語と Python の基礎を復習する']],
      ['link', 'study-ab-testing', ['学习如何设计公平的比较', 'Learn to design a fair comparison', '公平な比較の設計を学ぶ']],
      ['link', 'study-forecasting', ['预测下一段时间', 'Forecast what comes next', '次の期間を予測する']],
      ['link', 'study-intervals', ['区分三种区间', 'Compare the three types of interval', '3 種類の区間を比較する']],
      ['link', 'study-partial-pooling', ['了解分层模型如何共享信息', 'See how hierarchical models share information', '階層モデルで情報を共有する仕組みを学ぶ']],
      ['link', 'study-lab', ['在真实邮件随机实验中计算后验差与成本边界', 'Compute posterior differences and cost boundaries in a real randomized email experiment', '実際のメール配信のランダム化実験で事後分布の差と費用の判断基準を計算する']]
    ]
  },
  {
    id: 'study-ab-testing',
    kind: 'lesson',
    title: ['A/B 测试：怎样用证据判断新方案是否有效', 'A/B testing: how to tell whether a change works', 'A/B テスト：新しい施策の効果を根拠に基づいて判断する'],
    summary: [
      '从随机分流和七天点击率开始，手算两组差异、p 值、置信区间和样本量，再结合护栏判断是否上线。',
      'Start with random assignment and a seven-day click metric. Calculate the difference, p-value, confidence interval, and sample size, then use guardrails to inform the rollout decision.',
      'ランダム割り付けと 7 日間のクリック率から始め、差、p 値、信頼区間、必要サンプル数を計算し、ガードレール指標も踏まえて公開を判断します。'
    ],
    blocks: [
      ['p', [
        '本课使用虚构的内容平台，数字仅供教学，不是个人经历或真实公司业绩。快学约 50 分钟：读第 1–5 节，算一次差值、运行代码并解释 p 值。再用约 70 分钟读第 6–9 节，写实验检查清单并完成练习。学完不只会做显著性检验，还应能解释分流、指标、时长、样本量、护栏和能否推广。',
        'This lesson uses a fictional content platform. None of the figures are personal experience or real company results. Spend about 50 minutes on sections 1–5: calculate the difference, run the code, and explain the p-value. Allow another 70 minutes for sections 6–9, an experiment checklist, and the exercises. You should be able to explain assignment, metrics, duration, sample size, guardrails, and whether the result supports a rollout, not just run a significance test.',
        '架空のコンテンツサービスを題材にします。数値は教材用で、個人の経験や実在企業の実績ではありません。約 50 分で第 1〜5 節を読み、差を手計算し、コードを実行して p 値の意味を説明してみます。さらに約 70 分で第 6〜9 節を読み、実験のチェックリストを作り、演習に取り組みます。検定を実行するだけでなく、割り付け、指標、実験期間、サンプル数、ガードレール、展開の可否を説明できることが目標です。'
      ]],
      ['h', ['1. 上线后点击率提高，能说明什么？', '1. What does a rise after launch tell us?', '1. 公開後にクリック率が上がったら、何が言えるか']],
      ['p', [
        '换了推荐卡片样式，点击率随后上升，并不能说明是新样式的功劳。节假日、广告投放或新用户涌入也可能改变点击率。A/B 测试把同一时期的合格用户随机分到 A（旧样式）和 B（新样式），以相同口径收集结果。若分流和追踪可靠，组间干扰得到妥善处理，主要差异就是样式，那么差值可用来估计改变样式的因果效应。依据是设计和执行，不是显著性检验本身。',
        'Click rates rose after the recommendation card changed. That does not establish that the new layout helped: holidays, advertising, or an influx of new users might also shift click rates. An A/B test randomly assigns eligible users during the same period to A (old layout) or B (new layout) and collects outcomes using the same definitions. If assignment and tracking are sound, interference is handled, and the layout is the main difference between groups, the difference in outcomes estimates its causal effect. That claim comes from the design and execution, not the significance test itself.',
        'おすすめカードのデザイン変更後にクリック率が上がっても、新デザインの効果とは限りません。祝日、広告、新規ユーザーの流入も影響し得ます。A/B テストでは、同時期に条件を満たしたユーザーを A（旧デザイン）と B（新デザイン）にランダムに割り付け、同じ定義で結果を集めます。割り付けと計測が適切で、群間の干渉に対処し、主な違いがデザインだけなら、結果の差から因果効果を推定できます。因果を支えるのは設計と実施の質で、検定自体ではありません。'
      ]],
      ['list', [
        ['指标：例如首次看到推荐后 7 天内是否至少点击一次。每位入组用户记录 0 或 1。正式方案还要明确计时起点，下面采用首次分配时点。', 'Metric: for example, did the user click at least once in the seven days after first seeing a recommendation? Record 0 or 1 per user. Fix the start time in the actual protocol; the design below starts at first assignment.', '指標の例：最初におすすめを見てから 7 日以内に 1 回以上クリックしたか。ユーザーごとに 0 か 1 を記録します。実際の計画では起点を明示し、以下では初回割り付けを起点にします。'],
        ['效应：B 的指标率减 A 的指标率，12% − 10% = 2 个百分点；相对提升是 (12% − 10%)/10% = 20%。百分点差与相对百分比不能混写。', 'Effect: subtract A’s rate from B’s rate, 12% − 10% = 2 percentage points. The relative lift is (12% − 10%)/10% = 20%. Percentage points and relative percent change are not interchangeable.', '効果：B の割合から A の割合を引くと、12% − 10% = 2 パーセントポイントです。相対改善率は (12% − 10%)/10% = 20% です。パーセントポイント差と相対的な変化率は区別します。']
      ]],
      ['h', ['2. 在实验前写好设计', '2. Write the design before the experiment', '2. 実験前に設計を文書化する']],
      ['table', [
        ['项目', 'Item', '項目'], ['事先约定', 'Decide in advance', '事前に決めること']
      ], [
        [['问题', 'Question', '問い'], ['新样式能否增加点击，又不伤害体验？', 'Does the new layout increase clicks without harming the user experience?', '新デザインは体験を損なわずにクリックを増やせるか']],
        [['目标人群', 'Target population', '対象集団'], ['符合推荐展示条件的新入组用户', 'Newly enrolled users eligible to see recommendations', 'おすすめの表示条件を満たす新規の参加ユーザー']],
        [['随机化单位', 'Randomization unit', 'ランダム化の単位'], ['用户；固定分桶，同一人始终在同一组', 'User; keep each user in their original bucket', 'ユーザー。最初に割り付けた群に固定する']],
        [['分配', 'Allocation', '割り付け'], ['A 旧样式、B 新样式，各 50%', 'A: old layout; B: new layout; 50% each', 'A は旧デザイン、B は新デザイン。各 50%']],
        [['主指标', 'Primary metric', '主要指標'], ['首次被分配后 7 天内至少点击一次的用户比例', 'Share of users who click at least once within seven days of first assignment', '初回割り付け後 7 日以内に 1 回以上クリックしたユーザーの割合']],
        [['分母', 'Denominator', '分母'], ['所有符合预定资格且已随机分配的用户，不只选点击者或成功加载者', 'All eligible randomized users, not just clickers or users whose cards loaded', '事前の条件を満たしてランダムに割り付けられた全員。クリックした人や表示に成功した人だけではない']],
        [['护栏', 'Guardrails', 'ガードレール指標'], ['投诉率、加载失败率和后续留存；事先设可接受阈值', 'Complaints, page load failures, and later retention; set acceptable thresholds in advance', '苦情率、ページ読み込み失敗率、その後の継続率。許容しきい値は事前に設定する']],
        [['分析原则', 'Analysis principle', '解析の原則'], ['按最初分配比较，即意向性分析（ITT）；单独报告实现故障', 'Compare by original assignment (intention-to-treat, ITT); report implementation failures separately', '最初の割り付けどおりに比較する（ITT）。実装や配信の不具合は別に報告する']],
        [['观察窗口', 'Observation window', '観測期間'], ['招满预定样本后，最后入组者也要完整观察 7 天', 'Reach planned enrollment and give even the last user the full seven days', '予定人数を集め、最後に参加した人も 7 日間すべて観測する']],
        [['检验规则', 'Test rule', '検定のルール'], ['双侧检验，α = 0.05；不因中途结果好就提前结束', 'Two-sided test, α = 0.05; no early stop based on a favorable interim result', '両側検定、α = 0.05。途中の結果が良いことを理由に早期終了しない']]
      ]],
      ['p', [
        '若用户会在同一社群分享推荐，可能发生组间干扰。可考虑按社群或地区随机，但有效样本量和分析要按分配单位调整。每次曝光的点击率可用于描述，不过同一用户的多次曝光相关，不能把曝光数当成独立用户数套用本课的二项检验。',
        'Users sharing cards within a community can cause interference between groups. Consider randomizing by community or region, adjusting effective sample size and the analysis to reflect the assignment unit. Clicks per impression can be descriptive, but multiple impressions for one user are correlated. Do not plug impression counts into this lesson’s binomial test as though they were independent users.',
        '同じコミュニティでおすすめが共有されると群間干渉が起こり得ます。コミュニティや地域ごとの割り付けを検討し、有効サンプル数と解析方法を割り付け単位に合わせます。表示 1 回当たりのクリック率は記述に使えますが、同じ人への複数回の表示は相関するため、表示回数を独立したユーザー数とみなしてこの二項モデルに基づく検定を使ってはいけません。'
      ]],
      ['h', ['3. 实务流程与数据质检', '3. Workflow and data quality checks', '3. 実務の流れとデータ品質の確認']],
      ['list', [
        ['提出假设，定义人群、单位、主指标及护栏，估算样本量，再随机分流。', 'State a hypothesis, define population, unit, primary metric, and guardrails, estimate sample size, then randomize.', '仮説を立て、対象集団、単位、主要指標、ガードレールを決め、サンプル数を見積もってからランダムに割り付ける。'],
        ['验证埋点、分流和完整的观察窗口，按预先约定的规则分析。', 'Verify tracking, assignment, and complete follow-up, then analyze using the planned rules.', '計測、割り付け、観測期間の完了を確認し、事前のルールで解析する。'],
        ['解释效果量、不确定性与业务代价，决定上线、继续测试还是回滚。', 'Explain the effect size, uncertainty, and business costs, then decide whether to launch, keep testing, or roll back.', '効果量、不確実性、事業上のコストを説明し、公開、テスト継続、切り戻しのいずれかを決める。']
      ]],
      ['p', [
        '开跑前可做 A/A 测试（两组用同一旧版）或查旧版指标链路。开跑后验证分配是否出现样本比例失配（SRM），即实际分组数与计划比例的偏离是否超出随机波动；检查分母有没有漏人，运行时段、设备分布和资格筛选是否可比。若 SRM 显著，先排查分流和数据质量，不要先解读效果。',
        'Before launch, run an A/A test (both arms get the same old version) or check the old tracking pipeline. After launch, check for sample ratio mismatch (SRM): do assignment counts deviate from the planned split more than chance would explain? Check for missing users in the denominator and compare run times, device mix, and eligibility screening. Investigate assignment and data quality first if SRM is significant.',
        '開始前に A/A テスト（両群に同じ旧版を出す）を行うか、旧版の計測経路を確認します。開始後は、実際の割り付け数が予定比率から偶然の範囲を超えてずれていないか、SRM（サンプル比率の不一致）を調べます。分母に漏れがないか、稼働時間帯、端末構成、対象条件がそろっているかも確認します。有意な SRM があれば、まず割り付けとデータ品質を調べ、効果の解釈は後にします。'
      ]],
      ['p', [
        '不要只分析使用过新功能的人：“有没有用”可能已被方案影响。事后只挑受益子群会增加假阳性；区分事先约定的子群分析和事后探索。',
        'Do not analyze only people who used the feature. The version itself can affect usage. Picking successful segments after the fact raises the risk of false positives. Distinguish planned subgroup analyses from exploratory findings.',
        '新機能を使った人だけを分析してはいけません。利用の有無そのものが施策に影響されるからです。事後に効果が出たグループだけを選ぶと偽陽性が増えます。事前に決めた部分集団の解析と事後の探索を区別します。'
      ]],
      ['h', ['4. 手算一次实验结果', '4. Work through an experiment result', '4. 実験結果を手計算する']],
      ['p', ['假设按约定取得了完整、同口径的数据。', 'Assume we obtained complete data using the same definitions in both arms.', '計画どおり、両群で同じ定義の欠けのないデータが得られたとします。']],
      ['table', [
        ['组别', 'Arm', '群'], ['入组用户', 'Assigned users', '割り付け人数'], ['至少点击一次', 'Users with at least one click', '1 回以上クリックした人数'], ['点击率', 'Click rate', 'クリック率']
      ], [
        [['A 旧样式', 'A: old layout', 'A：旧デザイン'], ['5,000', '5,000', '5,000'], ['500', '500', '500'], ['10%', '10%', '10%']],
        [['B 新样式', 'B: new layout', 'B：新デザイン'], ['5,000', '5,000', '5,000'], ['600', '600', '600'], ['12%', '12%', '12%']]
      ]],
      ['p', [
        '绝对差是 0.12 − 0.10 = 0.02，也就是 2 个百分点；相对提升是 0.02/0.10 = 20%。零假设 H₀ 设总体比例 p_A = p_B。若 H₀ 成立，双侧 p 值是得到与观察值同样或更极端的检验统计量的概率，两个方向都算。样本足够大且用户独立时，可以用两比例 z 检验。',
        'The absolute difference is 0.12 − 0.10 = 0.02, or 2 percentage points. The relative lift is 0.02/0.10 = 20%. The null hypothesis H₀ sets the population rates equal: p_A = p_B. If H₀ holds, the two-sided p-value is the probability of a test statistic at least as extreme as observed in either direction. With large samples and independent users, use a two-proportion z-test.',
        '絶対差は 0.12 − 0.10 = 0.02、つまり 2 パーセントポイントです。相対改善率は 0.02/0.10 = 20% です。帰無仮説 H₀ では、母集団の割合は p_A = p_B とします。両側 p 値は、H₀ が成り立つときに、観測値と同じかそれ以上に極端な検定統計量を正負どちらかの方向で得る確率です。標本が十分大きく、ユーザーが独立なら、2 群の比率の z 検定を使えます。'
      ]],
      ['formula', 'p_pool = (500 + 600) / (5,000 + 5,000) = 0.11'],
      ['formula', 'SE₀ = √[0.11 × 0.89 × (1/5,000 + 1/5,000)]'],
      ['formula', 'z = 0.02 / SE₀ ≈ 3.196;  2Φ(−|z|) ≈ 0.0014'],
      ['p', [
        '零假设下两组共用同一个比例，因此检验使用合并比例；Φ 是标准正态分布的累积分布函数。0.0014 低于预设的 0.05，是反对零差异的证据。为估计差值的范围，改用两组各自观察比例计算未合并标准误。',
        'The null assumes a common rate, so the test pools the groups. Φ is the cumulative standard normal distribution. The p-value of 0.0014 is below the prespecified 0.05 threshold, evidence against zero difference. To estimate a range for the effect, instead use the unpooled standard error based on each arm’s observed rate.',
        '帰無仮説では 2 群で同じ割合を仮定するため、検定には合算した比率を使います。Φ は標準正規分布の累積分布関数です。p 値 0.0014 は事前に決めた 0.05 を下回り、差がゼロという仮説に反する証拠になります。差の範囲を推定するときは、群ごとの観測比率を使った、合算しない標準誤差を用います。'
      ]],
      ['formula', 'SE_effect = √[(0.10 × 0.90)/5,000 + (0.12 × 0.88)/5,000]'],
      ['formula', '0.02 ± 1.96 × SE_effect ≈ [0.0077, 0.0323]'],
      ['p', [
        '在这次实验的人群、时段和设计条件下，估计新样式提高约 2 个百分点，近似 95% 置信区间为 [0.77, 3.23] 个百分点（Wald 大样本近似）。p 值不是“新样式无效的概率为 0.14%”，也不是“方案正确的概率为 99.86%”。95% 说的是按同一种方法反复构造区间，长期约 95% 会覆盖固定真值；不是已经算出的这个区间有 95% 概率包含真值。比例或样本很小、或结果有相关性时，要用其他合适的方法。',
        'For this population, time period, and design, the new layout is estimated to raise click rates by about 2 percentage points, with an approximate 95% confidence interval of [0.77, 3.23] percentage points (large-sample Wald approximation). The p-value is not a 0.14% chance that the new layout has no effect or a 99.86% chance that it is the right choice. In repeated samples, about 95% of intervals made by this procedure would cover the fixed true effect. This does not assign a 95% chance to the effect lying in this particular computed interval. Use an appropriate alternative with very small rates or samples, or dependent outcomes.',
        'この対象集団、期間、設計を前提とすると、新デザインによる増加は約 2 パーセントポイントと推定され、近似 95% 信頼区間は [0.77, 3.23] パーセントポイントです（大標本の Wald 近似）。p 値は「新デザインに効果がない確率が 0.14%」でも「新案が正しい確率が 99.86%」でもありません。同じ手順で標本抽出と区間推定を繰り返すと、長期的に約 95% の区間が固定された真値を含むという意味です。計算済みのこの区間に真値が入る確率が 95% という意味ではありません。割合や標本数が小さい場合や結果に相関がある場合は、別の適切な手法を使います。'
      ]],
      ['h', ['5. 用 Python 复算', '5. Reproduce the result in Python', '5. Python で再計算する']],
      ['p', [
        '只用 Python 3 标准库。五行输出依次为 A 和 B 的点击率、绝对提升（百分点）、相对提升、z 和双侧 p 值、置信区间（百分点）。',
        'Use only the Python 3 standard library. The five output lines give A and B click rates, absolute lift in percentage points, relative lift, z and the two-sided p-value, and the interval in percentage points.',
        'Python 3 の標準ライブラリだけで実行できます。出力は順に、A と B のクリック率、絶対差（パーセントポイント）、相対改善率、z と両側 p 値、信頼区間（パーセントポイント）です。'
      ]],
      ['code', `import math
from statistics import NormalDist

n_a, clicks_a = 5_000, 500
n_b, clicks_b = 5_000, 600
p_a, p_b = clicks_a / n_a, clicks_b / n_b
diff = p_b - p_a

p_pooled = (clicks_a + clicks_b) / (n_a + n_b)
se_null = math.sqrt(p_pooled * (1 - p_pooled) * (1 / n_a + 1 / n_b))
z = diff / se_null
p_value = 2 * NormalDist().cdf(-abs(z))

se_effect = math.sqrt(p_a * (1 - p_a) / n_a + p_b * (1 - p_b) / n_b)
ci_low, ci_high = diff - 1.96 * se_effect, diff + 1.96 * se_effect

print(f"A: {p_a:.1%}; B: {p_b:.1%}")
print(f"{diff * 100:.2f}")
print(f"{diff / p_a:.1%}")
print(f"z={z:.3f}; p={p_value:.4f}")
print(f"[{ci_low * 100:.2f}, {ci_high * 100:.2f}]")`],
      ['p', [
        '应得到 z = 3.196、p = 0.0014，区间约为 [0.77, 3.23] 个百分点。代码只计算理想实验下的简单二项主指标，不能替代对分流、埋点、护栏、缺失和相关性的检查。',
        'Expect z = 3.196, p = 0.0014, and an interval of about [0.77, 3.23] percentage points. This code covers one simple binomial metric under ideal conditions. It does not check assignment, tracking, guardrails, missingness, or dependence.',
        '結果の目安は z = 3.196、p = 0.0014、区間は約 [0.77, 3.23] パーセントポイントです。コードは理想的な実験における単純な二項指標を 1 つ計算するだけです。割り付け、計測、ガードレール、欠測、相関の確認は別に行います。'
      ]],
      ['h', ['6. 提前规划样本量和时长', '6. Plan sample size and duration in advance', '6. サンプル数と実験期間を事前に計画する']],
      ['list', [
        ['基线：预计旧样式点击率为 10%。', 'Baseline: expect a 10% click rate for the old layout.', '基準：旧デザインのクリック率を 10% と見込む。'],
        ['最小值得检测的效果（MDE）：绝对提升 2 个百分点，也就是达到 12%；并不保证能检出更小的效果。', 'Minimum detectable effect (MDE): plan to detect a lift of 2 percentage points, to 12%. This does not guarantee detection of smaller effects.', '最小検出効果（MDE）：12% への改善、つまり 2 パーセントポイントの差を検出対象とする。より小さな効果の検出を保証するものではない。'],
        ['显著性水平：双侧 5%，在零效应时控制长期误报率。', 'Significance level: two-sided 5%, controlling the long-run false-positive rate when there is no effect.', '有意水準：両側 5%。効果がないときの長期的な誤検出率を制御する。'],
        ['统计功效：约 80%；若真实效应恰好是设定的 MDE，按计划执行时约有 80% 的概率检出。', 'Power: about 80%. If the true effect equals the planned MDE, the design has about an 80% chance of detecting it.', '検出力：約 80%。真の効果が設定した MDE に等しければ、計画どおり実施したときに約 80% の確率で検出できる。']
      ]],
      ['p', [
        '用两独立比例、等量分组的大样本近似，把零假设用的临界值和达到功效所需的分位数代入并向上取整。',
        'Use a large-sample approximation for two independent proportions with equal group sizes. Substitute the critical value for the null test and the quantile for the desired power, and round up.',
        '等人数の独立した 2 群の比率に対する大標本近似を使います。帰無仮説の検定に使う臨界値と目標の検出力に対応する分位点を代入し、切り上げます。'
      ]],
      ['code', `import math
from statistics import NormalDist

p_a, p_b = 0.10, 0.12
p_bar = (p_a + p_b) / 2
z_alpha = NormalDist().inv_cdf(1 - 0.05 / 2)
z_power = NormalDist().inv_cdf(0.80)

n_each = (
    z_alpha * math.sqrt(2 * p_bar * (1 - p_bar))
    + z_power * math.sqrt(p_a * (1 - p_a) + p_b * (1 - p_b))
) ** 2 / (p_b - p_a) ** 2
print(math.ceil(n_each))`],
      ['p', [
        '输出 3,841，是理想条件下每组所需人数的近似规划值，不是最短实验时长，也不是可以边看结果边停的许可。若有组内相关、缺失或多重比较，要相应调整计划。还要覆盖工作日与周末等自然周期，让最后入组者走完 7 天窗口；预先指定主指标，若检验多个主要结论就处理多重比较。',
        'The output is 3,841 users per arm, an approximate planning value under ideal conditions. It is not a minimum duration or permission to stop when the results look good. Adjust for within-group dependence, missing data, or multiple comparisons. Cover natural cycles such as weekdays and weekends, and give the last user the full seven days. Predefine a primary metric and account for multiplicity if testing several primary claims.',
        '出力は各群 3,841 人です。理想条件での計画上の概算であり、最短の実験期間でも、途中で結果を見て打ち切ってよいという意味でもありません。群内の相関、欠測、多重比較があれば調整します。平日と週末など自然な周期をカバーし、最後の参加者も 7 日間観測します。主要指標は事前に指定し、主要な結論を複数検定するなら多重性に対処します。'
      ]],
      ['h', ['7. 显著之后，还要汇报什么？', '7. What to report beyond significance', '7. 有意かどうか以外に何を報告するか']],
      ['p', [
        '显著但成本极高的提升未必值得上线。不显著也不等于没有效果，可能是样本不足或指标噪声大。和决策者一起看以下四项。',
        'A significant gain might not justify a costly launch. A nonsignificant result does not establish no effect: the sample may be too small or the metric too noisy. Review four things with decision-makers.',
        '有意な改善でも、費用が大きければ公開に値しないことがあります。逆に有意でないからといって効果がないとは言えません。標本不足や指標のノイズが原因かもしれません。意思決定者と次の 4 項目を確認します。'
      ]],
      ['list', [
        ['效应大小与不确定性：给出百分点差和区间，而不是只给 p 值。', 'Effect size and uncertainty: report the difference in percentage points and its interval, not just a p-value.', '効果量と不確実性：p 値だけでなく、パーセントポイント差と区間を報告する。'],
        ['业务价值：新增点击对长期留存、收入或体验有多大帮助？成本多少？', 'Business value: will extra clicks improve long-term retention, revenue, or experience, and at what cost?', '事業価値：クリック増は長期の継続率、売上、体験に役立つか。費用はいくらか。'],
        ['护栏与人群差异：是否触及负面指标阈值？事先关注的重要用户群有风险吗？', 'Guardrails and heterogeneity: did any adverse metric cross a threshold? Are any preidentified user groups at risk?', 'ガードレールと集団間の差：悪化指標はしきい値に達したか。事前に注目していた重要なユーザー層にリスクはないか。'],
        ['外推范围：实验覆盖哪些人群、地区和时段？结果可否用于新环境？', 'Generalizability: which users, regions, and time periods did the experiment cover? Does it apply in the new setting?', '一般化できる範囲：対象となったユーザー層、地域、時期はどこまでか。新しい環境でも通用するか。']
      ]],
      ['p', [
        '随机试验也可用贝叶斯分析：分别估计两组后验，求 B 优于 A 的概率和预期损失。但不能临时切换方法或混用停测规则。若计划连续监测并据概率停测，设计时就要选定模型、阈值与监测及决策原则；不能拿本课的固定样本 p 值边看边停。',
        'You can also analyze a randomized trial with Bayesian inference: estimate the two posteriors, the probability that B beats A, and expected loss. Do not switch methods on the fly or mix unplanned stopping rules. If you want continuous monitoring and probability-based stopping, specify the model, thresholds, and monitoring and decision rules at the design stage. Do not repeatedly check this lesson’s fixed-sample p-value and stop when it passes a threshold.',
        'ランダム化実験はベイズでも分析できます。両群の事後分布から B が A を上回る確率と期待損失を求めます。ただし、途中で手法を切り替えたり、事前に定めていない停止ルールを混ぜたりしません。連続監視して確率に基づき停止するなら、設計段階でモデル、しきい値、監視と意思決定のルールを決めます。この講座の固定サンプル用の p 値を見続けて、しきい値を下回った時点で止めることはできません。'
      ]],
      ['h', ['8. 自测练习与参考答案', '8. Exercises and answers', '8. 演習と解答']],
      ['list', [
        ['A. A 组 1,000 人中 100 人点击，B 组 1,000 人中 110 人点击。绝对、相对各提升多少？能否仅凭“多 10 人”说有效？', 'A. In A, 100 of 1,000 users clicked; in B, 110 of 1,000 clicked. What are the absolute and relative lifts? Does “10 more users clicked” show it worked?', 'A. A 群は 1,000 人中 100 人、B 群は 1,000 人中 110 人がクリックしました。絶対差と相対改善率はどれくらいですか。「10 人多い」だけで効果があると言えますか。'],
        ['B. 点击率上升，但加载失败率从 1% 升到 4%。怎样给出上线建议？', 'B. Click rates rose but load failures increased from 1% to 4%. How would you advise on launch?', 'B. クリック率は上がりましたが、読み込み失敗率が 1% から 4% に上がりました。公開についてどう助言しますか。'],
        ['C. 实验第 2 天看到 p 值低于 0.05 就停。为什么不能按原定第 14 天固定样本检验的错误率来解释？', 'C. You stop on day 2 when the p-value drops below 0.05. Why can you not interpret this using the error rate of the planned fixed-sample test on day 14?', 'C. 2 日目に p 値が 0.05 未満だったので実験を止めました。なぜ、当初予定した 14 日目の固定サンプル検定の誤り率では解釈できないのでしょうか。']
      ]],
      ['list', [
        ['A 的答案：10% 对 11%，绝对差 1 个百分点，相对提升 10%。还要查随机化、观察窗口、区间、功效与业务价值。', 'Answer A: 10% versus 11%, a 1 percentage point difference and a 10% relative lift. Check randomization, follow-up, interval estimates, power, and business value before drawing conclusions.', 'A の解答：10% 対 11% なので、絶対差は 1 パーセントポイント、相対改善率は 10% です。判断にはランダム化、観測期間、区間、検出力、事業価値も確認します。'],
        ['B 的答案：按预定护栏阈值判断，查数据可靠性和故障严重程度。不能只看主指标上线；可能要先修复再测。', 'Answer B: use the prespecified guardrail threshold; check data quality and the severity of failures. Do not launch on the primary metric alone. You may need to fix and retest.', 'B の解答：事前のガードレールのしきい値で判断し、データの信頼性と障害の深刻さを確認します。主要指標だけで公開せず、必要なら修正して再テストします。'],
        ['C 的答案：反复查看并挑显著的时点停，会使误报率高于固定样本规则。按原计划运行，或事先设计序贯检验。', 'Answer C: repeated looks and stopping at a significant result can inflate the false-positive rate above that of the fixed-sample rule. Follow the original plan or use a sequential test designed in advance.', 'C の解答：何度も結果を確認し、有意になった時点で止めると、固定サンプルの判定より誤検出率が上がり得ます。計画どおり実施するか、事前に設計した逐次検定を使います。']
      ]],
      ['h', ['9. 面试中的一分钟复述', '9. A one-minute interview answer', '9. 面接での 1 分間の説明']],
      ['p', [
        '“我先确定实验单位、目标人群、唯一主指标、护栏、最小值得检测的效果和样本量。把用户固定随机分组后，先检查分流比例和数据完整性，再按预设窗口做意向性分析，汇报效果量与区间，而不是只看显著性。最后综合护栏、收益和成本决定是否推广。”',
        '“I define the experiment unit, target population, one primary metric, guardrails, minimum detectable effect, and sample size. After assigning users to fixed random groups, I check the allocation ratio and data completeness. I analyze by original assignment over the planned window and report the effect size and interval, not just significance. Then I weigh guardrails, benefits, and costs before recommending a rollout.”',
        '「実験単位、対象集団、主要指標 1 つ、ガードレール、最小検出効果、必要サンプル数を決めます。ユーザーをランダムに割り付けて群を固定し、割り付け比率とデータの完全性を確認します。予定の観測期間で最初の割り付けどおりに解析し、有意性だけでなく効果量と区間を報告します。最後に、ガードレールと費用対効果を踏まえて展開を判断します。」'
      ]],
      ['link', 'study-data-basics', ['复习分母与分析单位', 'Review denominators and units', '分母と分析単位を復習する']],
      ['link', 'study-bayes', ['用后验分析随机实验', 'Analyze randomized experiments with posteriors', '事後分布でランダム化実験を分析する']],
      ['link', 'study-lab', ['用真实邮件随机实验练习分流质检、意向性分析和收入决策', 'Practice allocation checks, ITT, and revenue decisions in a real randomized email experiment', '実際のメール配信実験で割り付けの確認、ITT、売上に関する判断を練習する']],
      ['link', 'study-forecasting', ['预测下周会发生多少；前后变化不能替代随机实验', 'Forecast next week; a before-and-after comparison cannot replace randomization', '来週の需要を予測する。前後の比較ではランダム化実験を代用できない']]
    ]
  }
];
