const test = require('node:test');
const assert = require('node:assert/strict');
const { applyStockMovement } = require('../src/services/stockService');

test('Concurrent sales with row lock allow only one sale when stock is 1', async () => {
  let stock = 1;
  let locked = false;

  const createLockedClient = () => ({
    query: async (sql, params) => {
      if (sql.includes('FOR UPDATE')) {
        while (locked) {
          await new Promise((r) => setTimeout(r, 5));
        }
        locked = true;
        return { rows: [{ id: 1, name: 'Item A', current_stock: stock.toFixed(3) }] };
      }
      if (sql.includes('UPDATE products SET current_stock')) {
        stock = Number(params[0]);
        return { rows: [] };
      }
      if (sql.includes('INSERT INTO stock_movements')) {
        locked = false;
        return { rows: [{ id: 1, quantity: params[2] }] };
      }
      return { rows: [] };
    },
  });

  const c1 = createLockedClient();
  const c2 = createLockedClient();

  const runSale = async (client) => {
    try {
      const res = await applyStockMovement(client, {
        productId: 1,
        movementType: 'sale',
        quantity: -1,
        sourceReference: 'INV:TEST',
        userId: 1,
      });
      return { ok: true, res };
    } catch (err) {
      locked = false;
      return { ok: false, statusCode: err.statusCode };
    }
  };

  const [r1, r2] = await Promise.all([runSale(c1), runSale(c2)]);
  const successes = [r1, r2].filter((r) => r.ok);
  const failures = [r1, r2].filter((r) => !r.ok);

  assert.equal(successes.length, 1);
  assert.equal(failures.length, 1);
  assert.equal(failures[0].statusCode, 409);
  assert.equal(stock, 0);
});
