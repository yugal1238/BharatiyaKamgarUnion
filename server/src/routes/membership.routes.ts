import { Router } from 'express';
import { z } from 'zod';
import { generateRefCode, getDb } from '../db/database.js';
import { requireAuth, requireRole } from '../middleware/auth.js';
import { validateBody } from '../middleware/errorHandler.js';
import { toCsv } from '../utils/csv.js';

const router = Router();

const mobileRegex = /^(\+91[\s-]?)?[6-9]\d{9}$/;

const membershipSchema = z.object({
  full_name: z.string().trim().min(2, 'Full name must be at least 2 characters.').max(150),
  mobile: z
    .string()
    .trim()
    .refine((v) => mobileRegex.test(v.replace(/\s+/g, '')), 'Enter a valid 10-digit Indian mobile number.'),
  email: z.string().trim().email('Enter a valid email address.').max(200),
  date_of_birth: z
    .string()
    .trim()
    .regex(/^\d{4}-\d{2}-\d{2}$/, 'Enter a valid date of birth (YYYY-MM-DD).')
    .refine((val) => {
      const dob = new Date(val);
      if (Number.isNaN(dob.getTime())) return false;
      const now = new Date();
      let age = now.getFullYear() - dob.getFullYear();
      const m = now.getMonth() - dob.getMonth();
      if (m < 0 || (m === 0 && now.getDate() < dob.getDate())) age--;
      return age >= 14 && age <= 100;
    }, 'Applicant age must be between 14 and 100 years.'),
  gender: z.string().trim().max(40).optional().or(z.literal('')),
  address: z.string().trim().min(5, 'Residential address is required.').max(500),
  occupation: z.string().trim().min(2, 'Occupation is required.').max(150),
  designation: z.string().trim().min(2, 'Designation is required.').max(150),
  salary: z.coerce.number().finite().min(0, 'Salary must be zero or greater').max(1000000000),
  company: z.string().trim().min(2, 'Company / Organization name is required.').max(200),
  work_location: z.string().trim().min(2, 'Work location is required.').max(200),
  category: z.enum([
    'Industrial / Factory Worker',
    'Contract / Casual Worker',
    'Transport / Logistics Worker',
    'Construction Worker',
    'Service / Office Employee',
    'Self-Employed / Gig Worker',
    'Other',
  ]),
  message: z.string().trim().max(1000).optional().or(z.literal('')),
});

const updateStatusSchema = z.object({
  status: z.enum(['pending', 'approved', 'rejected']),
  admin_notes: z.string().trim().max(1000).optional().or(z.literal('')),
});

// Public endpoint: submit a membership application (private data is NEVER returned publicly)
router.post('/', validateBody(membershipSchema), (req, res) => {
  const data = req.body as z.infer<typeof membershipSchema>;
  const db = getDb();
  const refCode = generateRefCode('BKU-M');
  const cleanMobile = data.mobile.replace(/[\s-]/g, '');

  db.prepare(`
    INSERT INTO memberships (
      reference_code, full_name, mobile, email, date_of_birth, gender,
      address, occupation, designation, salary, company, work_location, category, message, status
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'pending')
  `).run(
    refCode,
    data.full_name,
    cleanMobile,
    data.email.toLowerCase(),
    data.date_of_birth,
    data.gender || null,
    data.address,
    data.occupation,
    data.designation,
    data.salary,
    data.company,
    data.work_location,
    data.category,
    data.message || null
  );

  res.status(201).json({
    reference_code: refCode,
    message: 'Your membership application has been submitted successfully and is pending review.',
  });
});

