"""Отчёт по каталогу: python tools/report.py [категория]."""

import os
import sys
import logging
from decimal import Decimal

import pymysql
from dotenv import load_dotenv

DISCOUNT_PERCENT = Decimal("10")

logging.basicConfig(level=logging.INFO, format="%(asctime)s %(levelname)s %(name)s: %(message)s")
logger = logging.getLogger("shop.report")


def load_config() -> dict:
    """Параметры подключения из переменных окружения."""
    load_dotenv()
    return {
        "host": os.getenv("DB_HOST", "localhost"),
        "user": os.getenv("DB_USER"),
        "password": os.getenv("DB_PASSWORD"),
        "database": os.getenv("DB_NAME", "shop"),
        "charset": "utf8mb4",
    }


def category_exists(conn, name: str) -> bool:
    with conn.cursor() as cur:
        cur.execute("SELECT id FROM categories WHERE name = %s", (name,))
        row = cur.fetchone()
        if row is None:
            return False
        return row[0] > 0


def fetch_products(conn, category=None) -> list:
    # Если category задана, ищем по имени клиента, иначе все заявки
    sql = (
        "SELECT r.description, r.price FROM requests r "
        "JOIN clients c ON c.id = r.client_id"
    )
    params = ()
    if category:
        sql += " WHERE c.name = %s"
        params = (category,)
    with conn.cursor() as cur:
        cur.execute(sql + " ORDER BY r.price", params)
        return list(cur.fetchall())

def parse_price(value) -> Decimal:
    if isinstance(value, Decimal):
        return value
    text = str(value).strip().replace("\u00a0", "").replace(" ", "").replace(",", ".")
    return Decimal(text)


def format_money(amount: Decimal) -> str:
    text = f"{amount:,.2f}"
    return text.replace(",", " ").replace(".", ",") + " ₽"


def average_price(prices: list) -> Decimal:
    if not prices:
        return Decimal("0")
    return sum(prices) / len(prices)


def build_report(rows: list, category=None) -> list:
    prices = [parse_price(row[1]) for row in rows]
    title = "Отчёт по каталогу" + (f": {category}" if category else "")
    lines = [title, "=" * len(title)]
    if not rows:
        lines.append("Товаров не найдено")
        return lines
    lines.append(f"Товаров: {len(rows)}")
    lines.append(f"Сумма цен: {format_money(sum(prices))}")
    lines.append(f"Средняя цена: {format_money(average_price(prices))}")
    lines.append(f"Минимальная цена: {format_money(min(prices))}")
    return lines


def main(argv) -> int:
    category = argv[1] if len(argv) > 1 else None
    config = load_config()
    logger.info("Отчёт по базе %s", config["database"])
    conn = pymysql.connect(**config)
    try:
        if category and not category_exists(conn, category):
            logger.warning("Категория «%s» не найдена", category)
            print(f"Категория «{category}» не найдена")
            return 1
        rows = fetch_products(conn, category)
    finally:
        conn.close()

    print("\n".join(build_report(rows, category)))
    return 0


if __name__ == "__main__":
    sys.exit(main(sys.argv))
