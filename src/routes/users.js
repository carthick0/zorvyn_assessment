// user management routes — validation only, all logic is in UserController/UserService
// all routes below require admin (enforced in the controller via middleware added here)

const express        = require('express');
const { body, param } = require('express-validator');
const { authenticate, authorize } = require('../middleware/auth');
const controller     = require('../controllers/UserController');
const { validate }   = require('../utils/helpers');
const User           = require('../models/User');

const router = express.Router();

router.use(authenticate, authorize('admin'));

router.get('/', (req, res, next) => controller.listUsers(req, res, next));

router.get(
  '/:id',
  [param('id').isInt({ min: 1 }).withMessage('User ID must be a positive integer.')],
  validate,
  (req, res, next) => controller.getUserById(req, res, next)
);

router.post(
  '/',
  [
    body('name').trim().notEmpty().withMessage('Name is required.'),
    body('email').isEmail().withMessage('Valid email is required.').normalizeEmail(),
    body('password').isLength({ min: 6 }).withMessage('Password must be at least 6 characters.'),
    body('role').isIn(User.ROLES).withMessage(`Role must be one of: ${User.ROLES.join(', ')}.`),
  ],
  validate,
  (req, res, next) => controller.createUser(req, res, next)
);

router.patch(
  '/:id',
  [
    param('id').isInt({ min: 1 }).withMessage('User ID must be a positive integer.'),
    body('name').optional().trim().notEmpty().withMessage('Name cannot be empty.'),
    body('role').optional().isIn(User.ROLES).withMessage(`Role must be one of: ${User.ROLES.join(', ')}.`),
    body('is_active').optional().isBoolean().withMessage('is_active must be true or false.'),
  ],
  validate,
  (req, res, next) => controller.updateUser(req, res, next)
);

router.delete(
  '/:id',
  [param('id').isInt({ min: 1 }).withMessage('User ID must be a positive integer.')],
  validate,
  (req, res, next) => controller.deactivateUser(req, res, next)
);

module.exports = router;
