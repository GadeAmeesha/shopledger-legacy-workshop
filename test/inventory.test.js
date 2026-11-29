const assert = require('node:assert/strict');
const test = require('node:test');
const inventory = require('../lib/inventory');
const orders = require('../lib/orders');

test('allows a sale of the last sellable unit', () => {
  const products = [{ id: 1, name: 'Rice', stock: 1, reserved: 0 }];

  assert.deepEqual(inventory.check(products, [{ id: 1, qty: 1 }]), { ok: true });
});

test('allows the exact sellable quantity while keeping reserved units', () => {
  const product = { id: 1, name: 'Rice', stock: 5, reserved: 2 };
  const products = [product];

  assert.equal(inventory.getSellableStock(product), 3);
  assert.deepEqual(inventory.check(products, [{ id: 1, qty: 2 }]), { ok: true });
  const items = [{ id: 1, qty: 3 }];
  assert.deepEqual(inventory.check(products, items), { ok: true });
  inventory.reserve(products, items);
  assert.equal(product.stock, 2);
  assert.equal(product.reserved, 2);
  assert.equal(inventory.getSellableStock(product), 0);
});

test('rejects a quantity greater than sellable stock even if physical stock covers it', () => {
  const products = [{ id: 1, name: 'Rice', stock: 5, reserved: 2 }];

  assert.deepEqual(inventory.check(products, [{ id: 1, qty: 4 }]), {
    ok: false,
    msg: 'Rice is out of stock (3 sellable available)'
  });
});

test('cancels a pending order and restores physical stock exactly once', () => {
  const product = { id: 1, name: 'Rice', stock: 5, reserved: 2 };
  const db = { products: [product], orders: [], nextOrderId: 1001 };
  const items = [{ id: 1, qty: 2 }];

  assert.deepEqual(inventory.check(db.products, items), { ok: true });
  inventory.reserve(db.products, items);
  const order = orders.add(db, { items, status: 'pending' });
  assert.equal(product.stock, 3);
  assert.equal(product.reserved, 2);
  assert.equal(order.status, 'pending');

  const result = orders.cancel(db, order.id, 'Customer changed their mind');

  assert.equal(result.ok, true);
  assert.equal(result.order.status, 'cancelled');
  assert.equal(result.order.cancelReason, 'Customer changed their mind');
  assert.equal(product.stock, 5);
  assert.equal(product.reserved, 2);
  assert.equal(inventory.getSellableStock(product), 3);

  const repeatedCancellation = orders.cancel(db, order.id);
  assert.equal(repeatedCancellation.ok, false);
  assert.equal(product.stock, 5);
  assert.equal(product.reserved, 2);
});

test('cancelling a completed order with productId restores physical stock and keeps reservations', () => {
  const product = { id: 1, name: 'Rice', stock: 3, reserved: 2 };
  const order = { id: 1001, status: 'completed', items: [{ productId: 1, qty: 1 }] };
  const db = { products: [product], orders: [order] };

  const result = orders.cancel(db, order.id);

  assert.equal(result.ok, true);
  assert.equal(result.order.status, 'cancelled');
  assert.equal(product.stock, 4);
  assert.equal(product.reserved, 2);
});

test('rejects repeated product lines when their combined quantity exceeds sellable stock', () => {
  const products = [{ id: 1, name: 'Rice', stock: 5, reserved: 2 }];
  const items = [{ id: 1, qty: 2 }, { id: 1, qty: 2 }];

  assert.deepEqual(inventory.check(products, items), {
    ok: false,
    msg: 'Rice is out of stock (3 sellable available)'
  });
});
