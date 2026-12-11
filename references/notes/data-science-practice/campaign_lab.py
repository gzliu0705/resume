"""真实随机营销实验：基础质检、频率学派检验与贝叶斯后验。仅使用 Python 标准库。"""

from __future__ import annotations

import argparse
import csv
import math
import random
import statistics
from collections import Counter, defaultdict
from pathlib import Path
from statistics import NormalDist

DEFAULT_PATH = Path(__file__).resolve().parent / "data" / "email.csv"
ARMS = ("No E-Mail", "Mens E-Mail", "Womens E-Mail")
EXPECTED_FIELDS = {
    "recency", "history_segment", "history", "mens", "womens", "zip_code",
    "newbie", "channel", "segment", "visit", "conversion", "spend",
}


def load(path: Path) -> list[dict[str, object]]:
    """强制检查必要字段，不靠猜测脏数据的意义。"""
    with path.open(newline="", encoding="utf-8-sig") as file:
        reader = csv.DictReader(file)
        if not EXPECTED_FIELDS.issubset(reader.fieldnames or []):
            raise ValueError(f"缺少字段：{EXPECTED_FIELDS - set(reader.fieldnames or [])}")
        rows = []
        for line_number, raw in enumerate(reader, start=2):
            try:
                row = {
                    "segment": raw["segment"],
                    "visit": int(raw["visit"]),
                    "conversion": int(raw["conversion"]),
                    "spend": float(raw["spend"]),
                    "history": float(raw["history"]),
                    "newbie": int(raw["newbie"]),
                    "channel": raw["channel"],
                }
            except (ValueError, TypeError) as exc:
                raise ValueError(f"第 {line_number} 行数值格式错误") from exc
            if row["segment"] not in ARMS or row["channel"] not in ("Web", "Phone", "Multichannel"):
                raise ValueError(f"第 {line_number} 行类别取值异常")
            if row["visit"] not in (0, 1) or row["conversion"] not in (0, 1) or row["newbie"] not in (0, 1):
                raise ValueError(f"第 {line_number} 行二元指标不在 0/1 范围")
            if not math.isfinite(row["spend"]) or not math.isfinite(row["history"]) or row["spend"] < 0:
                raise ValueError(f"第 {line_number} 行金额不合法")
            rows.append(row)
    if not rows or any(not any(r["segment"] == arm for r in rows) for arm in ARMS):
        raise ValueError("没有数据，或缺少某组")
    return rows


def two_proportion_test(x0: int, n0: int, x1: int, n1: int) -> tuple[float, float, float, float]:
    """双侧 pooled z 检验；差异区间是大样本未合并 Wald 近似。"""
    p0, p1 = x0 / n0, x1 / n1
    diff = p1 - p0
    pooled = (x0 + x1) / (n0 + n1)
    null_se = math.sqrt(pooled * (1 - pooled) * (1 / n0 + 1 / n1))
    if not null_se:
        raise ValueError("两组全部为同一个 0/1 取值；本例的大样本 z 检验不适用")
    z = diff / null_se
    p_value = 2 * NormalDist().cdf(-abs(z))
    effect_se = math.sqrt(p0 * (1 - p0) / n0 + p1 * (1 - p1) / n1)
    return diff, p_value, diff - 1.96 * effect_se, diff + 1.96 * effect_se


def bayesian_lift(x0: int, n0: int, x1: int, n1: int, draws: int, seed: int) -> tuple[float, float, float, float]:
    """独立 Beta(1,1) 先验；报告后验效果范围，而不是宣称证明因果。"""
    rng = random.Random(seed)
    differences = [
        rng.betavariate(1 + x1, 1 + n1 - x1) - rng.betavariate(1 + x0, 1 + n0 - x0)
        for _ in range(draws)
    ]
    differences.sort()
    return (
        sum(d > 0 for d in differences) / draws,
        statistics.mean(differences),
        differences[int(0.025 * draws)],
        differences[int(0.975 * draws) - 1],
    )


