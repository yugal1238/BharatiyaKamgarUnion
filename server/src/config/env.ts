import dotenv from 'dotenv';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import crypto from 'node:crypto';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const serverRoot = path.resolve(__dirname, '../..');

dotenv.config({ path: path.resolve(serverRoot, '.env') });

const nodeEnv = process.env.NODE_ENV || 'development';
const isProd = nodeEnv === 'production';

// Never ship a hardcoded secret in production; fail fast if missing in prod.
let jwtSecret = process.env.JWT_SECRET?.trim() || '';
if (!jwtSecret || jwtSecret.startsWith('CHANGE_ME_')) {
  if (isProd) {
    throw new Error('FATAL: JWT_SECRET environment variable must be set to a secure secret in production.');
  }
  // Ephemeral fallback for unconfigured dev sessions only
  jwtSecret = crypto.randomBytes(48).toString('hex');
  console.warn('[WARN] JWT_SECRET not configured in .env; using a temporary random secret for this session.');
}

export const env = {
  nodeEnv,
  isProd,
  port: Number(process.env.PORT) || 5000,
  clientOrigin: process.env.CLIENT_ORIGIN || 'http://localhost:5173',
  databasePath: path.resolve(serverRoot, process.env.DATABASE_PATH || './data/bku.sqlite'),
  uploadsDir: path.resolve(serverRoot, process.env.UPLOADS_DIR || './uploads'),
  clientDistDir: path.resolve(serverRoot, '../client/dist'),
  jwtSecret,
  jwtExpiresIn: process.env.JWT_EXPIRES_IN || '8h',
  adminSeedName: process.env.ADMIN_NAME || 'Union Administrator',
  adminSeedEmail: (process.env.ADMIN_EMAIL || 'admin@bku.local').toLowerCase(),
  adminSeedPassword: process.env.ADMIN_PASSWORD || '',
};
