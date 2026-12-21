import readline from 'node:readline/promises';
import { stdin as input, stdout as output } from 'node:process';
import { initDatabase, getDb } from '../db/database.js';
import { hashPassword } from '../utils/security.js';

async function main() {
  await initDatabase();
  const db = getDb();

  const argEmail = process.argv[2];
  const argPassword = process.argv[3];
  const argName = process.argv[4] || 'Union Administrator';

  let email = argEmail;
  let password = argPassword;
  let name = argName;

  if (!email || !password) {
    const rl = readline.createInterface({ input, output });
    try {
      name = (await rl.question('Admin full name [Union Administrator]: ')).trim() || 'Union Administrator';
      email = (await rl.question('Admin email: ')).trim().toLowerCase();
      password = (await rl.question('Admin password (min 8 chars): ')).trim();
    } finally {
      rl.close();
    }
  }

  if (!email || !email.includes('@')) {
    console.error('Error: Valid email address is required.');
    process.exit(1);
  }
  if (!password || password.length < 8) {
    console.error('Error: Password must be at least 8 characters long.');
    process.exit(1);
  }

  const hash = await hashPassword(password);
  const existing = db.prepare('SELECT id FROM users WHERE LOWER(email) = LOWER(?)').get(email);

  if (existing) {
    db.prepare(
      "UPDATE users SET name = ?, password_hash = ?, role = 'super_admin', updated_at = datetime('now') WHERE LOWER(email) = LOWER(?)"
    ).run(name, hash, email);
    console.log(`[OK] Updated super_admin credentials for ${email}`);
  } else {
    db.prepare('INSERT INTO users (name, email, password_hash, role) VALUES (?, ?, ?, ?)').run(
      name,
      email.toLowerCase(),
      hash,
      'super_admin'
    );
    console.log(`[OK] Created super_admin user for ${email}`);
  }

  process.exit(0);
}

main().catch((err) => {
  console.error('[ERROR]', err);
  process.exit(1);
});
