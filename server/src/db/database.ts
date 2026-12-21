import fs from 'node:fs';
import path from 'node:path';
import { DatabaseSync } from 'node:sqlite';
import { env } from '../config/env.js';
import { hashPassword } from '../utils/security.js';

let dbInstance: DatabaseSync | null = null;

export function getDb(): DatabaseSync {
  if (!dbInstance) {
    throw new Error('Database has not been initialized yet.');
  }
  return dbInstance;
}

export async function initDatabase(): Promise<DatabaseSync> {
  if (dbInstance) return dbInstance;

  fs.mkdirSync(path.dirname(env.databasePath), { recursive: true });
  fs.mkdirSync(env.uploadsDir, { recursive: true });

  const db = new DatabaseSync(env.databasePath);
  db.exec('PRAGMA journal_mode = WAL;');
  db.exec('PRAGMA foreign_keys = ON;');

  // Create tables
  db.exec(`
    CREATE TABLE IF NOT EXISTS users (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      email TEXT NOT NULL UNIQUE,
      password_hash TEXT NOT NULL,
      role TEXT NOT NULL DEFAULT 'admin' CHECK (role IN ('super_admin', 'admin', 'editor')),
      created_at TEXT NOT NULL DEFAULT (datetime('now')),
      updated_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS leadership (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      role TEXT NOT NULL,
      initials TEXT NOT NULL,
      display_order INTEGER NOT NULL DEFAULT 0,
      photo_url TEXT,
      updated_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS memberships (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      reference_code TEXT NOT NULL UNIQUE,
      full_name TEXT NOT NULL,
      mobile TEXT NOT NULL,
      email TEXT NOT NULL,
      date_of_birth TEXT NOT NULL,
      gender TEXT,
      address TEXT NOT NULL,
      occupation TEXT NOT NULL,
      designation TEXT,
      salary REAL,
      company TEXT NOT NULL,
      work_location TEXT NOT NULL,
      category TEXT NOT NULL,
      message TEXT,
      status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'approved', 'rejected')),
      admin_notes TEXT,
      reviewed_by INTEGER,
      reviewed_at TEXT,
      created_at TEXT NOT NULL DEFAULT (datetime('now')),
      updated_at TEXT NOT NULL DEFAULT (datetime('now')),
      FOREIGN KEY (reviewed_by) REFERENCES users(id) ON DELETE SET NULL
    );

    CREATE INDEX IF NOT EXISTS idx_memberships_status ON memberships(status);
    CREATE INDEX IF NOT EXISTS idx_memberships_created ON memberships(created_at DESC);

    CREATE TABLE IF NOT EXISTS grievances (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      reference_code TEXT NOT NULL UNIQUE,
      full_name TEXT NOT NULL,
      mobile TEXT NOT NULL,
      email TEXT,
      company TEXT,
      category TEXT NOT NULL,
      description TEXT NOT NULL,
      status TEXT NOT NULL DEFAULT 'open' CHECK (status IN ('open', 'in_review', 'resolved', 'closed')),
      admin_notes TEXT,
      created_at TEXT NOT NULL DEFAULT (datetime('now')),
      updated_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS news (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      title TEXT NOT NULL,
      slug TEXT NOT NULL UNIQUE,
      category TEXT NOT NULL,
      excerpt TEXT NOT NULL,
      content TEXT NOT NULL,
      cover_image TEXT,
      published INTEGER NOT NULL DEFAULT 1,
      is_pinned INTEGER NOT NULL DEFAULT 0,
      author_id INTEGER,
      published_at TEXT NOT NULL DEFAULT (datetime('now')),
      created_at TEXT NOT NULL DEFAULT (datetime('now')),
      updated_at TEXT NOT NULL DEFAULT (datetime('now')),
      FOREIGN KEY (author_id) REFERENCES users(id) ON DELETE SET NULL
    );

    CREATE INDEX IF NOT EXISTS idx_news_category ON news(category);
    CREATE INDEX IF NOT EXISTS idx_news_published ON news(published);

    CREATE TABLE IF NOT EXISTS events (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      title TEXT NOT NULL,
      category TEXT NOT NULL,
      description TEXT NOT NULL,
      event_date TEXT,
      schedule_label TEXT,
      location TEXT,
      status TEXT NOT NULL DEFAULT 'upcoming' CHECK (status IN ('upcoming', 'ongoing', 'completed')),
      cover_image TEXT,
      gallery_images TEXT NOT NULL DEFAULT '[]',
      created_at TEXT NOT NULL DEFAULT (datetime('now')),
      updated_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS contacts (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      mobile TEXT NOT NULL,
      email TEXT NOT NULL,
      subject TEXT NOT NULL,
      message TEXT NOT NULL,
      status TEXT NOT NULL DEFAULT 'new' CHECK (status IN ('new', 'in_progress', 'resolved')),
      admin_notes TEXT,
      created_at TEXT NOT NULL DEFAULT (datetime('now')),
      updated_at TEXT NOT NULL DEFAULT (datetime('now'))
    );
  `);

  const membershipColumns = db
    .prepare('PRAGMA table_info(memberships)')
    .all()
    .map((column) => String((column as { name: string }).name));
  if (!membershipColumns.includes('designation')) {
    db.exec('ALTER TABLE memberships ADD COLUMN designation TEXT');
  }
  if (!membershipColumns.includes('salary')) {
    db.exec('ALTER TABLE memberships ADD COLUMN salary REAL');
  }

  dbInstance = db;
  await seedInitialData(db);
  return db;
}

