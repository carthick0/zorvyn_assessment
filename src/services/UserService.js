// UserService — user management business logic (admin actions).
// Sits between UserController and UserRepository; enforces rules like
// "admins can't downgrade their own role" before hitting the database.

const bcrypt   = require('bcryptjs');
const userRepo = require('../repositories/UserRepository');
const User     = require('../models/User');

class UserService {
  listUsers(filters) {
    return userRepo.findAll(filters).map(u => u.toPublic());
  }

  getUserById(id) {
    const user = userRepo.findById(id);
    if (!user) {
      const err = new Error('User not found.');
      err.status = 404;
      throw err;
    }
    return user.toPublic();
  }

  async createUser({ name, email, password, role }) {
    const existing = userRepo.findByEmail(email);
    if (existing) {
      const err = new Error('An account with that email already exists.');
      err.status = 409;
      throw err;
    }

    const hashed = await bcrypt.hash(password, 10);
    const userId = userRepo.create({ name, email, password: hashed, role });
    return { userId };
  }

  updateUser(targetId, requestingUserId, updates) {
    // admins should not accidentally revoke their own admin access
    if (targetId === requestingUserId && updates.role && updates.role !== 'admin') {
      const err = new Error("You can't change your own role away from admin.");
      err.status = 400;
      throw err;
    }

    const exists = userRepo.findById(targetId);
    if (!exists) {
      const err = new Error('User not found.');
      err.status = 404;
      throw err;
    }

    userRepo.update(targetId, updates);
    return { message: 'User updated.' };
  }

  deactivateUser(targetId, requestingUserId) {
    if (targetId === requestingUserId) {
      const err = new Error("You can't deactivate your own account.");
      err.status = 400;
      throw err;
    }

    const exists = userRepo.findById(targetId);
    if (!exists) {
      const err = new Error('User not found.');
      err.status = 404;
      throw err;
    }

    userRepo.deactivate(targetId);
    return { message: 'User deactivated.' };
  }
}

module.exports = new UserService();
