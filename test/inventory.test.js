var test = require('node:test');
var assert = require('node:assert/strict');
var inventory = require('../lib/inventory');
var orders = require('../lib/orders');

test('accepts the last sellable unit', function () {
  assert.deepEqual(inventory.check([{ id: 1, name: 'Soap', stock: 1 }], [{ id: 1, qty: 1 }]), { ok: true });
});

test('rejects two units when one is sellable', function () {
  assert.deepEqual(inventory.check([{ id: 1, name: 'Soap', stock: 1 }], [{ id: 1, qty: 2 }]), {
    ok: false,
    msg: 'Soap is out of stock (1 sellable available)'
  });
});

test('CURRENT BEHAVIOUR: accepts a zero quantity in inventory.check', function () {
  assert.deepEqual(inventory.check([{ id: 1, stock: 1 }], [{ id: 1, qty: 0 }]), { ok: true });
});

test('accepts one unit when three of four are reserved', function () {
  assert.deepEqual(inventory.check([{ id: 1, name: 'Soap', stock: 4, reserved: 3 }], [{ id: 1, qty: 1 }]), { ok: true });
});

test('cancelling a pending order restores stock and preserves reserved units', function () {
  var product = { id: 1, sku: 'SOAP', name: 'Soap', hsn: '3401', price: 20, stock: 4, reserved: 1 };
  var items = [{ id: product.id, sku: product.sku, name: product.name, hsn: product.hsn, price: product.price, qty: 2 }];
  var db = { products: [product], orders: [] };

  assert.deepEqual([product.stock, product.reserved], [4, 1]);
  inventory.reserve(db.products, items);
  assert.deepEqual([product.stock, product.reserved], [2, 1]);

  db.orders.push({ id: 1001, status: 'pending', paymentMode: 'cash', items: items });
  var result = orders.cancel(db, 1001);
  assert.equal(result.ok, true);
  assert.equal(result.order.status, 'cancelled');
  assert.deepEqual([product.stock, product.reserved], [4, 1]);
});

test('accepts a line for all sellable units', function () {
  var products = [{ id: 1, name: 'Soap', stock: 4, reserved: 2 }];
  assert.deepEqual(inventory.check(products, [{ id: 1, qty: 2 }]), { ok: true });
});

test('accepts split lines totaling exactly the sellable quantity', function () {
  var products = [{ id: 1, name: 'Soap', stock: 4, reserved: 2 }];
  assert.deepEqual(inventory.check(products, [{ id: 1, qty: 1 }, { id: 1, qty: 1 }]), { ok: true });
});

test('rejects split lines totaling more than the sellable quantity', function () {
  var products = [{ id: 1, name: 'Soap', stock: 4, reserved: 2 }];
  assert.equal(inventory.check(products, [{ id: 1, qty: 1 }, { id: '1', qty: 1 }, { id: 1, qty: 1 }]).ok, false);
});

test('returns the last sellable unit to stock exactly once', function () {
  var product = { id: 1, sku: 'SOAP', name: 'Soap', hsn: '3401', price: 20, stock: 4, reserved: 3 };
  var items = [{ id: product.id, sku: product.sku, name: product.name, hsn: product.hsn, price: product.price, qty: 1 }];
  var db = { products: [product], orders: [] };

  inventory.reserve(db.products, items);
  db.orders.push({ id: 1001, status: 'pending', paymentMode: 'cash', items: items });
  assert.deepEqual([product.stock, product.reserved], [3, 3]);
  assert.equal(orders.cancel(db, 1001).ok, true);
  assert.deepEqual([product.stock, product.reserved], [4, 3]);
  assert.equal(orders.cancel(db, 1001).ok, false);
  assert.deepEqual([product.stock, product.reserved], [4, 3]);
});
