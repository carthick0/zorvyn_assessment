// UserController — maps HTTP requests to UserService calls.
// Zero business logic here — just shape of request → shape of response.

const userService = require('../services/UserService');

class UserController {
  listUsers(req, res, next) {
    try {
      const { role, active } = req.query;
      const filters = {};
      if (role)             filters.role   = role;
      if (active !== undefined) filters.active = active === 'true';

      const users = userService.listUsers(filters);
      res.json({ users });
    } catch (err) {
      next(err);
    }
  }

  getUserById(req, res, next) {
    try {
      const user = userService.getUserById(parseInt(req.params.id));
      res.json({ user });
    } catch (err) {
      next(err);
    }
  }

  async createUser(req, res, next) {
    try {
      const result = await userService.createUser(req.body);
      res.status(201).json({ message: 'User created.', ...result });
    } catch (err) {
      next(err);
    }
  }

  async updateUser(req, res, next) {
    try {
      const result = userService.updateUser(
        parseInt(req.params.id),
        req.user.id,
        req.body
      );
      res.json(result);
    } catch (err) {
      next(err);
    }
  }

  deactivateUser(req, res, next) {
    try {
      const result = userService.deactivateUser(parseInt(req.params.id), req.user.id);
      res.json(result);
    } catch (err) {
      next(err);
    }
  }
}

module.exports = new UserController();
