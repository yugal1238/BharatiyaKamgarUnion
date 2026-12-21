import { Router } from 'express';
import { getDb } from '../db/database.js';
import { requireAuth, requireRole } from '../middleware/auth.js';

const router = Router();

router.get('/overview', requireAuth, requireRole('super_admin', 'admin', 'editor'), (_req, res) => {
  const db = getDb();

  const totalMemberships = (db.prepare('SELECT COUNT(*) as c FROM memberships').get() as { c: number }).c;
  const pendingMemberships = (
    db.prepare("SELECT COUNT(*) as c FROM memberships WHERE status = 'pending'").get() as { c: number }
  ).c;
  const approvedMemberships = (
    db.prepare("SELECT COUNT(*) as c FROM memberships WHERE status = 'approved'").get() as { c: number }
  ).c;
  const rejectedMemberships = (
    db.prepare("SELECT COUNT(*) as c FROM memberships WHERE status = 'rejected'").get() as { c: number }
  ).c;

  const totalNews = (db.prepare('SELECT COUNT(*) as c FROM news').get() as { c: number }).c;
  const publishedNews = (db.prepare('SELECT COUNT(*) as c FROM news WHERE published = 1').get() as { c: number }).c;
  const totalEvents = (db.prepare('SELECT COUNT(*) as c FROM events').get() as { c: number }).c;
  const upcomingEvents = (
    db.prepare("SELECT COUNT(*) as c FROM events WHERE status = 'upcoming'").get() as { c: number }
  ).c;

  const totalContacts = (db.prepare('SELECT COUNT(*) as c FROM contacts').get() as { c: number }).c;
  const newContacts = (db.prepare("SELECT COUNT(*) as c FROM contacts WHERE status = 'new'").get() as { c: number }).c;

  const totalGrievances = (db.prepare('SELECT COUNT(*) as c FROM grievances').get() as { c: number }).c;
  const openGrievances = (
    db.prepare("SELECT COUNT(*) as c FROM grievances WHERE status IN ('open', 'in_review')").get() as { c: number }
  ).c;

  const recentMemberships =
    reqCanViewPrivate(_req.user!.role)
      ? db
          .prepare(
            'SELECT id, reference_code, full_name, occupation, company, category, status, created_at FROM memberships ORDER BY created_at DESC LIMIT 5'
          )
          .all()
      : [];

  const recentContacts =
    reqCanViewPrivate(_req.user!.role)
      ? db
          .prepare('SELECT id, name, subject, status, created_at FROM contacts ORDER BY created_at DESC LIMIT 5')
          .all()
      : [];

  res.json({
    stats: {
      totalMemberships,
      pendingMemberships,
      approvedMemberships,
      rejectedMemberships,
      totalNews,
      publishedNews,
      totalEvents,
      upcomingEvents,
      totalContacts,
      newContacts,
      totalGrievances,
      openGrievances,
    },
    recentMemberships,
    recentContacts,
  });
});

function reqCanViewPrivate(role: string): boolean {
  return role === 'super_admin' || role === 'admin';
}

export default router;
