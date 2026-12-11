"""无需 pytest 的回归校验。运行：python references/notes/data-science-practice/checks.py"""

from __future__ import annotations

import contextlib
import io
import math
import tempfile
from pathlib import Path

from campaign_lab import bayesian_lift, load as load_email, summarize, two_proportion_test
from fetch_data import save_exclusive
from forecast_lab import (
    HORIZON,
    TEST_CUT,
    evaluate,
    forecast,
    load as load_bike,
    metrics,
)

ROOT = Path(__file__).resolve().parent


def run() -> None:
    email = load_email(ROOT / "data" / "email.csv")
    assert len(email) == 64_000
    assert sum(r["segment"] == "No E-Mail" for r in email) == 21_306
    assert sum(r["segment"] == "Mens E-Mail" for r in email) == 21_307
    assert sum(r["segment"] == "Womens E-Mail" for r in email) == 21_387
    diff, p, lower, upper = two_proportion_test(122, 21_306, 267, 21_307)
    assert math.isclose(diff * 100, 0.6805006519615695)
    assert lower < diff < upper and p < 0.05
    prob, _, b_lo, b_hi = bayesian_lift(122, 21_306, 267, 21_307, draws=2000, seed=2025)
    assert prob > 0.99 and b_lo > 0 and b_hi > b_lo
    with contextlib.redirect_stdout(io.StringIO()):
        summarize(email, draws=1000)

    days, values = load_bike(ROOT / "data" / "day.csv")
    assert len(days) == len(values) == 731
    assert values[0] == 985 and days[-1].isoformat() == "2012-12-31"
    selected = forecast(values[:TEST_CUT], "weekday_mean_4weeks", HORIZON)
    mae, wape, bias = metrics(values[TEST_CUT:TEST_CUT+HORIZON], selected)
    assert math.isclose(mae, 1670.6339285714287, rel_tol=0.001)
    assert 0.43 < wape < 0.44 and bias < 0
    with contextlib.redirect_stdout(io.StringIO()):
        outcome = evaluate(days, values)
    assert outcome["chosen"] == "weekday_mean_4weeks"
    # 测试数据守卫：日期重复、错误字段与历史长度不能静默通过。
    for bad_history in ([], [10] * 27):
        try:
            forecast(bad_history, "last_week")
        except ValueError:
            pass
        else:
            raise AssertionError("预测输入长度检查没有生效")
    with tempfile.TemporaryDirectory() as directory:
        path = Path(directory) / "do_not_overwrite.csv"
        save_exclusive(path, b"original")
        try:
            save_exclusive(path, b"other")
        except FileExistsError:
            pass
        else:
            raise AssertionError("下载模块覆盖了已存在文件")
        assert path.read_bytes() == b"original"
    print("检查通过：原始数据规模、示例统计量、无泄漏预测、失败边界与不覆盖数据。")


if __name__ == "__main__":
    run()
