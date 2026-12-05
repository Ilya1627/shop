const request = require('supertest');
const app = require('../src/app');
const pool = require('../src/db');

beforeAll(async () => {
  await pool.query('DELETE FROM requests');
  await pool.query('DELETE FROM devices');
  await pool.query('DELETE FROM clients');
  await pool.query('DELETE FROM masters');
  await pool.query('ALTER TABLE requests AUTO_INCREMENT = 1');
  await pool.query('ALTER TABLE devices AUTO_INCREMENT = 1');
  await pool.query('ALTER TABLE clients AUTO_INCREMENT = 1');
  await pool.query('ALTER TABLE masters AUTO_INCREMENT = 1');

  await pool.query(
    "INSERT INTO clients (id, name, phone) VALUES (1, 'Иван', '+7999'), (2, 'Петр', '+7888')"
  );
  await pool.query(
    "INSERT INTO devices (id, model, serial_number, client_id) VALUES " +
    "(1, 'iPhone', 'SN111', 1), (2, 'Samsung', 'SN222', 2)"
  );
  await pool.query(
    "INSERT INTO masters (id, name, specialization) VALUES " +
    "(1, 'Олег', 'Смартфоны'), (2, 'Дмитрий', 'Бытовая техника')"
  );
  await pool.query(
    "INSERT INTO requests (id, description, status, client_id, device_id, master_id) VALUES " +
    "(1, 'Разбит экран', 'in_progress', 1, 1, 1), " +
    "(2, 'Не включается', 'new', 2, 2, NULL), " +
    "(3, 'Не работает клавиатура', 'done', 1, 1, 2)"
  );
});

afterAll(async () => {
  await pool.end();
});

describe('GET /health', () => {
  it('returns 200, JSON and status ok', async () => {
    const res = await request(app).get('/health');
    expect(res.status).toBe(200);
    expect(res.type).toBe('application/json');
    expect(res.body).toEqual({ status: 'ok' });
  });
});

describe('GET /requests', () => {
  it('returns a JSON array of three requests', async () => {
    const res = await request(app).get('/requests');
    expect(res.status).toBe(200);
    expect(res.headers['content-type']).toMatch(/application\/json/);
    expect(res.body).toHaveLength(3);
  });
});

describe('GET /requests/:id', () => {
  it('returns the request by id', async () => {
    const res = await request(app).get('/requests/1');
    expect(res.status).toBe(200);
    expect(res.body).toHaveProperty('id', 1);
  });

  it('returns 404 for a missing request', async () => {
    const res = await request(app).get('/requests/999');
    expect(res.status).toBe(404);
    expect(res.body).toEqual({ error: 'Not found' });
  });

  it('returns 400 for a non-numeric id', async () => {
    const res = await request(app).get('/requests/abc');
    expect(res.status).toBe(400);
    expect(res.body).toEqual({ error: 'Invalid id' });
  });

  it('returns 400 for a fractional id', async () => {
    const res = await request(app).get('/requests/1.5');
    expect(res.status).toBe(400);
  });
});