// Admin endpoints (protected with RBAC)
router.get('/export/csv', requireAuth, requireRole('super_admin', 'admin'), (req, res) => {
  const db = getDb();
  const status = typeof req.query.status === 'string' ? req.query.status.trim() : '';
  const clauses: string[] = [];
  const params: (string | number | null)[] = [];

  if (status && ['pending', 'approved', 'rejected'].includes(status)) {
    clauses.push('status = ?');
    params.push(status);
  }

  const where = clauses.length ? `WHERE ${clauses.join(' AND ')}` : '';
  const rows = db
    .prepare(`SELECT * FROM memberships ${where} ORDER BY created_at DESC`)
    .all(...params);

  const csv = toCsv(
    [
      'Reference Code',
      'Full Name',
      'Mobile',
      'Email',
      'Date of Birth',
      'Gender',
      'Address',
      'Occupation',
      'Designation',
      'Monthly Salary (INR)',
      'Company',
      'Work Location',
      'Category',
      'Status',
      'Message',
      'Admin Notes',
      'Submitted At',
    ],
    rows.map((r) => [
      r.reference_code,
      r.full_name,
      r.mobile,
      r.email,
      r.date_of_birth,
      r.gender ?? '',
      r.address,
      r.occupation,
      r.designation ?? '',
      r.salary ?? '',
      r.company,
      r.work_location,
      r.category,
      r.status,
      r.message ?? '',
      r.admin_notes ?? '',
      r.created_at,
    ])
  );

  res.setHeader('Content-Type', 'text/csv; charset=utf-8');
  res.setHeader('Content-Disposition', 'attachment; filename="bku-memberships.csv"');
  res.send(csv);
});

router.get('/', requireAuth, requireRole('super_admin', 'admin'), (req, res) => {
  const db = getDb();
  const page = Math.max(1, Number(req.query.page) || 1);
  const limit = Math.min(100, Math.max(1, Number(req.query.limit) || 10));
  const offset = (page - 1) * limit;
  const search = typeof req.query.search === 'string' ? req.query.search.trim() : '';
  const status = typeof req.query.status === 'string' ? req.query.status.trim() : '';
  const category = typeof req.query.category === 'string' ? req.query.category.trim() : '';

  const clauses: string[] = [];
  const params: (string | number | null)[] = [];

  if (status && ['pending', 'approved', 'rejected'].includes(status)) {
    clauses.push('status = ?');
    params.push(status);
  }
  if (category) {
    clauses.push('category = ?');
    params.push(category);
  }
  if (search) {
    const like = `%${search}%`;
    clauses.push(
      '(full_name LIKE ? OR mobile LIKE ? OR email LIKE ? OR company LIKE ? OR reference_code LIKE ? OR work_location LIKE ? OR designation LIKE ?)'
    );
    params.push(like, like, like, like, like, like, like);
  }

  const where = clauses.length ? `WHERE ${clauses.join(' AND ')}` : '';
  const total = (db.prepare(`SELECT COUNT(*) as count FROM memberships ${where}`).get(...params) as { count: number })
    .count;

  const data = db
    .prepare(`SELECT * FROM memberships ${where} ORDER BY created_at DESC LIMIT ? OFFSET ?`)
    .all(...params, limit, offset);

  res.json({
    data,
    pagination: {
      page,
      limit,
      total,
      totalPages: Math.max(1, Math.ceil(total / limit)),
    },
  });
});

router.get('/:id', requireAuth, requireRole('super_admin', 'admin'), (req, res) => {
  const db = getDb();
  const id = Number(req.params.id);
  const record = db.prepare('SELECT * FROM memberships WHERE id = ?').get(id);
  if (!record) {
    res.status(404).json({ error: 'Membership application not found.' });
    return;
  }
  res.json({ data: record });
});

router.patch(
  '/:id/status',
  requireAuth,
  requireRole('super_admin', 'admin'),
  validateBody(updateStatusSchema),
  (req, res) => {
    const db = getDb();
    const id = Number(req.params.id);
    const { status, admin_notes } = req.body as z.infer<typeof updateStatusSchema>;
    const existing = db.prepare('SELECT id FROM memberships WHERE id = ?').get(id);
    if (!existing) {
      res.status(404).json({ error: 'Membership application not found.' });
      return;
    }

    db.prepare(`
      UPDATE memberships
      SET status = ?, admin_notes = ?, reviewed_by = ?, reviewed_at = datetime('now'), updated_at = datetime('now')
      WHERE id = ?
    `).run(status, admin_notes ?? null, req.user!.sub, id);

    const updated = db.prepare('SELECT * FROM memberships WHERE id = ?').get(id);
    res.json({ data: updated, message: `Application marked as ${status}.` });
  }
);

router.delete('/:id', requireAuth, requireRole('super_admin', 'admin'), (req, res) => {
  const db = getDb();
  const id = Number(req.params.id);
  const result = db.prepare('DELETE FROM memberships WHERE id = ?').run(id);
  if (result.changes === 0) {
    res.status(404).json({ error: 'Membership application not found.' });
    return;
  }
  res.json({ message: 'Membership application deleted.' });
});

export default router;
