var test = require('node:test');
var assert = require('node:assert/strict');
var dates = require('../lib/dates');
var ledger = require('../lib/ledger');
var orders = require('../lib/orders');

function orderDates(filters) {
  var db = { orders: [
    { id: 1, date: '15/03/2022' },
    { id: 2, date: '30/01/2022' },
    { id: 3, date: '28/12/2021' }
  ] };
  return orders.list(db, filters).map(function (order) { return order.date; });
}

function meeraDb() {
  return {
    customers: [{ id: 1, name: 'Meera', totalBilled: 2432.01, totalSettled: 1200, balance: 1232.01 }],
    settlements: [],
    nextSettlementId: 501
  };
}

test('CURRENT BEHAVIOUR: numeric settlement lowers the balance to 732.01', function () {
  var db = meeraDb();
  var result = ledger.recordSettlement(db, 1, 500);
  assert.equal(result.ok, true);
  assert.equal(db.customers[0].totalSettled, 1700);
  assert.equal(db.customers[0].balance, 732.01);
  assert.equal(db.settlements[0].amount, 500);
});

test('CURRENT BEHAVIOUR: zero and negative settlements are rejected before mutation', function () {
  [0, -500].forEach(function (amount) {
    var db = meeraDb();
    assert.deepEqual(ledger.recordSettlement(db, 1, amount), {
      ok: false,
      error: 'Settlement amount must be greater than zero'
    });
    assert.deepEqual(db, meeraDb());
  });
});

test('order history sorts newest first across months and years', function () {
  assert.deepEqual(orderDates(), ['15/03/2022', '30/01/2022', '28/12/2021']);
});

test('date-picker bounds are chronological and inclusive', function () {
  assert.deepEqual(orderDates({ from: '2022-01-30' }), ['15/03/2022', '30/01/2022']);
  assert.deepEqual(orderDates({ to: '2022-01-30' }), ['30/01/2022', '28/12/2021']);
  assert.deepEqual(orderDates({ from: '2022-01-30', to: '2022-03-15' }), ['15/03/2022', '30/01/2022']);
});

test('normalizeDateKey returns year-first keys and preserves fiscal-year calculation', function () {
  assert.equal(dates.normalizeDateKey('2022-03-15'), '2022-03-15');
  assert.equal(dates.normalizeDateKey(' 15/03/2022 '), '2022-03-15');
  assert.equal(dates.normalizeDateKey('9/4/2022'), '2022-04-09');
  assert.equal(dates.normalizeDateKey(), '');
  assert.equal(dates.getFiscalYear('31/03/2022'), 'FY21-22');
  assert.equal(dates.getFiscalYear('2022-04-01'), 'FY22-23');
});

test('string settlement lowers the balance to 732.01', function () {
  var db = meeraDb();
  var result = ledger.recordSettlement(db, 1, '500');
  assert.equal(result.ok, true);
  assert.equal(db.customers[0].totalSettled, 1700);
  assert.equal(db.customers[0].balance, 732.01);
  assert.equal(db.settlements[0].amount, 500);
});

test('invalid settlement amounts are rejected before mutation', function () {
  ['abc', 'Infinity', Infinity, NaN, ' ', null, true, [500]].forEach(function (amount) {
    var db = meeraDb();
    assert.equal(ledger.recordSettlement(db, 1, amount).ok, false);
    assert.deepEqual(db, meeraDb());
  });
});
