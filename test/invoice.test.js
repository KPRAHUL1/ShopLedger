const test = require('node:test');
const assert = require('node:assert/strict');

const invoice = require('../lib/invoice');
const pricing = require('../lib/pricing');

function line(id, name, sku, hsn, gstRate, price, qty) {
  return { id, name, sku, hsn, gstRate, price, qty };
}

function compute(order) {
  return {
    invoice: invoice.computeInvoiceFigures(order),
    pricing: pricing.computeTotals(order.items, order.coupon)
  };
}

test('CURRENT BEHAVIOUR: #1001 5% and 12% items with no coupon', () => {
  const items = [
    line(1, 'Indrayani Basmati Rice 5kg', 'GRN-001', '1006', 5, 640, 1),
    line(6, 'A2 Gir Cow Ghee 500ml', 'DRY-001', '0405', 12, 450, 1)
  ];
  const order = { id: 1001, items, coupon: '' };
  const result = compute(order);

  assert.equal(result.invoice.subtotal, 1090);
  assert.equal(result.invoice.discount, 0);
  assert.equal(result.invoice.tax, 86);
  assert.equal(result.invoice.cgst, 43);
  assert.equal(result.invoice.sgst, 43);
  assert.equal(result.invoice.total, 1176);
  assert.deepEqual(result.invoice.rows.map(row => [row.gstPercent, row.lineTax]), [[5, 32], [12, 54]]);

  assert.equal(result.pricing.subtotal, 1090);
  assert.equal(result.pricing.discount, 0);
  assert.equal(result.pricing.tax, 86);
  assert.equal(result.pricing.total, 1176);
});

test('CURRENT BEHAVIOUR: #1002 SAVE10 calculates a 10% discount from subtotal plus invoice GST', () => {
  const items = [
    line(1, 'Indrayani Basmati Rice 5kg', 'GRN-001', '1006', 5, 640, 1),
    line(4, 'Cold-Pressed Sunflower Oil 1L', 'OIL-001', '1512', 5, 190, 2)
  ];
  const order = { id: 1002, items, coupon: 'SAVE10' };
  const result = compute(order);

  assert.equal(result.invoice.subtotal, 1020);
  assert.equal(result.invoice.tax, 51);
  assert.equal(result.invoice.discount, 107.1);
  assert.equal(result.invoice.cgst, 25.5);
  assert.equal(result.invoice.sgst, 25.5);
  assert.equal(result.invoice.total, 963.9);
  assert.deepEqual(result.invoice.rows.map(row => [row.gstPercent, row.lineTax]), [[5, 32], [5, 19]]);

  assert.equal(result.pricing.discount, 102);
  assert.equal(result.pricing.tax, 45.9);
  assert.equal(result.pricing.total, 963.9);
});

test('CURRENT BEHAVIOUR: #1004 SAVE10 does not apply the ₹150 coupon cap in invoice figures', () => {
  const items = [
    line(5, 'Cold-Pressed Groundnut Oil 5L', 'OIL-002', '1508', 5, 1120, 2)
  ];
  const order = { id: 1004, items, coupon: 'SAVE10' };
  const result = compute(order);

  assert.equal(result.invoice.subtotal, 2240);
  assert.equal(result.invoice.tax, 112);
  assert.equal(result.invoice.discount, 235.2);
  assert.equal(result.invoice.cgst, 56);
  assert.equal(result.invoice.sgst, 56);
  assert.equal(result.invoice.total, 2116.8);
  assert.deepEqual(result.invoice.rows.map(row => [row.gstPercent, row.lineTax]), [[5, 112]]);

  assert.equal(result.pricing.discount, 150);
  assert.equal(result.pricing.tax, 104.5);
  assert.equal(result.pricing.total, 2194.5);
});

test('CURRENT BEHAVIOUR: #1008 all 18% items with no coupon', () => {
  const items = [
    line(8, 'Assam CTC Masala Chai 250g', 'BEV-001', '0902', 18, 140, 1),
    line(12, 'Kokum Sherbet Concentrate 750ml', 'BEV-003', '2106', 18, 180, 2)
  ];
  const order = { id: 1008, items, coupon: '' };
  const result = compute(order);

  assert.equal(result.invoice.subtotal, 500);
  assert.equal(result.invoice.discount, 0);
  assert.equal(result.invoice.tax, 90);
  assert.equal(result.invoice.cgst, 45);
  assert.equal(result.invoice.sgst, 45);
  assert.equal(result.invoice.total, 590);
  assert.deepEqual(result.invoice.rows.map(row => [row.gstPercent, row.lineTax]), [[18, 25.2], [18, 64.8]]);

  assert.equal(result.pricing.subtotal, 500);
  assert.equal(result.pricing.discount, 0);
  assert.equal(result.pricing.tax, 90);
  assert.equal(result.pricing.total, 590);
});
