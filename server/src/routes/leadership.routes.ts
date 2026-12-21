import { Router } from 'express';
import { z } from 'zod';
import { getDb } from '../db/database.js';
import { requireAuth, requireRole } from '../middleware/auth.js';
import { validateBody } from '../middleware/errorHandler.js';

const router = Router();

const photoSchema = z.object({
  photo_url: z.string().trim().max(500).nullable(),
});

// Public endpoint: returns official leadership names, roles, and uploaded photo URLs (if added)
router.get('/', (_req, res) => {
  const db = getDb();
  const rows = db.prepare('SELECT * FROM leadership ORDER BY display_order ASC, id ASC').all();
  res.json({ data: rows });
});

// Admin endpoint: attach or remove a leader's photograph URL afterwards
router.patch(
  '/:id/photo',
  requireAuth,
  requireRole('super_admin', 'admin', 'editor'),
  validateBody(photoSchema),
  (req, res) => {
    const db = getDb();
    const id = Number(req.params.id);
    const { photo_url } = req.body as z.infer<typeof photoSchema>;

    const existing = db.prepare('SELECT id FROM leadership WHERE id = ?').get(id);
    if (!existing) {
      res.status(404).json({ error: 'Leadership profile not found.' });
      return;
    }

    db.prepare("UPDATE leadership SET photo_url = ?, updated_at = datetime('now') WHERE id = ?").run(
      photo_url || null,
      id
    );
    const updated = db.prepare('SELECT * FROM leadership WHERE id = ?').get(id);
    res.json({ data: updated, message: photo_url ? 'Leader photo updated.' : 'Leader photo removed.' });
  }
);

export default router;