def summarize(rows: list[dict[str, object]], draws: int = 20_000, seed: int = 2025) -> str:
    groups: dict[str, list[dict[str, object]]] = defaultdict(list)
    for row in rows:
        groups[row["segment"]].append(row)
    if any(not groups[arm] for arm in ARMS):
        raise ValueError("分析所需的某个组为空")
    total = len(rows)
    print(f"入组总人数={total}；三组在原项目中预期约各占 1/3。")
    for arm in ARMS:
        group = groups[arm]
        count = len(group)
        conversions = sum(r["conversion"] for r in group)
        visits = sum(r["visit"] for r in group)
        mean_spend = sum(r["spend"] for r in group) / count
        print(f"{arm}: n={count} ({count/total:.1%}); 访问={visits/count:.3%}; 购买={conversions/count:.3%}; 全员人均收入=${mean_spend:.3f}")
    # 三个组各约三分之一；这个诊断不是单独的“实验合格证”。
    counts = [len(groups[arm]) for arm in ARMS]
    expected = total / 3
    chi2 = sum((observed - expected) ** 2 / expected for observed in counts)
    srm_p = math.exp(-chi2 / 2)  # 卡方分布自由度=2的上尾概率
    print(f"SRM 分流比例诊断: chi-square={chi2:.3f}; 自由度=2; p={srm_p:.3f}（异常需查埋点/分流）")
    print("实验前属性：控制组 vs 男装组 历史消费均值/新客比例：")
    for arm in (ARMS[0], ARMS[1]):
        group = groups[arm]
        print(f"  {arm}: 历史消费=${statistics.mean(r['history'] for r in group):.2f}; 新客={statistics.mean(r['newbie'] for r in group):.1%}; 渠道={dict(Counter(r['channel'] for r in group))}")
    base = groups[ARMS[0]]
    n0 = len(base)
    x0 = sum(r["conversion"] for r in base)
    for index, arm in enumerate(ARMS[1:], start=1):
        group = groups[arm]
        n1 = len(group)
        x1 = sum(r["conversion"] for r in group)
        effect, p_value, lo, hi = two_proportion_test(x0, n0, x1, n1)
        probability, mean, b_lo, b_hi = bayesian_lift(x0, n0, x1, n1, draws, seed + index)
        print(f"{arm} 对比 {ARMS[0]}：")
        print(f"  购买率差={effect*100:.3f} 个百分点；双侧固定样本 p={p_value:.5g}；近似95%置信区间=[{lo*100:.3f}, {hi*100:.3f}] 个百分点")
        probability_text = f"> {1-1/draws:.4%}" if probability == 1 else f"≈{probability:.4%}"
        print(f"  P(购买率差>0 | Beta(1,1)先验、数据)：{probability_text}（蒙特卡洛估计）；后验均值差={mean*100:.3f} 个百分点；95%可信区间≈[{b_lo*100:.3f}, {b_hi*100:.3f}] 个百分点")
        revenue_base = [r["spend"] for r in base]
        revenue_treat = [r["spend"] for r in group]
        incremental_spend = statistics.mean(revenue_treat) - statistics.mean(revenue_base)
        revenue_se = math.sqrt(statistics.variance(revenue_base) / n0 + statistics.variance(revenue_treat) / n1)
        print(f"  全员人均消费差=${incremental_spend:.3f}；近似95%区间=[${incremental_spend - 1.96 * revenue_se:.3f}, ${incremental_spend + 1.96 * revenue_se:.3f}] /人")
        print("  收入右偏且只覆盖短期消费；请查发信成本、毛利、退款和投诉，不能把增量消费当净利润。")
    print("注意：两个对照组比较均为教学探索，若两者均要做正式主检验需预先定义并控制多重比较。")
    print("注意：无用户 ID，完全一致的行不能证明是重复用户；不擅自去重。无送达/投诉字段，不能检验这些护栏。")
    return "ok"


def main() -> None:
    parser = argparse.ArgumentParser(description="复现公开随机邮件营销活动分析")
    parser.add_argument("--csv", type=Path, default=DEFAULT_PATH)
    parser.add_argument("--draws", type=int, default=20_000, help="后验抽样次数")
    args = parser.parse_args()
    if args.draws < 100:
        parser.error("抽样次数太少")
    summarize(load(args.csv), draws=args.draws)


if __name__ == "__main__":
    main()
