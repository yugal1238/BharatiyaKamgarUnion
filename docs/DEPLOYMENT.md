# Deployment & Database Guide

## Option 1: Single-Server Production Deployment (Node.js / VPS / Render / Railway)
1. Set environment variables (copy from `server/.env.example`):
   - `NODE_ENV=production`
   - `PORT=5000`
   - `CLIENT_ORIGIN=https://your-official-domain.org`
   - `JWT_SECRET=<generate with: openssl rand -hex 48>`
   - `DATABASE_PATH=./data/bku.sqlite`
   - `UPLOADS_DIR=./uploads`
2. Build both client and server:
   ```bash
   npm run install:all
   npm run build
   ```
3. Create your production admin account (never commit credentials):
   ```bash
   npm --prefix server run seed:admin
   ```
4. Start the server (it serves both `/api`, `/uploads`, and the built React SPA from `client/dist`):
   ```bash
   npm start
   ```
5. Mount persistent volumes for `server/data/` (SQLite database) and `server/uploads/` (uploaded photos).

## Option 2: Docker Deployment
```bash
docker build -t bhartiya-kamgar-union .
docker run -d -p 5000:5000 \
  -e NODE_ENV=production \
  -e JWT_SECRET="YOUR_LONG_RANDOM_SECRET" \
  -e CLIENT_ORIGIN="https://your-domain.org" \
  -v bku_data:/app/server/data \
  -v bku_uploads:/app/server/uploads \
  bhartiya-kamgar-union
```

## Migrating to PostgreSQL
The project uses Node 24's built-in `node:sqlite` for zero-setup local development. When scaling to a managed PostgreSQL database (Supabase, Neon, RDS, Render Postgres):
1. Apply `server/src/db/schema.sql` to your PostgreSQL instance.
2. Install `pg` and `@types/pg` inside `server/`.
3. Replace the `DatabaseSync` queries in `server/src/db/database.ts` and route handlers with a `pg.Pool` wrapper using `$1, $2, ...` placeholders.

## Cloud Image Storage (Optional Upgrade)
For stateless cloud platforms without persistent disk storage (e.g., ephemeral containers), update `server/src/routes/uploads.routes.ts` to upload images to Cloudinary, AWS S3, or Cloudflare R2 and return the resulting HTTPS URL. No frontend changes are required because every image field already accepts any URL.
