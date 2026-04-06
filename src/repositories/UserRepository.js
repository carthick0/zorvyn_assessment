// UserRepository — the only place in the codebase that talks to the users table.
// All SQL for users lives here. Services call these methods; they don't write SQL.

const db   = require('../db/database');
const User = require('../models/User');

class UserRepository {
  // find a user by primary key — returns null if not found
  findById(id) {
    const row = db.prepare('SELECT * FROM users WHERE id = ?').get(id);
    return row ? new User(row) : null;
  }

  // find by email — used for login and duplicate-check on register
  findByEmail(email) {
    const row = db.prepare('SELECT * FROM users WHERE email = ?').get(email);
    return row ? new User(row) : null;
  }

  // list users with optional filters
  findAll({ role, active } = {}) {
    let sql = 'SELECT * FROM users WHERE 1=1';
    const params = [];

    if (role !== undefined) {
      sql += ' AND role = ?';
      params.push(role);
    }
    if (active !== undefined) {
      sql += ' AND is_active = ?';
      params.push(active ? 1 : 0);
    }

    sql += ' ORDER BY created_at DESC';
    return db.prepare(sql).all(...params).map(r => new User(r));
  }

  // insert a new user record and return the new id
  create({ name, email, password, role }) {
    const result = db.prepare(`
      INSERT INTO users (name, email, password, role)
      VALUES (?, ?, ?, ?)
    `).run(name, email, password, role);
    return result.lastInsertRowid;
  }

  // update only the columns that were supplied
  update(id, { name, role, is_active }) {
    const current = this.findById(id);
    if (!current) return false;

    db.prepare(`
      UPDATE users
      SET name = ?, role = ?, is_active = ?, updated_at = datetime('now')
      WHERE id = ?
    `).run(
      name      ?? current.name,
      role      ?? current.role,
      is_active !== undefined ? (is_active ? 1 : 0) : (current.is_active ? 1 : 0),
      id,
    );
    return true;
  }

  // soft deactivation — we never hard-delete users so records stay consistent
  deactivate(id) {
    db.prepare(`
      UPDATE users SET is_active = 0, updated_at = datetime('now') WHERE id = ?
    `).run(id);
  }
}

module.exports = new UserRepository();
