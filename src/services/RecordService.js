// RecordService — business logic for financial records.
// Validates business rules (e.g. record must exist before update) and
// delegates all data access to RecordRepository.

const recordRepo = require('../repositories/RecordRepository');

class RecordService {
  listRecords({ type, category, from, to, page, limit }) {
    const { records, total } = recordRepo.findAll(
      { type, category, from, to },
      page  || 1,
      limit || 20
    );

    return {
      records,
      pagination: {
        page:       page  || 1,
        limit:      limit || 20,
        total,
        totalPages: Math.ceil(total / (limit || 20)),
      },
    };
  }

  getRecordById(id) {
    const record = recordRepo.findById(id);
    if (!record) {
      const err = new Error('Record not found.');
      err.status = 404;
      throw err;
    }
    return record;
  }

  createRecord({ amount, type, category, date, notes }, createdBy) {
    const recordId = recordRepo.create({ amount, type, category, date, notes, created_by: createdBy });
    return { recordId };
  }

  updateRecord(id, fields) {
    const exists = recordRepo.findById(id);
    if (!exists) {
      const err = new Error('Record not found.');
      err.status = 404;
      throw err;
    }
    recordRepo.update(id, fields);
    return { message: 'Record updated.' };
  }

  deleteRecord(id) {
    const exists = recordRepo.findById(id);
    if (!exists) {
      const err = new Error('Record not found.');
      err.status = 404;
      throw err;
    }
    recordRepo.softDelete(id);
    return { message: 'Record deleted.' };
  }
}

module.exports = new RecordService();
