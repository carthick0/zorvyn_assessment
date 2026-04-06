// main entry point — pulls everything together and starts the server

require('dotenv').config();
const express      = require('express');
const swaggerUi    = require('swagger-ui-express');
const swaggerSpec  = require('./swagger');
const app = express();

app.use(express.json());

// a tiny request logger so you can see what's hitting the server in dev
app.use((req, _res, next) => {
  console.log(`[${new Date().toISOString()}] ${req.method} ${req.path}`);
  next();
});

// ── Swagger UI — interactive API docs (no API call needed, just open the URL) ──
app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(swaggerSpec, {
  customSiteTitle: 'Finance API Docs',
  swaggerOptions: { persistAuthorization: true },
}));

// ── routes ────────────────────────────────────────────────────────────────────
const authRoutes      = require('./routes/auth');
const userRoutes      = require('./routes/users');
const recordRoutes    = require('./routes/records');
const dashboardRoutes = require('./routes/dashboard');

app.use('/api/auth',      authRoutes);
app.use('/api/users',     userRoutes);
app.use('/api/records',   recordRoutes);
app.use('/api/dashboard', dashboardRoutes);

// health check — useful for deployment checks and smoke tests
app.get('/health', (_req, res) => res.json({ status: 'ok', timestamp: new Date().toISOString() }));

// 404 handler for any route not matched above
app.use((_req, res) => {
  res.status(404).json({ error: 'Route not found.' });
});

// global error handler — catches anything that slipped through
// in a real app you'd also log to a service like Sentry here
app.use((err, _req, res, _next) => {
  console.error(err);
  res.status(err.status || 500).json({
    error: err.message || 'Something went wrong on our end.',
  });
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`Finance API running on http://localhost:${PORT}`);
  console.log(`  API Docs (Swagger UI) → http://localhost:${PORT}/api-docs`);
  console.log(`  Run "node src/db/seed.js" first to create demo accounts.`);
});
