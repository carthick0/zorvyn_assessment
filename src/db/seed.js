// seeds an initial admin user so you can immediately log in after setup
// run this once: node src/db/seed.js

const db = require('./database');
const bcrypt = require('bcryptjs');

function seed() {
  const existing = db.prepare('SELECT id FROM users WHERE email = ?').get('admin@finance.local');
  if (existing) {
    console.log('Seed already applied – admin user exists.');
    return;
  }

  const hash = bcrypt.hashSync('admin1234', 10);

  db.prepare(`
    INSERT INTO users (name, email, password, role)
    VALUES (?, ?, ?, ?)
  `).run('System Admin', 'admin@finance.local', hash, 'admin');

  // add a couple of sample users for demo purposes
  const analystHash = bcrypt.hashSync('analyst123', 10);
  db.prepare(`INSERT INTO users (name, email, password, role) VALUES (?, ?, ?, ?)`
  ).run('Jane Analyst', 'jane@finance.local', analystHash, 'analyst');

  const viewerHash = bcrypt.hashSync('viewer123', 10);
  db.prepare(`INSERT INTO users (name, email, password, role) VALUES (?, ?, ?, ?)`
  ).run('Bob Viewer', 'bob@finance.local', viewerHash, 'viewer');

  console.log('Seed complete.');
  console.log('  admin@finance.local  / admin1234  (admin)');
  console.log('  jane@finance.local   / analyst123 (analyst)');
  console.log('  bob@finance.local    / viewer123  (viewer)');
}

seed();
