// auth routes — only validation + controller dispatch, no business logic here
// POST /api/auth/register
// POST /api/auth/login

const express    = require('express');
const { body }   = require('express-validator');
const controller = require('../controllers/AuthController');
const { validate } = require('../utils/helpers');

const router = express.Router();

router.post(
  '/register',
  [
    body('name').trim().notEmpty().withMessage('Name is required.'),
    body('email').isEmail().withMessage('A valid email is required.').normalizeEmail(),
    body('password').isLength({ min: 6 }).withMessage('Password must be at least 6 characters.'),
  ],
  validate,
  (req, res, next) => controller.register(req, res, next)
);

router.post(
  '/login',
  [
    body('email').isEmail().withMessage('Valid email required.').normalizeEmail(),
    body('password').notEmpty().withMessage('Password is required.'),
  ],
  validate,
  (req, res, next) => controller.login(req, res, next)
);

module.exports = router;
