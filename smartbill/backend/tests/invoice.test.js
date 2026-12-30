const test = require('node:test');
const assert = require('node:assert/strict');
const { pool } = require('../src/config/db');
const invoiceService = require('../src/services/invoiceService');

test('createInvoice rolls back transaction when overselling occurs', async () => {
  const queries = [];
  let rolledBack = false;

  const mockClient = {
    query: async (sql, params) => {
      queries.push(sql.trim().split('\n')[0]);
      if (sql === 'BEGIN') return { rows: [] };
      if (sql === 'ROLLBACK') {
        rolledBack = true;
        return { rows: [] };
      }
      if (sql.includes('FROM business_settings')) {
        return { rows: [{ state_code: '29', invoice_prefix: 'SB', financial_year_start_month: 4 }] };
      }
      if (sql.includes('FROM parties')) {
        return { rows: [{ id: 1, state_code: '29', is_active: true }] };
      }
      if (sql.includes('COUNT(*)::int AS count FROM invoices')) {
        return { rows: [{ count: 0 }] };
      }
      if (sql.includes('FROM products WHERE id = $1 FOR UPDATE')) {
        return {
          rows: [{ id: params[0], name: 'Laptop', hsn_sac_code: '8471', sale_price: '1000.00', current_stock: '1.000', is_active: true }],
        };
      }
      if (sql.includes('FROM gst_rates')) {
        return { rows: [{ rate: '18.00' }] };
      }
      if (sql.includes('INSERT INTO invoices')) {
        return { rows: [{ id: 10, invoice_number: 'SB/2026-2027/0001' }] };
      }
      if (sql.includes('INSERT INTO invoice_items')) {
        return { rows: [{ id: 100 }] };
      }
      return { rows: [] };
    },
    release: () => {},
  };

  const origConnect = pool.connect;
  pool.connect = async () => mockClient;

  try {
    await assert.rejects(
      () =>
        invoiceService.createInvoice({
          party_id: 1,
          invoice_date: '2026-06-01',
          items: [{ product_id: 1, quantity: 5 }],
          userId: 1,
        }),
      (err) => err.statusCode === 409 && err.message.includes('Insufficient stock')
    );
    assert.equal(rolledBack, true);
  } finally {
    pool.connect = origConnect;
  }
});
