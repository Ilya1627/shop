const pool = require('./db');

/**
 * Возвращает список всех заявок вместе с именами клиентов и мастеров.
 */
async function getRequests() {
  const [rows] = await pool.query(
    'SELECT r.id, r.description, r.status, c.name AS client, m.name AS master ' +
    'FROM requests r ' +
    'JOIN clients c ON c.id = r.client_id ' +
    'LEFT JOIN masters m ON m.id = r.master_id'
  );
  return rows;
}

/**
 * Возвращает заявку по идентификатору.
 */
async function getRequestById(id) {
  const [rows] = await pool.query(
    'SELECT id, description, status, price FROM requests WHERE id = ?', [id]
  );
  return rows[0];
}

/**
 * Медленный поиск с N+1 запросом (для бенчмарка "до").
 */
async function searchProductsSlow(q) {
  const [rows] = await pool.query(
    'SELECT id, name, price, category_id FROM products WHERE name LIKE ?',
    [`%${q}%`]
  );
  const items = [];
  for (const row of rows) {
    const [cats] = await pool.query(
      'SELECT name FROM categories WHERE id = ?',
      [row.category_id]
    );
    items.push({ ...row, category: cats[0] ? cats[0].name : null });
  }
  return items;
}

/**
 * Быстрый поиск с JOIN (для бенчмарка "после").
 */
async function searchProducts(q, limit, offset) {
  const [rows] = await pool.query(
    `SELECT p.id, p.name, p.price, p.category_id, c.name AS category
     FROM products p
     JOIN categories c ON c.id = p.category_id
     WHERE p.name LIKE ?
     ORDER BY p.name
     LIMIT ? OFFSET ?`,
    [`${q}%`, limit, offset]
  );
  return rows;
}

module.exports = { getRequests, getRequestById, searchProductsSlow, searchProducts };
