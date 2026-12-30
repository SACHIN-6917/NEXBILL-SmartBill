const test = require('node:test');
const assert = require('node:assert/strict');
const { calculateLineGst } = require('../src/services/gstCalculationService');

test('Intra-state GST splits CGST and SGST equally with discount', () => {
  const result = calculateLineGst({
    quantity: 2,
    unitPrice: 500,
    discount: 100,
    gstRate: 18,
    businessStateCode: '29',
    placeOfSupply: '29',
  });

  assert.equal(result.taxable_value, '900.00');
  assert.equal(result.cgst_amount, '81.00');
  assert.equal(result.sgst_amount, '81.00');
  assert.equal(result.igst_amount, '0.00');
  assert.equal(result.total_amount, '1062.00');
});

test('Inter-state GST applies IGST only', () => {
  const result = calculateLineGst({
    quantity: 3,
    unitPrice: 100,
    discount: 0,
    gstRate: 12,
    businessStateCode: '29',
    placeOfSupply: '27',
  });

  assert.equal(result.taxable_value, '300.00');
  assert.equal(result.cgst_amount, '0.00');
  assert.equal(result.sgst_amount, '0.00');
  assert.equal(result.igst_amount, '36.00');
  assert.equal(result.total_amount, '336.00');
});

test('Exact decimal arithmetic rounds half-up consistently', () => {
  // 1 * 33.33 * 18% = 5.9994 -> 6.00 (CGST 3.00, SGST 3.00)
  const result = calculateLineGst({
    quantity: 1,
    unitPrice: '33.33',
    discount: 0,
    gstRate: 18,
    businessStateCode: '29',
    placeOfSupply: '29',
  });

  assert.equal(result.taxable_value, '33.33');
  assert.equal(result.cgst_amount, '3.00');
  assert.equal(result.sgst_amount, '3.00');
  assert.equal(result.total_amount, '39.33');
});

test('Throws 400 when discount exceeds line subtotal', () => {
  assert.throws(
    () =>
      calculateLineGst({
        quantity: 1,
        unitPrice: 100,
        discount: 150,
        gstRate: 18,
        businessStateCode: '29',
        placeOfSupply: '29',
      }),
    (err) => err.statusCode === 400
  );
});
