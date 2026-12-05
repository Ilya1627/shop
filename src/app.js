const express = require('express');
const fs = require('fs');
const path = require('path');
const yaml = require('js-yaml');
const swaggerUi = require('swagger-ui-express');

const { getRequests, getRequestById } = require('./products');
const { version } = require('../package.json');

const app = express();
app.use(express.json());

app.get('/', (req, res) => {
  res.json({ message: 'Service Center API' });
});

app.get('/health', (req, res) => {
  res.json({ status: 'ok' });
});

app.get('/version', (req, res) => {
  res.json({ version });
});

app.get('/requests', async (req, res) => {
  try {
    res.json(await getRequests());
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Database error' });
  }
});

app.get('/requests/:id', async (req, res) => {
  const id = Number(req.params.id);
  if (!Number.isInteger(id) || id < 1) {
    return res.status(400).json({ error: 'Invalid id' });
  }
  try {
    const request = await getRequestById(id);
    if (!request) {
      return res.status(404).json({ error: 'Not found' });
    }
    res.json(request);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Database error' });
  }
});

const spec = yaml.load(
  fs.readFileSync(path.join(__dirname, '../docs/openapi.yaml'), 'utf8')
);
app.use('/docs', swaggerUi.serve, swaggerUi.setup(spec));

module.exports = app;
