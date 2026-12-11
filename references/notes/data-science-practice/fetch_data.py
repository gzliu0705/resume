"""下载教学用原始公开数据。只在显式执行时联网，不向远端发送本机文件。"""

from __future__ import annotations

import argparse
import hashlib
import io
from pathlib import Path
from urllib.request import urlopen
import zipfile

ROOT = Path(__file__).resolve().parent
DATA = ROOT / "data"

BIKE_URL = "https://archive.ics.uci.edu/static/public/275/bike+sharing+dataset.zip"
BIKE_SHA256 = "b70182d0d0508e9abbb79306ce5c0cec34869000f8220175ac83d11dbe845401"
EMAIL_URL = (
    "http://www.minethatdata.com/"
    "Kevin_Hillstrom_MineThatData_E-MailAnalytics_DataMiningChallenge_2008.03.20.csv"
)
EMAIL_SHA256 = "0e5893329d8b93cefecc571777672028290ab69865718020c78c7284f291aece"


def checked_bytes(url: str, expected_hash: str, max_bytes: int) -> bytes:
    with urlopen(url, timeout=45) as response:
        content = response.read(max_bytes + 1)
        if len(content) > max_bytes:
            raise ValueError(f"数据超出预期大小上限：{url}")
    actual_hash = hashlib.sha256(content).hexdigest()
    if actual_hash != expected_hash:
        raise ValueError(f"SHA-256 不匹配；不要使用此下载内容。实际：{actual_hash}")
    return content


def save_exclusive(path: Path, data: bytes) -> None:
    """不覆盖用户已有的数据；若写入中断，仅清理本次创建的文件。"""
    path.parent.mkdir(parents=True, exist_ok=True)
    with path.open("xb") as dest:
        try:
            dest.write(data)
        except BaseException:
            dest.close()
            path.unlink(missing_ok=True)
            raise


def fetch_bike() -> None:
    path = DATA / "day.csv"
    if path.exists():
        raise FileExistsError(f"目标已存在，不覆盖：{path}")
    archive = checked_bytes(BIKE_URL, BIKE_SHA256, 1_000_000)
    with zipfile.ZipFile(io.BytesIO(archive)) as contents:
        day_csv = contents.read("day.csv")
    if len(day_csv) > 100_000:
        raise ValueError("day.csv 大小与已检查的公开文件不符")
    save_exclusive(path, day_csv)
    print(f"已保存：{path}；来源：{BIKE_URL}")
    print("引用：Fanaee-T & Gama (2013), doi:10.1007/s13748-013-0040-3")


def fetch_email(allow_http: bool) -> None:
    if not allow_http:
        raise ValueError("邮件实验原作者链接只有 HTTP 或当前 HTTPS 证书验证失败；必须显式加 --allow-http。")
    path = DATA / "email.csv"
    if path.exists():
        raise FileExistsError(f"目标已存在，不覆盖：{path}")
    print("提醒：HTTP 传输不加密；将校验原始文件 SHA-256，不会绕过 TLS 验证。")
    content = checked_bytes(EMAIL_URL, EMAIL_SHA256, 5_000_000)
    save_exclusive(path, content)
    print(f"已保存：{path}；来源：{EMAIL_URL}")
    print("原作者：Kevin Hillstrom, MineThatData E-Mail Analytics Challenge (2008)。")


def main() -> None:
    parser = argparse.ArgumentParser(description="显式获取教学用公开数据并校验原始文件哈希")
    parser.add_argument("dataset", choices=("bike", "email"))
    parser.add_argument("--allow-http", action="store_true", help="确认允许原作者邮件数据通过 HTTP 下载")
    args = parser.parse_args()
    if args.dataset == "bike":
        fetch_bike()
    else:
        fetch_email(args.allow_http)


if __name__ == "__main__":
    main()
