// RecordRepository — all SQL for the financial_records table.
// Services call these methods; nothing outside this file should write raw record SQL.

const db              = require('../db/database');
const FinancialRecord = require('../models/FinancialRecord');

class RecordRepository {
  // build the shared base query with optional filters applied
  _baseQuery(filters = {}) {
    let sql = `
      SELECT r.*, u.name AS created_by_name
      FROM financial_records r
      JOIN users u ON r.created_by = u.id
      WHERE r.is_deleted = 0
    `;
    const params = [];

    if (filters.type) {
      sql += ' AND r.type = ?';
      params.push(filters.type);
    }
    if (filters.category) {
      sql += ' AND r.category = ?';
      params.push(filters.category);
    }
    if (filters.from) {
      sql += ' AND r.date >= ?';
      params.push(filters.from);
    }
    if (filters.to) {
      sql += ' AND r.date <= ?';
      params.push(filters.to);
    }

    return { sql, params };
  }

  // paginated list of records
  findAll(filters = {}, page = 1, limit = 20) {
    const { sql, params } = this._baseQuery(filters);
    const offset = (page - 1) * limit;

    const total = db.prepare(`SELECT COUNT(*) AS count FROM (${sql})`).get(...params).count;
    const rows  = db.prepare(`${sql} ORDER BY r.date DESC, r.id DESC LIMIT ? OFFSET ?`)
                    .all(...params, limit, offset);

    return {
      records: rows.map(r => new FinancialRecord(r)),
      total,
    };
  }

  // single record by id — null if not found or already soft-deleted
  findById(id) {
    const row = db.prepare(`
      SELECT r.*, u.name AS created_by_name
      FROM financial_records r
      JOIN users u ON r.created_by = u.id
      WHERE r.id = ? AND r.is_deleted = 0
    `).get(id);
    return row ? new FinancialRecord(row) : null;
  }

  // insert and return the new record id
  create({ amount, type, category, date, notes, created_by }) {
    const result = db.prepare(`
      INSERT INTO financial_records (amount, type, category, date, notes, created_by)
      VALUES (?, ?, ?, ?, ?, ?)
    `).run(amount, type, category, date, notes ?? null, created_by);
    return result.lastInsertRowid;
  }

  // full or partial update — caller decides which fields to pass
  update(id, { amount, type, category, date, notes }) {
    const current = this.findById(id);
    if (!current) return false;

    db.prepare(`
      UPDATE financial_records
      SET amount = ?, type = ?, category = ?, date = ?, notes = ?, updated_at = datetime('now')
      WHERE id = ?
    `).run(
      amount   ?? current.amount,
      type     ?? current.type,
      category ?? current.category,
      date     ?? current.date,
      notes    !== undefined ? notes : current.notes,
      id,
    );
    return true;
  }

  // soft delete — sets is_deleted flag, record is kept for audit trail
  softDelete(id) {
    db.prepare(`
      UPDATE financial_records SET is_deleted = 1, updated_at = datetime('now') WHERE id = ?
    `).run(id);
  }

  // ── dashboard queries ───────────────────────────────────────────────────────

  // total income + expense across all non-deleted records
  getTotals() {
    return db.prepare(`
      SELECT type, SUM(amount) AS total
      FROM financial_records
      WHERE is_deleted = 0
      GROUP BY type
    `).all();
  }

  // per-category breakdown
  getCategoryBreakdown() {
    return db.prepare(`
      SELECT category, type, SUM(amount) AS total, COUNT(*) AS count
      FROM financial_records
      WHERE is_deleted = 0
      GROUP BY category, type
      ORDER BY total DESC
    `).all();
  }

  // monthly aggregates for the last N months
  getMonthlyTrends(months = 12) {
    return db.prepare(`
      SELECT
        strftime('%Y-%m', date) AS month,
        type,
        SUM(amount)             AS total,
        COUNT(*)                AS count
      FROM financial_records
      WHERE is_deleted = 0
        AND date >= date('now', ? || ' months')
      GROUP BY month, type
      ORDER BY month ASC
    `).all(`-${months}`);
  }

  // last 10 transactions for a "recent activity" feed
  getRecent(limit = 10) {
    return db.prepare(`
      SELECT r.id, r.amount, r.type, r.category, r.date, r.notes, u.name AS created_by
      FROM financial_records r
      JOIN users u ON r.created_by = u.id
      WHERE r.is_deleted = 0
      ORDER BY r.date DESC, r.id DESC
      LIMIT ?
    `).all(limit);
  }
}

module.exports = new RecordRepository();
