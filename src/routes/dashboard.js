// dashboard routes — validation (where needed) + controller dispatch
// GET /api/dashboard/summary
// GET /api/dashboard/by-category
// GET /api/dashboard/trends
// GET /api/dashboard/recent

const express      = require('express');
const { query }    = require('express-validator');
const { authenticate } = require('../middleware/auth');
const controller   = require('../controllers/DashboardController');
const { validate } = require('../utils/helpers');

const router = express.Router();

router.use(authenticate);

router.get('/summary',     (req, res, next) => controller.getSummary(req, res, next));
router.get('/by-category', (req, res, next) => controller.getCategoryBreakdown(req, res, next));
router.get('/recent',      (req, res, next) => controller.getRecentActivity(req, res, next));

router.get(
  '/trends',
  [query('months').optional().isInt({ min: 1, max: 60 }).toInt()],
  validate,
  (req, res, next) => controller.getMonthlyTrends(req, res, next)
);

module.exports = router;
