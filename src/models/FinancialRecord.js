// FinancialRecord model
// Plain data class for a financial record. Keeps the shape documented in one
// place and makes it easy to add computed/derived fields down the road.

class FinancialRecord {
  constructor({ id, amount, type, category, date, notes, created_by, created_by_name, is_deleted, created_at, updated_at }) {
    this.id             = id;
    this.amount         = amount;
    this.type           = type;       // 'income' | 'expense'
    this.category       = category;
    this.date           = date;
    this.notes          = notes ?? null;
    this.created_by     = created_by;
    this.created_by_name = created_by_name ?? null;
    this.is_deleted     = Boolean(is_deleted);
    this.created_at     = created_at;
    this.updated_at     = updated_at;
  }
}

FinancialRecord.TYPES = ['income', 'expense'];

module.exports = FinancialRecord;
