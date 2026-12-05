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

module.exports = { getRequests, getRequestById };
