var test = require('node:test');
var assert = require('node:assert/strict');
var invoice = require('../lib/invoice');
var pricing = require('../lib/pricing');
var correctCase = {
  items: [
    { name: 'Rice', price: 1000, qty: 1, hsn: '1006', gstRate: 5 },
    { name: 'Ghee', price: 1240, qty: 1, hsn: '0405', gstRate: 12 }
  ]
};

var orders = [
  {
    id: 1001,
    items: [
      { name: 'Rice', price: 100, qty: 2, hsn: '1006', gstRate: 5 },
      { name: 'Ghee', price: 200, qty: 1, hsn: '0405', gstRate: 12 }
    ]
  },
  {
    id: 1002,
    coupon: 'SAVE10',
    items: [
      { name: 'Rice', price: 300, qty: 1, hsn: '1006', gstRate: 5 },
      { name: 'Ghee', price: 300, qty: 1, hsn: '0405', gstRate: 12 }
    ]
  },
  {
    id: 1004,
    coupon: 'SAVE10',
    items: [
      { name: 'Rice', price: 1000, qty: 1, hsn: '1006', gstRate: 5 },
      { name: 'Ghee', price: 1240, qty: 1, hsn: '0405', gstRate: 12 }
    ]
  },
  {
    id: 1008,
    items: [
      { name: 'Tea', price: 500, qty: 2, hsn: '0902', gstRate: 18 },
      { name: 'Coffee', price: 400, qty: 1, hsn: '0901', gstRate: 18 }
    ]
  }
];

test('order #1001 invoice uses its mixed GST slabs without coupon', function () {
  var figures = invoice.computeInvoiceFigures(orders[0]);
  var checkout = pricing.computeTotals(orders[0].items, orders[0].coupon);
  assert.deepEqual(figures, {
    subtotal: 400, discount: 0, tax: 34, cgst: 17, sgst: 17, total: 434,
    rows: [
      { name: 'Rice', sku: '-', hsn: '1006', qty: 2, price: 100, gstPercent: 5, line: 200, lineTax: 10 },
      { name: 'Ghee', sku: '-', hsn: '0405', qty: 1, price: 200, gstPercent: 12, line: 200, lineTax: 24 }
    ]
  });
  assert.equal(checkout.tax, figures.tax);
  assert.equal(checkout.total, figures.total);
});

test('order #1002 invoice applies SAVE10 to subtotal before tax', function () {
  var figures = invoice.computeInvoiceFigures(orders[1]);
  var checkout = pricing.computeTotals(orders[1].items, orders[1].coupon);
  assert.deepEqual([figures.subtotal, figures.discount, figures.tax, figures.total], [600, 60, 45.9, 585.9]);
  assert.deepEqual([figures.subtotal, figures.discount, figures.tax, figures.total],
    [checkout.subtotal, checkout.discount, checkout.tax, checkout.total]);
});

test('order #1004 invoice applies the ₹150 SAVE10 cap before tax', function () {
  var figures = invoice.computeInvoiceFigures(orders[2]);
  var checkout = pricing.computeTotals(orders[2].items, orders[2].coupon);
  assert.deepEqual([figures.subtotal, figures.discount, figures.tax, figures.total], [2240, 150, 185.49, 2275.49]);
  assert.deepEqual([checkout.subtotal, checkout.discount, checkout.tax, checkout.total], [2240, 150, 185.49, 2275.49]);
});

test('CURRENT BEHAVIOUR: order #1008 invoices 18 percent lines without coupon', function () {
  var figures = invoice.computeInvoiceFigures(orders[3]);
  var checkout = pricing.computeTotals(orders[3].items, orders[3].coupon);
  assert.deepEqual([figures.subtotal, figures.discount, figures.tax, figures.total], [1400, 0, 252, 1652]);
  assert.deepEqual([checkout.subtotal, checkout.discount, checkout.tax, checkout.total], [1400, 0, 252, 1652]);
});

test('invoice matches checkout subtotal, capped discount, per-line GST, and total', function () {
  var checkout = pricing.computeTotals(correctCase.items, 'SAVE10');
  var figures = invoice.computeInvoiceFigures({ items: correctCase.items, coupon: 'SAVE10' });
  assert.equal(figures.subtotal, checkout.subtotal);
  assert.equal(figures.discount, checkout.discount);
  assert.equal(figures.tax, checkout.tax);
  assert.equal(figures.total, checkout.total);
  assert.deepEqual(figures.rows.map(function (row) { return [row.gstPercent, row.lineTax]; }),
    checkout.lines.map(function (line) { return [line.gstPercent, line.tax]; }));
});