async function seedInitialData(db: DatabaseSync): Promise<void> {
  // 1. Seed official leadership team (accurate names & roles only; no invented bios/photos)
  const leaderCount = (db.prepare('SELECT COUNT(*) as count FROM leadership').get() as { count: number }).count;
  if (leaderCount === 0) {
    const insertLeader = db.prepare(
      'INSERT INTO leadership (name, role, initials, display_order, photo_url) VALUES (?, ?, ?, ?, NULL)'
    );
    const leaders = [
      ['Late.Ulhas Yogendra Mhatre', 'Founder', 'UM', 1],
      ['Vrushali Ulhas Mhatre', 'President', 'VM', 2],
      ['Ayush Bhimjiyani', 'Vice President', 'AB', 3],
      ['Urmila Ulhas Mhatre', 'Treasurer', 'UM', 4],
      ['Yogita Ulhas Mhatre', 'General Secretary', 'YM', 5],
      ['Vicky Chavan', 'Mumbai District President', 'VC', 6],
      ['Buddhpriya Dhondiram Pagare', 'Dhule District President', 'BP', 7],
      ['Dr. Jaychand Kasliwal', 'Maharashtra Working President', 'JK', 8],
    ];
    for (const [name, role, initials, order] of leaders) {
      insertLeader.run(name, role, initials, order);
    }
  }

  db.prepare(`
    UPDATE leadership
    SET name = ?, photo_url = ?, updated_at = datetime('now')
    WHERE name = ? AND NOT EXISTS (SELECT 1 FROM leadership WHERE name = ?)
  `).run(
    'Vicky Chavan',
    '/uploads/vicky-chavan-committee.png',
    'Viki Chavan',
    'Vicky Chavan'
  );

  db.prepare(`
    INSERT INTO leadership (name, role, initials, display_order, photo_url)
    SELECT ?, ?, ?, ?, ?
    WHERE NOT EXISTS (SELECT 1 FROM leadership WHERE name = ?)
  `).run(
    'Vicky Chavan',
    'Mumbai District President',
    'VC',
    6,
    '/uploads/vicky-chavan-committee.png',
    'Vicky Chavan'
  );

  db.prepare(`
    INSERT INTO leadership (name, role, initials, display_order, photo_url)
    SELECT ?, ?, ?, ?, ?
    WHERE NOT EXISTS (SELECT 1 FROM leadership WHERE name = ?)
  `).run(
    'Buddhpriya Dhondiram Pagare',
    'Dhule District President',
    'BP',
    7,
    '/uploads/buddhpriya-pagare.png',
    'Buddhpriya Dhondiram Pagare'
  );

  db.prepare(`
    INSERT INTO leadership (name, role, initials, display_order, photo_url)
    SELECT ?, ?, ?, ?, ?
    WHERE NOT EXISTS (SELECT 1 FROM leadership WHERE name = ?)
  `).run(
    'Dr. Jaychand Kasliwal',
    'Maharashtra Working President',
    'JK',
    8,
    '/uploads/jaychand-kasliwal.png',
    'Dr. Jaychand Kasliwal'
  );

  db.prepare(
    'UPDATE leadership SET photo_url = ? WHERE name = ? AND (photo_url IS NULL OR photo_url = ?)'
  ).run('/uploads/vrushali-ulhas-mhatre.jpeg', 'Vrushali Ulhas Mhatre', '');
  db.prepare(
    'UPDATE leadership SET photo_url = ? WHERE name = ? AND (photo_url IS NULL OR photo_url = ?)'
  ).run('/uploads/urmila-ulhas-mhatre.jpeg', 'Urmila Ulhas Mhatre', '');
  db.prepare(
    'UPDATE leadership SET photo_url = ? WHERE name = ? AND (photo_url IS NULL OR photo_url = ?)'
  ).run('/uploads/ayush-bhimjiyani.jpeg', 'Ayush Bhimjiyani', '');
  db.prepare(
    'UPDATE leadership SET photo_url = ? WHERE name = ? AND (photo_url IS NULL OR photo_url = ?)'
  ).run('/uploads/yogita-ulhas-mhatre.png', 'Yogita Ulhas Mhatre', '');
  db.prepare(
    'UPDATE leadership SET photo_url = ? WHERE name = ? AND (photo_url IS NULL OR photo_url = ?)'
  ).run('/uploads/ulhas-mhatre.png', 'Late.Ulhas Yogendra Mhatre', '');
  db.prepare(
    'UPDATE leadership SET photo_url = ? WHERE name = ? AND (photo_url IS NULL OR photo_url = ?)'
  ).run('/uploads/vicky-chavan-committee.png', 'Vicky Chavan', '');
  db.prepare(
    'UPDATE leadership SET photo_url = ? WHERE name = ? AND (photo_url IS NULL OR photo_url = ?)'
  ).run('/uploads/buddhpriya-pagare.png', 'Buddhpriya Dhondiram Pagare', '');
  db.prepare(
    'UPDATE leadership SET photo_url = ? WHERE name = ? AND (photo_url IS NULL OR photo_url = ?)'
  ).run('/uploads/jaychand-kasliwal.png', 'Dr. Jaychand Kasliwal', '');

  db.prepare(
    "UPDATE leadership SET name = ?, role = ?, photo_url = ? WHERE id = ?"
  ).run('Late.Ulhas Yogendra Mhatre', 'Founder', '/uploads/ulhas-mhatre.png', 1);
  db.prepare(
    "UPDATE leadership SET name = ?, role = ?, photo_url = ? WHERE id = ?"
  ).run('Vrushali Ulhas Mhatre', 'President', '/uploads/vrushali-ulhas-mhatre-v.png', 2);
  db.prepare(
    "UPDATE leadership SET name = ?, role = ?, photo_url = ? WHERE id = ?"
  ).run('Ayush Bhimjiyani', 'Vice President', '/uploads/ayush-bhimjiyani-a.png', 3);
  db.prepare(
    "UPDATE leadership SET name = ?, role = ?, photo_url = ? WHERE id = ?"
  ).run('Urmila Ulhas Mhatre', 'Treasurer', '/uploads/urmila-ulhas-mhatre-u.png', 4);
  db.prepare(
    "UPDATE leadership SET name = ?, role = ?, photo_url = ? WHERE id = ?"
  ).run('Yogita Ulhas Mhatre', 'General Secretary', '/uploads/yogita-ulhas-mhatre-y.png', 5);

  // 2. Seed initial informational news notices (truthful templates; editable/deletable by admin)
  const newsCount = (db.prepare('SELECT COUNT(*) as count FROM news').get() as { count: number }).count;
  if (newsCount === 0) {
    const insertNews = db.prepare(`
      INSERT INTO news (title, slug, category, excerpt, content, published, is_pinned)
      VALUES (?, ?, ?, ?, ?, 1, ?)
    `);

    insertNews.run(
      'Welcome to the Official Portal of Bhartiya Kamgar Union',
      'welcome-bhartiya-kamgar-union-portal',
      'Announcements',
      'Our digital portal enables workers to learn about their rights, apply for membership, and stay informed about union updates.',
      'Welcome to the official web portal of Bhartiya Kamgar Union.\n\nThis platform has been designed to serve workers with clarity, transparency, and accessibility. Through this portal, you can explore our core mission, learn about general workplace rights, submit membership applications securely, reach out with enquiries or confidential grievances, and follow official announcements as they are published.\n\nPlease note that official contact details, meeting schedules, and event photographs will be updated directly by the union administration through the management portal.',
      1
    );

    insertNews.run(
      'General Awareness: Know Your Basic Workplace Rights',
      'general-awareness-basic-workplace-rights',
      'Awareness',
      'An overview of key workplace protections covering fair wages, safety practices, working hours, and dignified treatment.',
      'Every worker deserves safe working conditions, fair compensation, and respectful treatment at the workplace.\n\nKey areas every worker should stay informed about include:\n- Receiving wages on time and not below applicable statutory minimum rates.\n- Working within prescribed hours with proper rest intervals and applicable overtime provisions.\n- Safe workplaces equipped with appropriate protective measures and emergency readiness.\n- Equal treatment free from unfair workplace discrimination.\n- Access to grievance representation and lawful channels for addressing concerns.\n\nThis notice is provided for general awareness only and does not constitute personalized legal advice. Workers seeking specific guidance should consult qualified labour professionals or authorized union representatives.',
      0
    );

    insertNews.run(
      'Membership Applications Now Open Online',
      'membership-applications-open-online',
      'Updates',
      'Workers interested in joining Bhartiya Kamgar Union can now submit their membership application securely online.',
      'Bhartiya Kamgar Union welcomes workers from across sectors to submit their membership application using our online Membership page.\n\nAll submitted personal information is stored privately and accessible only to authorized union administrators for review and verification. Personal details of members are never displayed publicly on this website.\n\nAfter submitting your application, retain your reference code for future communication with the union committee.',
      0
    );
  }

  // 3. Seed starter activity/event templates (no fabricated dates or past claims)
  const eventCount = (db.prepare('SELECT COUNT(*) as count FROM events').get() as { count: number }).count;
  if (eventCount === 0) {
    const insertEvent = db.prepare(`
      INSERT INTO events (title, category, description, event_date, schedule_label, location, status, gallery_images)
      VALUES (?, ?, ?, NULL, ?, ?, 'upcoming', '[]')
    `);

    insertEvent.run(
      'Worker Rights & Safety Awareness Session',
      'Awareness Program',
      'An informational session introducing workers to workplace safety standards, wage awareness, and social security literacy. Official dates and venue details will be announced by the committee.',
      'Date To Be Announced',
      'Venue To Be Updated'
    );

    insertEvent.run(
      'Union General Body Meeting',
      'Union Meeting',
      'Scheduled gathering for members and office bearers to discuss ongoing worker concerns, organizational initiatives, and future welfare plans. Agenda and photographs will be added after the meeting.',
      'Schedule To Be Announced',
      'Venue To Be Updated'
    );

    insertEvent.run(
      'Labour Welfare & Community Support Initiative',
      'Welfare Initiative',
      'Community-oriented outreach focusing on worker welfare awareness, mutual support, and guidance on statutory entitlements. Event photos can be uploaded afterwards from the Admin Dashboard.',
      'Date To Be Announced',
      'Location To Be Updated'
    );
  }

  // 4. Seed initial admin user ONLY if no users exist and ADMIN_PASSWORD is provided
  const userCount = (db.prepare('SELECT COUNT(*) as count FROM users').get() as { count: number }).count;
  if (userCount === 0 && env.adminSeedPassword && !env.adminSeedPassword.startsWith('CHANGE_ME_')) {
    const hash = await hashPassword(env.adminSeedPassword);
    db.prepare(
      'INSERT INTO users (name, email, password_hash, role) VALUES (?, ?, ?, ?)'
    ).run(env.adminSeedName, env.adminSeedEmail, hash, 'super_admin');
    console.log(`[DB] Initial admin user created for ${env.adminSeedEmail}`);
  } else if (userCount === 0) {
    console.warn(
      '[WARN] No admin user exists yet. Set ADMIN_EMAIL and ADMIN_PASSWORD in server/.env or run `npm run seed:admin`.'
    );
  }
}

export function generateRefCode(prefix: string): string {
  const year = new Date().getFullYear();
  const rand = Math.floor(100000 + Math.random() * 900000);
  return `${prefix}-${year}-${rand}`;
}
