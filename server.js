/**
 * Student Management REST API - Main Server Entry Point
 * MIT Academy of Engineering, Alandi, Pune - FSD Lab Assignment 6
 */

require('dotenv').config();

const fs = require('fs');
const path = require('path');
const express = require('express');
const cors = require('cors');
const morgan = require('morgan');
const rateLimit = require('express-rate-limit');
const pkg = require('./package.json');
const { connectDB, getDatabaseStatus } = require('./config/db');
const studentRoutes = require('./routes/studentRoutes');
const { notFound } = require('./middleware/notFoundMiddleware');
const { errorHandler } = require('./middleware/errorMiddleware');

const app = express();

// Trust reverse proxy headers (Render / Cloud Run / Nginx) for accurate rate limiting
app.set('trust proxy', 1);

// Hide Express technology header
app.disable('x-powered-by');

/**
 * Safe CORS Configuration
 * Supports comma-separated CLIENT_URL origins, APP_URL, local development origins,
 * and non-browser API clients (Postman, curl) that omit the Origin header.
 */
function buildAllowedOrigins() {
  const origins = new Set();

  const rawClientUrls = process.env.CLIENT_URL || '';
  rawClientUrls
    .split(',')
    .map((origin) => origin.trim().replace(/\/$/, ''))
    .filter(Boolean)
    .forEach((origin) => origins.add(origin));

  if (process.env.APP_URL) {
    origins.add(process.env.APP_URL.trim().replace(/\/$/, ''));
  }

  if (process.env.RENDER_EXTERNAL_URL) {
    origins.add(process.env.RENDER_EXTERNAL_URL.trim().replace(/\/$/, ''));
  }

  origins.add('https://mitaoe-student-registry.onrender.com');

  if (process.env.NODE_ENV !== 'production') {
    origins.add('http://localhost:3000');
    origins.add('http://localhost:5000');
    origins.add('http://localhost:5173');
    origins.add('http://127.0.0.1:3000');
    origins.add('http://127.0.0.1:5173');
  }

  return origins;
}

const allowedOrigins = buildAllowedOrigins();

app.use(
  cors({
    origin: function (origin, callback) {
      // Allow requests without Origin header (Postman, curl, server-to-server, same-origin)
      if (!origin) {
        return callback(null, true);
      }

      const normalizedOrigin = origin.replace(/\/$/, '');
      if (allowedOrigins.has(normalizedOrigin) || allowedOrigins.size === 0) {
        return callback(null, true);
      }

      // Allow localhost dev ports when running in development mode
      if (
        process.env.NODE_ENV !== 'production' &&
        /^https?:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/.test(normalizedOrigin)
      ) {
        return callback(null, true);
      }

      return callback(new Error('CORS policy: Origin not allowed'));
    },
    methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization'],
  })
);

// Request body parsing with strict size limit
app.use(express.json({ limit: '10kb' }));
app.use(express.urlencoded({ extended: false, limit: '10kb' }));

// HTTP request logging (skip during automated tests to keep test output clean)
if (process.env.NODE_ENV !== 'test') {
  app.use(morgan(process.env.NODE_ENV === 'production' ? 'combined' : 'dev'));
}

// Basic rate limiting on /api routes to protect against abuse
const apiLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  limit: 300,
  standardHeaders: 'draft-7',
  legacyHeaders: false,
  skip: () => process.env.NODE_ENV === 'test',
  handler: (_req, res) => {
    res.status(429).json({
      success: false,
      message: 'Too many requests. Please wait a moment and try again.',
    });
  },
});

app.use('/api', apiLimiter);

/**
 * Health Check Endpoint (GET /api/health)
 * Returns API status, MongoDB connection status, server timestamp, and application version.
 */
app.get('/api/health', (req, res) => {
  const dbStatus = getDatabaseStatus();

  return res.status(200).json({
    success: true,
    status: 'ok',
    message: 'Student Management API is running',
    database: dbStatus,
    timestamp: new Date().toISOString(),
    version: pkg.version,
  });
});

// Mount Student CRUD routes
app.use('/api/students', studentRoutes);

// All undefined /api/* routes always return structured JSON 404 and handle API errors
app.use('/api', notFound);
app.use('/api', errorHandler);

/**
 * Attaches React/Vite frontend middleware (dev) or built dist/ assets (production),
 * or serves JSON API overview when running backend-only (e.g. Render API deployment).
 */
async function attachFrontend(expressApp) {
  const serveFrontend = process.env.SERVE_FRONTEND !== 'false';
  const distDir = path.resolve(__dirname, 'dist');
  const distIndex = path.join(distDir, 'index.html');
  // Never expose Vite dev server unless explicitly running in development mode
  const isDevMode = process.env.NODE_ENV === 'development';

  if (serveFrontend && isDevMode) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    expressApp.use(vite.middlewares);
  } else if (serveFrontend && fs.existsSync(distIndex)) {
    expressApp.use(express.static(distDir));
    expressApp.get('*', (req, res, next) => {
      if (req.path.startsWith('/api')) {
        return next();
      }
      return res.sendFile(distIndex);
    });
  } else {
    expressApp.get('/', (req, res) => {
      return res.status(200).json({
        success: true,
        name: 'Student Management REST API',
        institution: 'MIT Academy of Engineering, Alandi, Pune',
        assignment: 'FSD Lab Assignment 6 - REST API Development with MongoDB and Postman',
        version: pkg.version,
        database: getDatabaseStatus(),
        timestamp: new Date().toISOString(),
        endpoints: {
          health: 'GET /api/health',
          stats: 'GET /api/students/stats',
          createStudent: 'POST /api/students',
          getAllStudents: 'GET /api/students',
          getStudentById: 'GET /api/students/:id',
          updateStudent: 'PUT /api/students/:id',
          deleteStudent: 'DELETE /api/students/:id',
        },
      });
    });
  }

  // Final 404 and centralized error handling
  expressApp.use(notFound);
  expressApp.use(errorHandler);
}

/**
 * Waits for MongoDB connection before starting the Express HTTP server.
 */
async function startServer() {
  const PORT = Number(process.env.PORT) || 5000;

  try {
    await connectDB();
  } catch (error) {
    if (process.env.NODE_ENV === 'production') {
      console.error('[Server] Exiting because MongoDB connection failed in production.');
      process.exit(1);
    }
    console.warn(
      '[Server] Starting server without an active MongoDB connection so /api/health and the dashboard setup guide remain accessible.'
    );
  }

  await attachFrontend(app);

  const server = app.listen(PORT, '0.0.0.0', () => {
    console.log(
      `[Server] Student Management API running on http://localhost:${PORT} (${process.env.NODE_ENV || 'development'})`
    );
  });

  return server;
}

if (require.main === module) {
  startServer();
}

module.exports = { app, attachFrontend, startServer };
