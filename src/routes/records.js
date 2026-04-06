// financial records routes — validation only, logic lives in RecordController/RecordService
// GET    /api/records
// GET    /api/records/:id
// POST   /api/records
// PUT    /api/records/:id
// PATCH  /api/records/:id
// DELETE /api/records/:id

const express                    = require('express');
const { body, param, query }     = require('express-validator');
const { authenticate, authorize } = require('../middleware/auth');
const controller                 = require('../controllers/RecordController');
const { validate }               = require('../utils/helpers');
const FinancialRecord            = require('../models/FinancialRecord');

const router = express.Router();

router.use(authenticate);

// reusable validation rules for create and full replace
const coreRules = [
  body('amount').isFloat({ gt: 0 }).withMessage('Amount must be a positive number.'),
  body('type').isIn(FinancialRecord.TYPES).withMessage('Type must be income or expense.'),
  body('category').trim().notEmpty().withMessage('Category is required.'),
  body('date').isISO8601().withMessage('Date must be in YYYY-MM-DD format.').toDate(),
  body('notes').optional().trim(),
];

router.get(
  '/',
  [
    query('type').optional().isIn(FinancialRecord.TYPES),
    query('from').optional().isISO8601().withMessage('from must be YYYY-MM-DD.'),
    query('to').optional().isISO8601().withMessage('to must be YYYY-MM-DD.'),
    query('page').optional().isInt({ min: 1 }).toInt(),
    query('limit').optional().isInt({ min: 1, max: 100 }).toInt(),
  ],
  validate,
  (req, res, next) => controller.listRecords(req, res, next)
);

router.get(
  '/:id',
  [param('id').isInt({ min: 1 })],
  validate,
  (req, res, next) => controller.getRecordById(req, res, next)
);

router.post(
  '/',
  authorize('analyst', 'admin'),
  coreRules,
  validate,
  (req, res, next) => controller.createRecord(req, res, next)
);

// full replace
router.put(
  '/:id',
  authorize('analyst', 'admin'),
  [param('id').isInt({ min: 1 }), ...coreRules],
  validate,
  (req, res, next) => controller.updateRecord(req, res, next)
);

// partial update
router.patch(
  '/:id',
  authorize('analyst', 'admin'),
  [
    param('id').isInt({ min: 1 }),
    body('amount').optional().isFloat({ gt: 0 }).withMessage('Amount must be a positive number.'),
    body('type').optional().isIn(FinancialRecord.TYPES),
    body('category').optional().trim().notEmpty(),
    body('date').optional().isISO8601().toDate(),
    body('notes').optional().trim(),
  ],
  validate,
  (req, res, next) => controller.updateRecord(req, res, next)
);

router.delete(
  '/:id',
  authorize('admin'),
  [param('id').isInt({ min: 1 })],
  validate,
  (req, res, next) => controller.deleteRecord(req, res, next)
);

module.exports = router;
