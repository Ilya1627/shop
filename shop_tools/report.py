"""Работа с каталогом товаров для утилиты shop-tools."""
import os

import pymysql
from dotenv import load_dotenv


def connect():
    load_dotenv()
    return pymysql.connect(
        host=os.getenv("DB_HOST", "localhost"),
        user=os.getenv("DB_USER"),
        password=os.getenv("DB_PASSWORD"),
        database=os.getenv("DB_NAME"),
        charset="utf8mb4",
        cursorclass=pymysql.cursors.DictCursor,
    )


def fetch_products(limit=20):
    conn = connect()
    try:
        with conn.cursor() as cur:
            cur.execute(
                "SELECT p.id, p.name, p.price, c.name AS category "
                "FROM products p JOIN categories c ON c.id = p.category_id "
                "ORDER BY p.id LIMIT %s",
                (limit,),
            )
            return cur.fetchall()
    finally:
        conn.close()


def render_report(rows):
    lines = []
    for row in rows:
        lines.append(
            f"{row['id']:>4}  {row['name']:<30}  {row['price']:>10}  {row['category']}"
        )
    return "\n".join(lines)
