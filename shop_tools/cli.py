"""Командная строка shop-tools."""
import argparse
import sys

from .report import fetch_products, render_report


def main(argv=None):
    parser = argparse.ArgumentParser(
        prog="shop-tools",
        description="Утилиты проекта shop",
    )
    sub = parser.add_subparsers(dest="command", required=True)

    report = sub.add_parser("report", help="Отчёт по каталогу товаров")
    report.add_argument("--limit", type=int, default=20, help="Сколько строк вывести")

    sub.add_parser("check", help="Проверить подключение к базе")

    args = parser.parse_args(argv)
    if args.command == "check":
        rows = fetch_products(1)
        print(f"Подключение работает, товаров получено: {len(rows)}")
        return 0

    print(render_report(fetch_products(args.limit)))
    return 0


if __name__ == "__main__":
    sys.exit(main())
