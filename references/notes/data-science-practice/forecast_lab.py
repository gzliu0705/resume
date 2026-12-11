"""共享单车日需求：真实公开数据的时间回测、基线比较、测试与无泄漏预测。"""

from __future__ import annotations

import argparse
import csv
from datetime import date, timedelta
from pathlib import Path
import statistics

DEFAULT_PATH = Path(__file__).resolve().parent / "data" / "day.csv"
METHODS = ("last_week", "weekday_mean_4weeks", "mean_28days")
VALIDATION_CUTS = (365, 421, 477, 533, 589, 647)
TEST_CUT = 703
HORIZON = 28


def load(path: Path) -> tuple[list[date], list[int]]:
    with path.open(newline="", encoding="utf-8-sig") as file:
        reader = csv.DictReader(file)
        fields = {"dteday", "cnt", "casual", "registered"}
        if not fields.issubset(reader.fieldnames or []):
            raise ValueError(f"缺少字段：{fields - set(reader.fieldnames or [])}")
        days: list[date] = []
        y: list[int] = []
        for number, row in enumerate(reader, start=2):
            try:
                day = date.fromisoformat(row["dteday"])
                count = int(row["cnt"])
                casual = int(row["casual"])
                registered = int(row["registered"])
            except (TypeError, ValueError) as exc:
                raise ValueError(f"第 {number} 行日期或计数错误") from exc
            if count < 0 or count != casual + registered:
                raise ValueError(f"第 {number} 行目标不合法，或总量与分量不符")
            if days and day != days[-1] + timedelta(days=1):
                raise ValueError(f"第 {number} 行日期缺失、重复或未排序")
            days.append(day)
            y.append(count)
    if len(y) <= TEST_CUT + HORIZON - 1:
        raise ValueError("数据不足以覆盖已定义的最终测试窗口")
    return days, y


def forecast(history: list[int], method: str, horizon: int = HORIZON) -> list[float]:
    if len(history) < 28 or horizon < 1:
        raise ValueError("历史长度至少 28 天，预测跨度必须为正")
    if method == "last_week":
        return [float(history[-7 + step % 7]) for step in range(horizon)]
    if method == "weekday_mean_4weeks":
        return [statistics.mean(history[-28 + step % 7::7]) for step in range(horizon)]
    if method == "mean_28days":
        return [statistics.mean(history[-28:]) for _ in range(horizon)]
    raise ValueError(f"未知模型：{method}")


def metrics(actual: list[int], predicted: list[float]) -> tuple[float, float, float]:
    if not actual or len(actual) != len(predicted):
        raise ValueError("评估需要等长的真实值和预测值")
    errors = [a - p for a, p in zip(actual, predicted)]
    mae = statistics.mean(abs(e) for e in errors)
    wape = sum(abs(e) for e in errors) / sum(actual) if sum(actual) else float("nan")
    bias = statistics.mean(errors)  # 正数说明模型平均低估
    return mae, wape, bias


def evaluate(days: list[date], values: list[int]) -> dict[str, object]:
    if len(values) != len(days) or len(values) < TEST_CUT + HORIZON:
        raise ValueError("日期/数据长度不足或不一致")
    print("目标：未来连续28天每天总租车数；只用预测时点前已知的租车量。")
    print("候选：上周同日、近四周同星期均值、近28天均值。")
    scores: dict[str, float] = {}
    for method in METHODS:
        fold_mae: list[float] = []
        for cut in VALIDATION_CUTS:
            predicted = forecast(values[:cut], method)
            actual = values[cut:cut + HORIZON]
            mae, _, _ = metrics(actual, predicted)
            fold_mae.append(mae)
            print(f"{method:20} 起点={days[cut]} 验证 MAE={mae:.1f} 辆/天")
        scores[method] = statistics.mean(fold_mae)
        print(f"  验证期平均 MAE={scores[method]:.1f} 辆/天\n")
    chosen = min(METHODS, key=lambda m: scores[m])  # 严禁用最后测试期挑模型
    print(f"只按历史验证期选中的模型：{chosen}")
    test_prediction = forecast(values[:TEST_CUT], chosen)
    actual = values[TEST_CUT:TEST_CUT + HORIZON]
    mae, wape, bias = metrics(actual, test_prediction)
    print(f"最终测试日期={days[TEST_CUT]}～{days[TEST_CUT+HORIZON-1]}")
    print(f"测试 MAE={mae:.1f} 辆/天；WAPE={wape:.1%}；平均偏差(真实-预测)={bias:+.1f} 辆/天")
    print("测试样例（日期 / 预测 / 真实）:")
    for step in range(7):
        print(f"  {days[TEST_CUT+step]} / {test_prediction[step]:.1f} / {actual[step]}")
    print("注意：这里没有未来天气预报，不可以直接把资料中的未来实际温度作为输入。")
    print("注意：casual + registered = cnt；两分量是实际结果，拿它们预测 cnt 等于泄漏答案。")
    print("注意：测试期误差若明显偏大，不能宣称模型已经可用于资源配置；应加季节/异常处理再回测。")
    print(f"只有在复盘后，才可用全部 {len(values)} 天历史为下一窗口生成预测；这不是已经验证的未来真实结果。")
    future = forecast(values, chosen)
    print(f"下一个已知日期之后7天的点预测：{[round(n) for n in future[:7]]}")
    return {"chosen": chosen, "validation": scores, "test_mae": mae, "test_wape": wape, "test_bias": bias}


def main() -> None:
    parser = argparse.ArgumentParser(description="真实历史数据：四周需求预测与时间回测")
    parser.add_argument("--csv", type=Path, default=DEFAULT_PATH)
    args = parser.parse_args()
    evaluate(*load(args.csv))


if __name__ == "__main__":
    main()
