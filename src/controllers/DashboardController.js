// DashboardController — reads nothing from req (no params needed here)
// and returns what DashboardService assembles.

const dashboardService = require('../services/DashboardService');

class DashboardController {
  getSummary(_req, res, next) {
    try {
      const summary = dashboardService.getSummary();
      res.json(summary);
    } catch (err) {
      next(err);
    }
  }

  getCategoryBreakdown(_req, res, next) {
    try {
      const categories = dashboardService.getCategoryBreakdown();
      res.json({ categories });
    } catch (err) {
      next(err);
    }
  }

  getMonthlyTrends(req, res, next) {
    try {
      const months = parseInt(req.query.months) || 12;
      const result = dashboardService.getMonthlyTrends(months);
      res.json(result);
    } catch (err) {
      next(err);
    }
  }

  getRecentActivity(_req, res, next) {
    try {
      const records = dashboardService.getRecentActivity();
      res.json({ records });
    } catch (err) {
      next(err);
    }
  }
}

module.exports = new DashboardController();
