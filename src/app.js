const express = require('express');
const fs = require('fs');
const path = require('path');
const yaml = require('js-yaml');
const swaggerUi = require('swagger-ui-express');

const {
  getRequests,
  getRequestById,
  getProducts,
  searchProductsSlow,
  searchProducts,
} = require('./products');
const { version } = require('../package.json');

const app = express();
app.use(express.json());

function sendDbError(res, err) {
  console.error(err);
  return res.status(500).json({ error: 'Database error' });
}

function parseId(value) {
  const id = Number(value);
  return Number.isInteger(id) && id > 0 ? id : null;
}

// API-маршруты
app.get('/health', (req, res) => {
  res.json({ status: 'ok' });
});

app.get('/version', (req, res) => {
  res.json({ version });
});

// Получение всех товаров (для фронтенда)
app.get('/products', async (req, res) => {
  try {
    res.json(await getProducts());
  } catch (err) {
    return sendDbError(res, err);
  }
});

app.get('/products/search/slow', async (req, res) => {
  const q = String(req.query.q || '').trim();
  if (q.length < 2) {
    return res.status(400).json({ error: 'Query must be at least 2 characters' });
  }
  try {
    res.json(await searchProductsSlow(q));
  } catch (err) {
    return sendDbError(res, err);
  }
});

app.get('/products/search', async (req, res) => {
  const q = String(req.query.q || '').trim();
  if (q.length < 2) {
    return res.status(400).json({ error: 'Query must be at least 2 characters' });
  }
  const limit = Math.max(1, Math.min(Math.trunc(Number(req.query.limit)) || 20, 100));
  const offset = Math.max(0, Math.trunc(Number(req.query.offset)) || 0);
  try {
    res.json(await searchProducts(q, limit, offset));
  } catch (err) {
    return sendDbError(res, err);
  }
});

app.get('/requests', async (req, res) => {
  try {
    res.json(await getRequests());
  } catch (err) {
    return sendDbError(res, err);
  }
});

app.get('/requests/:id', async (req, res) => {
  const id = parseId(req.params.id);
  if (id === null) {
    return res.status(400).json({ error: 'Invalid id' });
  }
  try {
    const request = await getRequestById(id);
    if (!request) {
      return res.status(404).json({ error: 'Not found' });
    }
    res.json(request);
  } catch (err) {
    return sendDbError(res, err);
  }
});

// Swagger UI
const spec = yaml.load(
  fs.readFileSync(path.join(__dirname, '../docs/openapi.yaml'), 'utf8')
);
app.use('/docs', swaggerUi.serve, swaggerUi.setup(spec));

// Раздача статики (собранный фронтенд)
const webDist = path.join(__dirname, '..', 'web', 'dist');
app.use(express.static(webDist));

app.use((req, res, next) => {
  if (req.method !== 'GET') {
    return next();
  }
  const apiPrefixes = ['/products', '/requests', '/health', '/version', '/docs'];
  if (apiPrefixes.some((prefix) => req.path === prefix || req.path.startsWith(`${prefix}/`))) {
    return next();
  }
  const indexFile = path.join(webDist, 'index.html');
  if (!fs.existsSync(indexFile)) {
    return res.status(404).json({ error: 'Frontend is not built' });
  }
  res.sendFile(indexFile);
});

module.exports = app;
