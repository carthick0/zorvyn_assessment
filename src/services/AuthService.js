// AuthService — handles registration and login business logic.
// The controller just calls these methods and maps the result to an HTTP response.

const bcrypt  = require('bcryptjs');
const jwt     = require('jsonwebtoken');
const userRepo = require('../repositories/UserRepository');

class AuthService {
  async register({ name, email, password }) {
    const existing = userRepo.findByEmail(email);
    if (existing) {
      const err = new Error('An account with that email already exists.');
      err.status = 409;
      throw err;
    }

    const hashed = await bcrypt.hash(password, 10);
    const userId = userRepo.create({ name, email, password: hashed, role: 'viewer' });
    return { userId };
  }

  async login({ email, password }) {
    // we query the raw row here because we need the password hash for comparison,
    // but we don't want it leaking into model objects that travel further up
    const db   = require('../db/database');
    const row  = db.prepare('SELECT * FROM users WHERE email = ?').get(email);

    if (!row) {
      const err = new Error('Invalid email or password.');
      err.status = 401;
      throw err;
    }
    if (!row.is_active) {
      const err = new Error('Your account has been deactivated. Contact an admin.');
      err.status = 403;
      throw err;
    }

    const match = await bcrypt.compare(password, row.password);
    if (!match) {
      const err = new Error('Invalid email or password.');
      err.status = 401;
      throw err;
    }

    const token = jwt.sign(
      { id: row.id, email: row.email, role: row.role },
      process.env.JWT_SECRET,
      { expiresIn: process.env.JWT_EXPIRES_IN || '7d' }
    );

    return {
      token,
      user: { id: row.id, name: row.name, email: row.email, role: row.role },
    };
  }
}

module.exports = new AuthService();
