import { Router } from 'express';
import multer from 'multer';
import path from 'node:path';
import fs from 'node:fs';
import crypto from 'node:crypto';
import { env } from '../config/env.js';
import { requireAuth, requireRole } from '../middleware/auth.js';

const router = Router();

fs.mkdirSync(env.uploadsDir, { recursive: true });

const allowedMimeToExt: Record<string, string> = {
  'image/jpeg': '.jpg',
  'image/jpg': '.jpg',
  'image/png': '.png',
  'image/webp': '.webp',
};

const storage = multer.diskStorage({
  destination: (_req, _file, cb) => {
    cb(null, env.uploadsDir);
  },
  filename: (_req, file, cb) => {
    const ext = allowedMimeToExt[file.mimetype] || '.jpg';
    const unique = `${Date.now()}-${crypto.randomUUID()}${ext}`;
    cb(null, unique);
  },
});

const upload = multer({
  storage,
  limits: {
    fileSize: 5 * 1024 * 1024, // 5 MB max per image
    files: 1,
  },
  fileFilter: (_req, file, cb) => {
    if (!allowedMimeToExt[file.mimetype]) {
      cb(new Error('Only JPG, PNG, and WEBP image files are allowed.'));
      return;
    }
    cb(null, true);
  },
});

// Upload a photo (leaders, events, news cover) — returns public relative URL `/uploads/<filename>`
router.post(
  '/image',
  requireAuth,
  requireRole('super_admin', 'admin', 'editor'),
  (req, res, next) => {
    upload.single('image')(req, res, (err: unknown) => {
      if (err) {
        if (err instanceof Error) {
          res.status(400).json({ error: err.message });
          return;
        }
        next(err);
        return;
      }
      if (!req.file) {
        res.status(400).json({ error: 'Please select an image file to upload.' });
        return;
      }
      res.status(201).json({
        url: `/uploads/${req.file.filename}`,
        filename: req.file.filename,
        size: req.file.size,
      });
    });
  }
);

// List uploaded gallery files for admin Media Library
router.get('/images', requireAuth, requireRole('super_admin', 'admin', 'editor'), (_req, res) => {
  const files = fs
    .readdirSync(env.uploadsDir)
    .filter((name) => /\.(jpe?g|png|webp)$/i.test(name))
    .map((name) => {
      const stat = fs.statSync(path.join(env.uploadsDir, name));
      return {
        filename: name,
        url: `/uploads/${name}`,
        size: stat.size,
        uploadedAt: stat.mtime.toISOString(),
      };
    })
    .sort((a, b) => b.uploadedAt.localeCompare(a.uploadedAt));

  res.json({ data: files });
});

export default router;
