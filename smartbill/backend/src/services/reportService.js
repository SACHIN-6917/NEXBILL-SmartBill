const db = require('../config/db');
const { toScaled, roundHalfUpTo2 } = require('./gstCalculationService');

const getMonthlyGstSummary = async ({ year, month }) => {
  const outRes = await db.query(
    `SELECT
       COALESCE(SUM(cgst_total), 0)::numeric(14,2) AS cgst,
       COALESCE(SUM(sgst_total), 0)::numeric(14,2) AS sgst,
       COALESCE(SUM(igst_total), 0)::numeric(14,2) AS igst
     FROM invoices
     WHERE status = 'issued'
       AND EXTRACT(YEAR FROM invoice_date) = $1
       AND EXTRACT(MONTH FROM invoice_date) = $2`,
    [year, month]
  );

  const itcRes = await db.query(
    `SELECT
       COALESCE(SUM(pi.cgst_amount), 0)::numeric(14,2) AS cgst,
       COALESCE(SUM(pi.sgst_amount), 0)::numeric(14,2) AS sgst,
       COALESCE(SUM(pi.igst_amount), 0)::numeric(14,2) AS igst
     FROM purchase_items pi
     JOIN purchases pu ON pu.id = pi.purchase_id
     WHERE pi.itc_status = 'eligible'
       AND EXTRACT(YEAR FROM pu.purchase_date) = $1
       AND EXTRACT(MONTH FROM pu.purchase_date) = $2`,
    [year, month]
  );

  const out = outRes.rows[0];
  const itc = itcRes.rows[0];

  const netCgst = roundHalfUpTo2(toScaled(out.cgst) - toScaled(itc.cgst));
  const netSgst = roundHalfUpTo2(toScaled(out.sgst) - toScaled(itc.sgst));
  const netIgst = roundHalfUpTo2(toScaled(out.igst) - toScaled(itc.igst));
  const netTotal = roundHalfUpTo2(toScaled(netCgst) + toScaled(netSgst) + toScaled(netIgst));

  return {
    period: { year, month },
    is_estimate: true,
    disclaimer: 'ESTIMATE ONLY - Not an official GST return. Verify with a qualified tax professional.',
    output_tax: out,
    eligible_itc: itc,
    estimated_net_payable: {
      cgst: netCgst,
      sgst: netSgst,
      igst: netIgst,
      total: netTotal,
    },
  };
};

const getSalesReport = async ({ from, to }) => {
  const { rows } = await db.query(
    `SELECT
       COUNT(*)::int AS invoice_count,
       COALESCE(SUM(subtotal), 0)::numeric(14,2) AS net_sales_excl_gst,
       COALESCE(SUM(cgst_total + sgst_total + igst_total), 0)::numeric(14,2) AS total_gst,
       COALESCE(SUM(grand_total), 0)::numeric(14,2) AS gross_sales
     FROM invoices
     WHERE status = 'issued'
       AND ($1::date IS NULL OR invoice_date >= $1::date)
       AND ($2::date IS NULL OR invoice_date <= $2::date)`,
    [from || null, to || null]
  );
  return rows[0];
};

const getPurchaseReport = async ({ from, to }) => {
  const { rows } = await db.query(
    `SELECT
       COUNT(*)::int AS purchase_count,
       COALESCE(SUM(subtotal), 0)::numeric(14,2) AS net_purchases_excl_gst,
       COALESCE(SUM(cgst_total + sgst_total + igst_total), 0)::numeric(14,2) AS total_gst,
       COALESCE(SUM(grand_total), 0)::numeric(14,2) AS gross_purchases
     FROM purchases
     WHERE ($1::date IS NULL OR purchase_date >= $1::date)
       AND ($2::date IS NULL OR purchase_date <= $2::date)`,
    [from || null, to || null]
  );
  return rows[0];
};

const getExpenseReport = async ({ from, to }) => {
  const summaryRes = await db.query(
    `SELECT
       COUNT(*)::int AS expense_count,
       COALESCE(SUM(amount), 0)::numeric(14,2) AS total_expenses
     FROM expenses
     WHERE ($1::date IS NULL OR expense_date >= $1::date)
       AND ($2::date IS NULL OR expense_date <= $2::date)`,
    [from || null, to || null]
  );

  const byCatRes = await db.query(
    `SELECT ec.name AS category, COALESCE(SUM(e.amount), 0)::numeric(14,2) AS total
     FROM expenses e
     JOIN expense_categories ec ON ec.id = e.category_id
     WHERE ($1::date IS NULL OR e.expense_date >= $1::date)
       AND ($2::date IS NULL OR e.expense_date <= $2::date)
     GROUP BY ec.name
     ORDER BY total DESC`,
    [from || null, to || null]
  );

  return {
    ...summaryRes.rows[0],
    by_category: byCatRes.rows,
  };
};

const getLowStockReport = async () => {
  const { rows } = await db.query(
    `SELECT id, name, sku, hsn_sac_code, unit, current_stock, reorder_level
     FROM products
     WHERE is_active = TRUE AND current_stock <= reorder_level
     ORDER BY (reorder_level - current_stock) DESC, name ASC`
  );
  return rows;
};

const getProfitLossReport = async ({ from, to }) => {
  const sales = await getSalesReport({ from, to });
  const expenses = await getExpenseReport({ from, to });

  const cogsRes = await db.query(
    `WITH weighted_avg_cost AS (
       SELECT
         pr.id AS product_id,
         COALESCE(
           SUM(pi.taxable_value) / NULLIF(SUM(pi.quantity), 0),
           pr.purchase_price
         ) AS avg_unit_cost
       FROM products pr
       LEFT JOIN purchase_items pi ON pi.product_id = pr.id
       GROUP BY pr.id, pr.purchase_price
     )
     SELECT COALESCE(SUM(ii.quantity * wac.avg_unit_cost), 0)::numeric(14,2) AS cogs
     FROM invoice_items ii
     JOIN invoices i ON i.id = ii.invoice_id
     JOIN weighted_avg_cost wac ON wac.product_id = ii.product_id
     WHERE i.status = 'issued'
       AND ($1::date IS NULL OR i.invoice_date >= $1::date)
       AND ($2::date IS NULL OR i.invoice_date <= $2::date)`,
    [from || null, to || null]
  );

  const netSales = sales.net_sales_excl_gst;
  const cogs = cogsRes.rows[0].cogs;
  const totalExpenses = expenses.total_expenses;
  const netProfit = roundHalfUpTo2(
    toScaled(netSales) - toScaled(cogs) - toScaled(totalExpenses)
  );

  return {
    period: { from: from || null, to: to || null },
    net_sales_excl_gst: netSales,
    cogs_weighted_average: cogs,
    total_expenses: totalExpenses,
    net_profit: netProfit,
  };
};

module.exports = {
  getMonthlyGstSummary,
  getSalesReport,
  getPurchaseReport,
  getExpenseReport,
  getLowStockReport,
  getProfitLossReport,
};
