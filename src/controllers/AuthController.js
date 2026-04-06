// AuthController — thin layer between HTTP and AuthService.
// It reads from req, calls the service, and writes to res. Nothing else.

const authService = require('../services/AuthService');

class AuthController {
  async register(req, res, next) {
    try {
      const result = await authService.register(req.body);
      res.status(201).json({ message: 'Account created successfully.', ...result });
    } catch (err) {
      next(err);
    }
  }

  async login(req, res, next) {
    try {
      const result = await authService.login(req.body);
      res.json({ message: 'Logged in successfully.', ...result });
    } catch (err) {
      next(err);
    }
  }
}

module.exports = new AuthController();
