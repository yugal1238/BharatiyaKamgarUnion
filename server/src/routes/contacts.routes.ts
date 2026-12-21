import { Router } from 'express';
import { z } from 'zod';
import { getDb } from '../db/database.js';
import { requireAuth, requireRole } from '../middleware/auth.js';
import { validateBody } from '../middleware/errorHandler.js';
import { toCsv } from '../utils/csv.js';

const router = Router();
const mobileRegex = /^(\+91[\s-]?)?[6-9]\d{9}$/;

const contactSchema = z.object({
  name: z.string().trim().min(2, 'Name is required.').max(150),
  mobile: z
    .string()
    .trim()
    .refine((v) => mobileRegex.test(v.replace(/\s+/g, '')), 'Enter a valid 10-digit Indian mobile number.'),
  email: z.string().trim().email('Enter a valid email address.').max(200),
  subject: z.string().trim().min(3, 'Subject is required.').max(200),
  message: z.string().trim().min(10, 'Message must be at least 10 characters.').max(2500),
});

const updateContactSchema = z.object({
  status: z.enum(['new', 'in_progress', 'resolved']),
  admin_notes: z.string().trim().max(1500).optional().or(z.literal('')),
});

// Public contact form submission
router.post('/', validateBody(contactSchema), (req, res) => {
  const data = req.body as z.infer<typeof contactSchema>;
  const db = getDb();
  const cleanMobile = data.mobile.replace(/[\s-]/g, '');

  db.prepare(
    'INSERT INTO contacts (name, mobile, email, subject, message, status) VALUES (?, ?, ?, ?, ?, ?)'
  ).run(data.name, cleanMobile, data.email.toLowerCase(), data.subject, data.message, 'new');

  res.status(201).json({
    message: 'Thank you for contacting Bhartiya Kamgar Union. Your enquiry has been received.',
  });
});

// Admin CSV export
router.get('/export/csv', requireAuth, requireRole('super_admin', 'admin'), (_req, res) => {
  const db = getDb();
  const rows = db.prepare('SELECT * FROM contacts ORDER BY created_at DESC').all();
  const csv = toCsv(
    ['ID', 'Name', 'Mobile', 'Email', 'Subject', 'Message', 'Status', 'Admin Notes', 'Created At'],
    rows.map((r) => [
      r.id,
      r.name,
      r.mobile,
      r.email,
      r.subject,
      r.message,
      r.status,
      r.admin_notes ?? '',
      r.created_at,
    ])
  );
  res.setHeader('Content-Type', 'text/csv; charset=utf-8');
  res.setHeader('Content-Disposition', 'attachment; filename="bku-contact-enquiries.csv"');
  res.send(csv);
});

// Admin list with search & filter
router.get('/', requireAuth, requireRole('super_admin', 'admin'), (req, res) => {
  const db = getDb();
  const page = Math.max(1, Number(req.query.page) || 1);
  const limit = Math.min(100, Math.max(1, Number(req.query.limit) || 10));
  const offset = (page - 1) * limit;
  const status = typeof req.query.status === 'string' ? req.query.status.trim() : '';
  const search = typeof req.query.search === 'string' ? req.query.search.trim() : '';

  const clauses: string[] = [];
  const params: (string | number | null)[] = [];

  if (status && ['new', 'in_progress', 'resolved'].includes(status)) {
    clauses.push('status = ?');
    params.push(status);
  }
  if (search) {
    const like = `%${search}%`;
    clauses.push('(name LIKE ? OR mobile LIKE ? OR email LIKE ? OR subject LIKE ?)');
    params.push(like, like, like, like);
  }

  const where = clauses.length ? `WHERE ${clauses.join(' AND ')}` : '';
  const total = (db.prepare(`SELECT COUNT(*) as count FROM contacts ${where}`).get(...params) as { count: number })
    .count;
  const data = db
    .prepare(`SELECT * FROM contacts ${where} ORDER BY created_at DESC LIMIT ? OFFSET ?`)
    .all(...params, limit, offset);

  res.json({
    data,
    pagination: { page, limit, total, totalPages: Math.max(1, Math.ceil(total / limit)) },
  });
});

router.patch('/:id', requireAuth, requireRole('super_admin', 'admin'), validateBody(updateContactSchema), (req, res) => {
  const db = getDb();
  const id = Number(req.params.id);
  const { status, admin_notes } = req.body as z.infer<typeof updateContactSchema>;
  const existing = db.prepare('SELECT id FROM contacts WHERE id = ?').get(id);
  if (!existing) {
    res.status(404).json({ error: 'Enquiry not found.' });
    return;
  }

  db.prepare("UPDATE contacts SET status = ?, admin_notes = ?, updated_at = datetime('now') WHERE id = ?").run(
    status,
    admin_notes ?? null,
    id
  );
  const updated = db.prepare('SELECT * FROM contacts WHERE id = ?').get(id);
  res.json({ data: updated, message: 'Enquiry updated.' });
});

router.delete('/:id', requireAuth, requireRole('super_admin', 'admin'), (req, res) => {
  const db = getDb();
  const id = Number(req.params.id);
  const result = db.prepare('DELETE FROM contacts WHERE id = ?').run(id);
  if (result.changes === 0) {
    res.status(404).json({ error: 'Enquiry not found.' });
    return;
  }
  res.json({ message: 'Enquiry deleted.' });
});

export default router;
