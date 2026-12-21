import { Router } from 'express';
import { z } from 'zod';
import { getDb } from '../db/database.js';
import { requireAuth, requireRole } from '../middleware/auth.js';
import { validateBody } from '../middleware/errorHandler.js';

const router = Router();

const eventSchema = z.object({
  title: z.string().trim().min(4, 'Event title is required.').max(220),
  category: z.enum([
    'Union Meeting',
    'Awareness Program',
    'Welfare Initiative',
    'Community Activity',
    'Upcoming Event',
  ]),
  description: z.string().trim().min(10, 'Description is required.').max(5000),
  event_date: z.string().trim().max(40).nullable().optional(),
  schedule_label: z.string().trim().max(120).nullable().optional(),
  location: z.string().trim().max(250).nullable().optional(),
  status: z.enum(['upcoming', 'ongoing', 'completed']).optional().default('upcoming'),
  cover_image: z.string().trim().max(500).nullable().optional(),
  gallery_images: z.array(z.string().trim().max(500)).optional().default([]),
});

function formatEvent(row: Record<string, unknown>) {
  let gallery: string[] = [];
  if (typeof row.gallery_images === 'string') {
    try {
      const parsed = JSON.parse(row.gallery_images);
      if (Array.isArray(parsed)) gallery = parsed.filter((x) => typeof x === 'string');
    } catch {
      gallery = [];
    }
  }
  return { ...row, gallery_images: gallery };
}

router.get('/', (req, res) => {
  const db = getDb();
  const category = typeof req.query.category === 'string' ? req.query.category.trim() : '';
  const status = typeof req.query.status === 'string' ? req.query.status.trim() : '';
  const clauses: string[] = [];
  const params: (string | number | null)[] = [];

  if (category && category !== 'All') {
    clauses.push('category = ?');
    params.push(category);
  }
  if (status && ['upcoming', 'ongoing', 'completed'].includes(status)) {
    clauses.push('status = ?');
    params.push(status);
  }

  const where = clauses.length ? `WHERE ${clauses.join(' AND ')}` : '';
  const rows = db
    .prepare(`SELECT * FROM events ${where} ORDER BY CASE status WHEN 'ongoing' THEN 1 WHEN 'upcoming' THEN 2 ELSE 3 END, COALESCE(event_date, '9999-12-31') ASC, id DESC`)
    .all(...params);

  res.json({ data: rows.map(formatEvent) });
});

router.get('/:id', (req, res) => {
  const db = getDb();
  const id = Number(req.params.id);
  const row = db.prepare('SELECT * FROM events WHERE id = ?').get(id);
  if (!row) {
    res.status(404).json({ error: 'Event not found.' });
    return;
  }
  res.json({ data: formatEvent(row) });
});

router.post('/', requireAuth, requireRole('super_admin', 'admin', 'editor'), validateBody(eventSchema), (req, res) => {
  const data = req.body as z.infer<typeof eventSchema>;
  const db = getDb();

  const result = db
    .prepare(`
      INSERT INTO events (title, category, description, event_date, schedule_label, location, status, cover_image, gallery_images)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
    `)
    .run(
      data.title,
      data.category,
      data.description,
      data.event_date || null,
      data.schedule_label || null,
      data.location || null,
      data.status,
      data.cover_image || null,
      JSON.stringify(data.gallery_images || [])
    );

  const created = db.prepare('SELECT * FROM events WHERE id = ?').get(Number(result.lastInsertRowid))!;
  res.status(201).json({ data: formatEvent(created), message: 'Event created successfully.' });
});

router.put('/:id', requireAuth, requireRole('super_admin', 'admin', 'editor'), validateBody(eventSchema), (req, res) => {
  const db = getDb();
  const id = Number(req.params.id);
  const existing = db.prepare('SELECT id FROM events WHERE id = ?').get(id);
  if (!existing) {
    res.status(404).json({ error: 'Event not found.' });
    return;
  }
  const data = req.body as z.infer<typeof eventSchema>;

  db.prepare(`
    UPDATE events
    SET title = ?, category = ?, description = ?, event_date = ?, schedule_label = ?, location = ?, status = ?, cover_image = ?, gallery_images = ?, updated_at = datetime('now')
    WHERE id = ?
  `).run(
    data.title,
    data.category,
    data.description,
    data.event_date || null,
    data.schedule_label || null,
    data.location || null,
    data.status,
    data.cover_image || null,
    JSON.stringify(data.gallery_images || []),
    id
  );

  const updated = db.prepare('SELECT * FROM events WHERE id = ?').get(id)!;
  res.json({ data: formatEvent(updated), message: 'Event updated successfully.' });
});

router.delete('/:id', requireAuth, requireRole('super_admin', 'admin', 'editor'), (req, res) => {
  const db = getDb();
  const id = Number(req.params.id);
  const result = db.prepare('DELETE FROM events WHERE id = ?').run(id);
  if (result.changes === 0) {
    res.status(404).json({ error: 'Event not found.' });
    return;
  }
  res.json({ message: 'Event deleted successfully.' });
});

export default router;
