INSERT INTO products (name, price, category_id, stock)
WITH RECURSIVE seq (n) AS (
  SELECT 1
  UNION ALL
  SELECT n + 1 FROM seq WHERE n < 500
)
SELECT CONCAT('Bench product ', n), 100 + n, 1 + MOD(n, 3), 10
FROM seq;
