// RecordController — HTTP layer for financial records.
// Reads query params/body, passes clean data to RecordService, returns responses.

const recordService = require('../services/RecordService');

class RecordController {
  listRecords(req, res, next) {
    try {
      const { type, category, from, to } = req.query;
      const page  = parseInt(req.query.page)  || 1;
      const limit = parseInt(req.query.limit) || 20;

      const result = recordService.listRecords({ type, category, from, to, page, limit });
      res.json(result);
    } catch (err) {
      next(err);
    }
  }

  getRecordById(req, res, next) {
    try {
      const record = recordService.getRecordById(parseInt(req.params.id));
      res.json({ record });
    } catch (err) {
      next(err);
    }
  }

  createRecord(req, res, next) {
    try {
      const { amount, type, category, date, notes } = req.body;
      // format date from validator Date object back to YYYY-MM-DD string
      const dateStr = new Date(date).toISOString().slice(0, 10);
      const result  = recordService.createRecord(
        { amount, type, category, date: dateStr, notes },
        req.user.id
      );
      res.status(201).json({ message: 'Record created.', ...result });
    } catch (err) {
      next(err);
    }
  }

  updateRecord(req, res, next) {
    try {
      const { amount, type, category, date, notes } = req.body;
      const dateStr = date ? new Date(date).toISOString().slice(0, 10) : undefined;

      const result = recordService.updateRecord(parseInt(req.params.id), {
        amount, type, category,
        date: dateStr,
        notes,
      });
      res.json(result);
    } catch (err) {
      next(err);
    }
  }

  deleteRecord(req, res, next) {
    try {
      const result = recordService.deleteRecord(parseInt(req.params.id));
      res.json(result);
    } catch (err) {
      next(err);
    }
  }
}

module.exports = new RecordController();
