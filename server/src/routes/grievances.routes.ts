import { Router } from 'express';
import { z } from 'zod';
import { generateRefCode, getDb } from '../db/database.js';
import { requireAuth, requireRole } from '../middleware/auth.js';
import { validateBody } from '../middleware/errorHandler.js';

const router = Router();
const mobileRegex = /^(\+91[\s-]?)?[6-9]\d{9}$/;

const grievanceSchema = z.object({
  full_name: z.string().trim().min(2, 'Full name is required.').max(150),
  mobile: z
    .string()
    .trim()
    .refine((v) => mobileRegex.test(v.replace(/\s+/g, '')), 'Enter a valid 10-digit Indian mobile number.'),
  email: z.string().trim().email('Enter a valid email address.').optional().or(z.literal('')),
  company: z.string().trim().max(200).optional().or(z.literal('')),
  category: z.enum([
    'Unpaid or Delayed Wages',
    'Workplace Safety Concern',
    'Working Hours / Overtime Issue',
    'Unfair Termination / Dispute',
    'Harassment or Discrimination',
    'Social Security / Benefits',
    'Other',
  ]),
  description: z.string().trim().min(10, 'Please describe the grievance in at least 10 characters.').max(2500),
});

const updateGrievanceSchema = z.object({
  status: z.enum(['open', 'in_review', 'resolved', 'closed']),
  admin_notes: z.string().trim().max(1500).optional().or(z.literal('')),
});

// Public confidential grievance submission
router.post('/', validateBody(grievanceSchema), (req, res) => {
  const data = req.body as z.infer<typeof grievanceSchema>;
  const db = getDb();
  const refCode = generateRefCode('BKU-G');
  const cleanMobile = data.mobile.replace(/[\s-]/g, '');

  db.prepare(`
    INSERT INTO grievances (reference_code, full_name, mobile, email, company, category, description, status)
    VALUES (?, ?, ?, ?, ?, ?, ?, 'open')
  `).run(refCode, data.full_name, cleanMobile, data.email || null, data.company || null, data.category, data.description);

  res.status(201).json({
    reference_code: refCode,
    message: 'Your grievance has been recorded confidentially. Authorized representatives will review it.',
  });
});

// Admin list
router.get('/', requireAuth, requireRole('super_admin', 'admin'), (req, res) => {
  const db = getDb();
  const status = typeof req.query.status === 'string' ? req.query.status.trim() : '';
  const clauses: string[] = [];
  const params: (string | number | null)[] = [];

  if (status && ['open', 'in_review', 'resolved', 'closed'].includes(status)) {
    clauses.push('status = ?');
    params.push(status);
  }
  const where = clauses.length ? `WHERE ${clauses.join(' AND ')}` : '';
  const rows = db.prepare(`SELECT * FROM grievances ${where} ORDER BY created_at DESC`).all(...params);
  res.json({ data: rows });
});

router.patch('/:id', requireAuth, requireRole('super_admin', 'admin'), validateBody(updateGrievanceSchema), (req, res) => {
  const db = getDb();
  const id = Number(req.params.id);
  const { status, admin_notes } = req.body as z.infer<typeof updateGrievanceSchema>;
  const existing = db.prepare('SELECT id FROM grievances WHERE id = ?').get(id);
  if (!existing) {
    res.status(404).json({ error: 'Grievance record not found.' });
    return;
  }

  db.prepare("UPDATE grievances SET status = ?, admin_notes = ?, updated_at = datetime('now') WHERE id = ?").run(
    status,
    admin_notes ?? null,
    id
  );
  const updated = db.prepare('SELECT * FROM grievances WHERE id = ?').get(id);
  res.json({ data: updated, message: 'Grievance status updated.' });
});

router.delete('/:id', requireAuth, requireRole('super_admin', 'admin'), (req, res) => {
  const db = getDb();
  const id = Number(req.params.id);
  const result = db.prepare('DELETE FROM grievances WHERE id = ?').run(id);
  if (result.changes === 0) {
    res.status(404).json({ error: 'Grievance record not found.' });
    return;
  }
  res.json({ message: 'Grievance deleted.' });
});

export default router;
