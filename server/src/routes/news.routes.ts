import { Router } from 'express';
import { z } from 'zod';
import { getDb } from '../db/database.js';
import { requireAuth, requireRole } from '../middleware/auth.js';
import { validateBody } from '../middleware/errorHandler.js';

const router = Router();

function makeSlug(title: string): string {
  const base = title
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, '')
    .trim()
    .replace(/\s+/g, '-')
    .slice(0, 70);
  const suffix = Math.floor(1000 + Math.random() * 9000);
  return `${base || 'notice'}-${suffix}`;
}

const newsSchema = z.object({
  title: z.string().trim().min(4, 'Title must be at least 4 characters.').max(220),
  category: z.enum(['Announcements', 'Updates', 'Awareness', 'Notices', 'Press Releases']),
  excerpt: z.string().trim().min(10, 'Excerpt must be at least 10 characters.').max(400),
  content: z.string().trim().min(20, 'Article content must be at least 20 characters.').max(15000),
  cover_image: z.string().trim().max(500).nullable().optional(),
  published: z.boolean().optional().default(true),
  is_pinned: z.boolean().optional().default(false),
});

// Public list with search & category filter
router.get('/', (req, res) => {
  const db = getDb();
  const category = typeof req.query.category === 'string' ? req.query.category.trim() : '';
  const search = typeof req.query.search === 'string' ? req.query.search.trim() : '';
  const limit = Math.min(50, Math.max(1, Number(req.query.limit) || 20));
  const includeDrafts = req.query.all === '1';

  const clauses: string[] = [];
  const params: (string | number | null)[] = [];

  if (!includeDrafts) {
    clauses.push('published = 1');
  }
  if (category && category !== 'All') {
    clauses.push('category = ?');
    params.push(category);
  }
  if (search) {
    const like = `%${search}%`;
    clauses.push('(title LIKE ? OR excerpt LIKE ? OR content LIKE ?)');
    params.push(like, like, like);
  }

  const where = clauses.length ? `WHERE ${clauses.join(' AND ')}` : '';
  const rows = db
    .prepare(`SELECT * FROM news ${where} ORDER BY is_pinned DESC, published_at DESC, id DESC LIMIT ?`)
    .all(...params, limit);

  res.json({
    data: rows.map((r) => ({ ...r, published: Boolean(r.published), is_pinned: Boolean(r.is_pinned) })),
  });
});

// Admin list (includes drafts)
router.get('/admin/all', requireAuth, requireRole('super_admin', 'admin', 'editor'), (_req, res) => {
  const db = getDb();
  const rows = db.prepare('SELECT * FROM news ORDER BY is_pinned DESC, created_at DESC').all();
  res.json({
    data: rows.map((r) => ({ ...r, published: Boolean(r.published), is_pinned: Boolean(r.is_pinned) })),
  });
});

router.get('/:id', (req, res) => {
  const db = getDb();
  const id = Number(req.params.id);
  const row = Number.isInteger(id)
    ? db.prepare('SELECT * FROM news WHERE id = ? AND published = 1').get(id)
    : db.prepare('SELECT * FROM news WHERE slug = ? AND published = 1').get(req.params.id);

  if (!row) {
    res.status(404).json({ error: 'Article not found.' });
    return;
  }
  res.json({ data: { ...row, published: Boolean(row.published), is_pinned: Boolean(row.is_pinned) } });
});

router.post('/', requireAuth, requireRole('super_admin', 'admin', 'editor'), validateBody(newsSchema), (req, res) => {
  const data = req.body as z.infer<typeof newsSchema>;
  const db = getDb();
  const slug = makeSlug(data.title);

  const result = db
    .prepare(`
      INSERT INTO news (title, slug, category, excerpt, content, cover_image, published, is_pinned, author_id)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
    `)
    .run(
      data.title,
      slug,
      data.category,
      data.excerpt,
      data.content,
      data.cover_image || null,
      data.published ? 1 : 0,
      data.is_pinned ? 1 : 0,
      req.user!.sub
    );

  const created = db.prepare('SELECT * FROM news WHERE id = ?').get(Number(result.lastInsertRowid))!;
  res.status(201).json({
    data: { ...created, published: Boolean(created.published), is_pinned: Boolean(created.is_pinned) },
    message: 'News article created.',
  });
});

router.put('/:id', requireAuth, requireRole('super_admin', 'admin', 'editor'), validateBody(newsSchema), (req, res) => {
  const db = getDb();
  const id = Number(req.params.id);
  const existing = db.prepare('SELECT id FROM news WHERE id = ?').get(id);
  if (!existing) {
    res.status(404).json({ error: 'Article not found.' });
    return;
  }
  const data = req.body as z.infer<typeof newsSchema>;

  db.prepare(`
    UPDATE news
    SET title = ?, category = ?, excerpt = ?, content = ?, cover_image = ?, published = ?, is_pinned = ?, updated_at = datetime('now')
    WHERE id = ?
  `).run(
    data.title,
    data.category,
    data.excerpt,
    data.content,
    data.cover_image || null,
    data.published ? 1 : 0,
    data.is_pinned ? 1 : 0,
    id
  );

  const updated = db.prepare('SELECT * FROM news WHERE id = ?').get(id)!;
  res.json({
    data: { ...updated, published: Boolean(updated.published), is_pinned: Boolean(updated.is_pinned) },
    message: 'News article updated.',
  });
});

router.delete('/:id', requireAuth, requireRole('super_admin', 'admin', 'editor'), (req, res) => {
  const db = getDb();
  const id = Number(req.params.id);
  const result = db.prepare('DELETE FROM news WHERE id = ?').run(id);
  if (result.changes === 0) {
    res.status(404).json({ error: 'Article not found.' });
    return;
  }
  res.json({ message: 'News article deleted.' });
});

export default router;
