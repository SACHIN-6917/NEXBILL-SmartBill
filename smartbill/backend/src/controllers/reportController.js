const reportService = require('../services/reportService');

const gstSummary = async (req, res, next) => {
  try {
    const year = parseInt(req.query.year, 10);
    const month = parseInt(req.query.month, 10);
    const data = await reportService.getMonthlyGstSummary({ year, month });
    return res.status(200).json(data);
  } catch (err) {
    return next(err);
  }
};

const salesReport = async (req, res, next) => {
  try {
    const data = await reportService.getSalesReport(req.query);
    return res.status(200).json({ report: data });
  } catch (err) {
    return next(err);
  }
};

const purchaseReport = async (req, res, next) => {
  try {
    const data = await reportService.getPurchaseReport(req.query);
    return res.status(200).json({ report: data });
  } catch (err) {
    return next(err);
  }
};

const expenseReport = async (req, res, next) => {
  try {
    const data = await reportService.getExpenseReport(req.query);
    return res.status(200).json({ report: data });
  } catch (err) {
    return next(err);
  }
};

const lowStockReport = async (req, res, next) => {
  try {
    const items = await reportService.getLowStockReport();
    return res.status(200).json({ low_stock_items: items });
  } catch (err) {
    return next(err);
  }
};

const profitLossReport = async (req, res, next) => {
  try {
    const data = await reportService.getProfitLossReport(req.query);
    return res.status(200).json({ report: data });
  } catch (err) {
    return next(err);
  }
};

module.exports = {
  gstSummary,
  salesReport,
  purchaseReport,
  expenseReport,
  lowStockReport,
  profitLossReport,
};
