require('dotenv').config();
const express = require('express');
const cors = require('cors');
const { initDb } = require('./config/db');

const app = express();
const PORT = process.env.API_PORT || 3001;

// ── Middleware ─────────────────────────────────────────────────────────────────
app.use(cors({
  origin: process.env.CORS_ORIGIN || '*',
  credentials: true,
}));
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true }));

// ── Routes ─────────────────────────────────────────────────────────────────────
app.use('/api/auth',                 require('./routes/auth'));
app.use('/api/erp',                  require('./routes/erp'));
app.use('/api/external-products',    require('./routes/products'));
app.use('/api/vendors',              require('./routes/vendors'));
app.use('/api/vendor-brand-mapping', require('./routes/vendorBrandMapping'));
app.use('/api/purchase-requests',    require('./routes/purchaseRequests'));
app.use('/api/purchase-orders',      require('./routes/purchaseOrders'));
app.use('/api/purchase-tracker',     require('./routes/purchaseTracker'));
app.use('/api/payments',             require('./routes/payments'));
app.use('/api/warehouse',            require('./routes/warehouse'));
app.use('/api/ledger',               require('./routes/ledger'));
app.use('/api/po-history',           require('./routes/poHistory'));

// ── Health ─────────────────────────────────────────────────────────────────────
app.get('/api/health', (req, res) => {
  const { isDbAvailable } = require('./config/db');
  res.json({ ok: true, database: isDbAvailable() ? 'postgresql' : 'unavailable', timestamp: new Date() });
});

// ── Root — redirect browsers to the frontend ───────────────────────────────────
app.get('/', (req, res) => {
  const accept = req.headers.accept || '';
  if (accept.includes('text/html')) {
    return res.send(`<!DOCTYPE html><html><head><meta charset="utf-8">
<title>ProcureSync API</title>
<meta http-equiv="refresh" content="0;url=javascript:void(0)">
</head><body style="font-family:sans-serif;padding:2rem;background:#0f172a;color:#e2e8f0">
<h2 style="color:#60a5fa">ProcureSync API Server</h2>
<p>This is the backend API (port 3001). The application runs on <strong>port 5000</strong>.</p>
<p style="color:#94a3b8">API Status: <span style="color:#4ade80">running</span> &mdash; Health: <a style="color:#60a5fa" href="/api/health">/api/health</a></p>
</body></html>`);
  }
  res.json({ name: 'ProcureSync API', version: '1.0.0', status: 'running', docs: '/api/health' });
});

// ── Favicon (suppress browser 404) ────────────────────────────────────────────
app.get('/favicon.ico', (req, res) => res.status(204).end());

// ── 404 ────────────────────────────────────────────────────────────────────────
app.use((req, res) => res.status(404).json({ success: false, message: `Route not found: ${req.method} ${req.path}` }));

// ── Error handler ──────────────────────────────────────────────────────────────
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({ success: false, message: err.message || 'Internal server error' });
});

// ── Start ──────────────────────────────────────────────────────────────────────
(async () => {
  await initDb();
  app.listen(PORT, '0.0.0.0', () => {
    console.log(`🚀 ProcureSync API running on port ${PORT}`);
  });
})();
