import { Router } from 'express';
import { z } from 'zod';
import { getDb } from '../db/database.js';
import { requireAuth, requireRole } from '../middleware/auth.js';
import { validateBody } from '../middleware/errorHandler.js';
import { hashPassword, signAuthToken, verifyPassword, type AdminRole } from '../utils/security.js';

const router = Router();

const loginSchema = z.object({
  email: z.string().trim().email('Enter a valid email address.'),
  password: z.string().min(1, 'Password is required.'),
});

const changePasswordSchema = z.object({
  currentPassword: z.string().min(1, 'Current password is required.'),
  newPassword: z.string().min(8, 'New password must be at least 8 characters.'),
});

const createUserSchema = z.object({
  name: z.string().trim().min(2, 'Name is required.').max(120),
  email: z.string().trim().email('Valid email is required.'),
  password: z.string().min(8, 'Password must be at least 8 characters.'),
  role: z.enum(['admin', 'editor']),
});

router.post('/login', validateBody(loginSchema), async (req, res) => {
  const { email, password } = req.body as z.infer<typeof loginSchema>;
  const db = getDb();
  const user = db
    .prepare('SELECT id, name, email, password_hash, role FROM users WHERE LOWER(email) = LOWER(?)')
    .get(email) as
    | { id: number; name: string; email: string; password_hash: string; role: AdminRole }
    | undefined;

  if (!user) {
    res.status(401).json({ error: 'Invalid email or password.' });
    return;
  }

  const valid = await verifyPassword(password, user.password_hash);
  if (!valid) {
    res.status(401).json({ error: 'Invalid email or password.' });
    return;
  }

  const token = signAuthToken({
    sub: user.id,
    name: user.name,
    email: user.email,
    role: user.role,
  });

  res.json({
    token,
    user: {
      id: user.id,
      name: user.name,
      email: user.email,
      role: user.role,
    },
  });
});

router.get('/me', requireAuth, (req, res) => {
  res.json({
    user: {
      id: req.user!.sub,
      name: req.user!.name,
      email: req.user!.email,
      role: req.user!.role,
    },
  });
});

router.post('/change-password', requireAuth, validateBody(changePasswordSchema), async (req, res) => {
  const { currentPassword, newPassword } = req.body as z.infer<typeof changePasswordSchema>;
  const db = getDb();
  const user = db
    .prepare('SELECT id, password_hash FROM users WHERE id = ?')
    .get(req.user!.sub) as { id: number; password_hash: string } | undefined;

  if (!user) {
    res.status(404).json({ error: 'User not found.' });
    return;
  }

  const ok = await verifyPassword(currentPassword, user.password_hash);
  if (!ok) {
    res.status(400).json({ error: 'Current password is incorrect.' });
    return;
  }

  const newHash = await hashPassword(newPassword);
  db.prepare("UPDATE users SET password_hash = ?, updated_at = datetime('now') WHERE id = ?").run(
    newHash,
    user.id
  );

  res.json({ message: 'Password updated successfully.' });
});

router.get('/users', requireAuth, requireRole('super_admin'), (_req, res) => {
  const db = getDb();
  const users = db
    .prepare('SELECT id, name, email, role, created_at FROM users ORDER BY id ASC')
    .all();
  res.json({ data: users });
});

router.post('/users', requireAuth, requireRole('super_admin'), validateBody(createUserSchema), async (req, res) => {
  const { name, email, password, role } = req.body as z.infer<typeof createUserSchema>;
  const db = getDb();
  const existing = db.prepare('SELECT id FROM users WHERE LOWER(email) = LOWER(?)').get(email);
  if (existing) {
    res.status(409).json({ error: 'An account with this email already exists.' });
    return;
  }

  const hash = await hashPassword(password);
  const result = db
    .prepare('INSERT INTO users (name, email, password_hash, role) VALUES (?, ?, ?, ?)')
    .run(name, email.toLowerCase(), hash, role);

  res.status(201).json({
    data: { id: Number(result.lastInsertRowid), name, email: email.toLowerCase(), role },
    message: 'Admin user created successfully.',
  });
});

export default router;
