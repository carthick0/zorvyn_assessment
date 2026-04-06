// DashboardService — assembles summary and analytics data from the record repository.
// Keeps all aggregation logic out of the controller.

const recordRepo = require('../repositories/RecordRepository');

class DashboardService {
  getSummary() {
    const rows    = recordRepo.getTotals();
    const income  = rows.find(r => r.type === 'income')?.total  ?? 0;
    const expense = rows.find(r => r.type === 'expense')?.total ?? 0;

    return {
      total_income:   parseFloat(income.toFixed(2)),
      total_expenses: parseFloat(expense.toFixed(2)),
      net_balance:    parseFloat((income - expense).toFixed(2)),
    };
  }

  getCategoryBreakdown() {
    return recordRepo.getCategoryBreakdown();
  }

  getMonthlyTrends(months = 12) {
    return {
      months,
      trends: recordRepo.getMonthlyTrends(months),
    };
  }

  getRecentActivity() {
    return recordRepo.getRecent(10);
  }
}

module.exports = new DashboardService();
