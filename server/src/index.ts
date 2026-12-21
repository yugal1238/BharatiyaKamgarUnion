import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import rateLimit from 'express-rate-limit';
import fs from 'node:fs';
import path from 'node:path';
import { env } from './config/env.js';
import { initDatabase } from './db/database.js';
import { errorHandler } from './middleware/errorHandler.js';

import authRoutes from './routes/auth.routes.js';
import membershipRoutes from './routes/membership.routes.js';
import grievanceRoutes from './routes/grievances.routes.js';
import newsRoutes from './routes/news.routes.js';
import eventsRoutes from './routes/events.routes.js';
import contactsRoutes from './routes/contacts.routes.js';
import leadershipRoutes from './routes/leadership.routes.js';
import uploadsRoutes from './routes/uploads.routes.js';
import dashboardRoutes from './routes/dashboard.routes.js';

async function bootstrap() {
  await initDatabase();

  const app = express();
  app.set('trust proxy', 1);

  // Security headers (allow loading uploaded images cleanly)
  app.use(
    helmet({
      crossOriginResourcePolicy: { policy: 'cross-origin' },
    })
  );

  // CORS
  const allowedOrigins = env.clientOrigin
    .split(',')
    .map((o) => o.trim())
    .filter(Boolean);

  app.use(
    cors({
      origin: (origin, callback) => {
        if (!origin || allowedOrigins.includes(origin) || !env.isProd) {
          callback(null, true);
        } else {
          callback(new Error('Origin not allowed by CORS'));
        }
      },
      credentials: true,
    })
  );

  app.use(express.json({ limit: '1mb' }));
  app.use(express.urlencoded({ extended: true }));

  // Rate limits
  const apiLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    max: 300,
    standardHeaders: true,
    legacyHeaders: false,
    message: { error: 'Too many requests. Please try again shortly.' },
  });

  const authLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    max: 20,
    standardHeaders: true,
    legacyHeaders: false,
    message: { error: 'Too many login attempts. Please wait 15 minutes and try again.' },
  });

  app.use('/api', apiLimiter);

  // Health check
  app.get('/api/health', (_req, res) => {
    res.json({ status: 'ok', organization: 'Bhartiya Kamgar Union', timestamp: new Date().toISOString() });
  });

  // Serve uploaded photos
  fs.mkdirSync(env.uploadsDir, { recursive: true });
  app.use('/uploads', express.static(env.uploadsDir, { maxAge: '7d' }));

  // API routes
  app.use('/api/auth/login', authLimiter);
  app.use('/api/auth', authRoutes);
  app.use('/api/memberships', membershipRoutes);
  app.use('/api/grievances', grievanceRoutes);
  app.use('/api/news', newsRoutes);
  app.use('/api/events', eventsRoutes);
  app.use('/api/contacts', contactsRoutes);
  app.use('/api/leadership', leadershipRoutes);
  app.use('/api/uploads', uploadsRoutes);
  app.use('/api/dashboard', dashboardRoutes);

  // Unknown API route
  app.use('/api/*', (_req, res) => {
    res.status(404).json({ error: 'API endpoint not found.' });
  });

  // Serve production frontend build if present
  if (fs.existsSync(env.clientDistDir)) {
    app.use(express.static(env.clientDistDir));
    app.get('*', (req, res) => {
      if (req.path.startsWith('/api/') || req.path.startsWith('/uploads/')) {
        res.status(404).end();
        return;
      }
      res.sendFile(path.join(env.clientDistDir, 'index.html'));
    });
  }

  app.use(errorHandler);

  app.listen(env.port, () => {
    console.log(`[SERVER] Bhartiya Kamgar Union API running at http://localhost:${env.port} (${env.nodeEnv})`);
  });
}

bootstrap().catch((err) => {
  console.error('[FATAL] Failed to start server:', err);
  process.exit(1);
});
