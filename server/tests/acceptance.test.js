const request = require('supertest');
const mongoose = require('mongoose');
const { MongoMemoryServer } = require('mongodb-memory-server');

process.env.NODE_ENV = 'test';
process.env.JWT_SECRET = 'test-secret-key';
process.env.JWT_EXPIRES_IN = '1d';

const app = require('../src/app');
const Product = require('../src/models/Product');
const Movement = require('../src/models/Movement');
const { formatINR, mulDivRound, rupeesToPaise } = require('../src/utils/money');
const { validateSku } = require('../src/utils/sku');
const { toIstDateString } = require('../src/utils/ist');

let mongoServer;

beforeAll(async () => {
  mongoServer = await MongoMemoryServer.create();
  await mongoose.connect(mongoServer.getUri());
}, 120000);

afterEach(async () => {
  if (mongoose.connection.readyState === 1) {
    const collections = mongoose.connection.collections;
    for (const key of Object.keys(collections)) {
      await collections[key].deleteMany({});
    }
  }
});

afterAll(async () => {
  await mongoose.disconnect();
  if (mongoServer) {
    await mongoServer.stop();
  }
}, 30000);

const registerOwner = async (suffix = '1') => {
  const res = await request(app)
    .post('/api/auth/register')
    .send({
      name: `Owner ${suffix}`,
      shopName: `Shop ${suffix}`,
      email: `owner${suffix}@example.com`,
      password: 'password123',
    });
  expect(res.status).toBe(201);
  return res.body;
};

describe('Unit tests: Money, SKU, IST utilities', () => {
  test('formatINR formats Indian digit grouping with 2 decimals', () => {
    expect(formatINR(123456750)).toBe('₹12,34,567.50');
    expect(formatINR(99)).toBe('₹0.99');
    expect(formatINR(135600)).toBe('₹1,356.00');
    expect(formatINR(-135600)).toBe('-₹1,356.00');
    expect(formatINR(0)).toBe('₹0.00');
  });

  test('mulDivRound rounds half up using BigInt', () => {
    expect(mulDivRound(90000, 100, 118)).toBe(76271);
    expect(mulDivRound(165000, 6, 15)).toBe(66000);
    expect(mulDivRound(1, 1, 2)).toBe(1);
    expect(mulDivRound(3, 1, 2)).toBe(2);
  });

  test('rupeesToPaise parses string without float inaccuracy', () => {
    expect(rupeesToPaise('1356.00')).toBe(135600);
    expect(rupeesToPaise('19.99')).toBe(1999);
    expect(rupeesToPaise('0.5')).toBe(50);
    expect(() => rupeesToPaise('12.345')).toThrow();
    expect(() => rupeesToPaise('-10')).toThrow();
  });

  test('SKU validation: 4 valid and 2 invalid cases from section 4.5', () => {
    expect(validateSku('ELE-0042-3', 'Electronics').valid).toBe(true);
    expect(validateSku('STA-1907-2', 'Stationery').valid).toBe(true);
    expect(validateSku('ACC-0008-3', 'Accessories').valid).toBe(true);
    expect(validateSku('ELE-0016-X', 'Electronics').valid).toBe(true);

    expect(validateSku('ELE-0042-4', 'Electronics').valid).toBe(false);
    expect(validateSku('STA-0042-3', 'Stationery').valid).toBe(false);
  });

  test('IST date: 2026-12-08T19:00:00Z belongs to 2026-12-09', () => {
    expect(toIstDateString(new Date('2026-12-08T19:00:00Z'))).toBe('2026-12-09');
  });
});

describe('Auth, Ownership, Low Stock, Cascade Delete', () => {
  test('Protected route without token returns 401', async () => {
    const res = await request(app).get('/api/products');
    expect(res.status).toBe(401);
  });

  test('Admin route returns 403 for owner', async () => {
    const { token } = await registerOwner('1');
    const res = await request(app)
      .get('/api/admin/owners')
      .set('Authorization', `Bearer ${token}`);
    expect(res.status).toBe(403);
  });

  test('Ownership isolation: another owner gets 404', async () => {
    const owner1 = await registerOwner('1');
    const owner2 = await registerOwner('2');

    const created = await request(app)
      .post('/api/products')
      .set('Authorization', `Bearer ${owner1.token}`)
      .send({
        name: 'USB Cable',
        sku: 'ELE-0042-3',
        category: 'Electronics',
        sellingPrice: 15000,
      });
    expect(created.status).toBe(201);
    const productId = created.body.product._id;

    const getRes = await request(app)
      .get(`/api/products/${productId}`)
      .set('Authorization', `Bearer ${owner2.token}`);
    expect(getRes.status).toBe(404);

    const delRes = await request(app)
      .delete(`/api/products/${productId}`)
      .set('Authorization', `Bearer ${owner2.token}`);
    expect(delRes.status).toBe(404);
  });

  test('Low stock is strictly quantity < lowStockThreshold (qty 5 / threshold 5 is NOT low)', async () => {
    const { token } = await registerOwner('1');

    const p1 = await request(app)
      .post('/api/products')
      .set('Authorization', `Bearer ${token}`)
      .send({
        name: 'Notebook',
        sku: 'STA-1907-2',
        category: 'Stationery',
        sellingPrice: 5000,
        lowStockThreshold: 5,
      });
    const id1 = p1.body.product._id;

    await request(app)
      .post(`/api/products/${id1}/movements`)
      .set('Authorization', `Bearer ${token}`)
      .send({ type: 'in', quantity: 5, unitCost: 3000 });

    const lowRes1 = await request(app)
      .get('/api/products?lowStock=true')
      .set('Authorization', `Bearer ${token}`);
    expect(lowRes1.status).toBe(200);
    expect(lowRes1.body.products).toHaveLength(0);

    await request(app)
      .post(`/api/products/${id1}/movements`)
      .set('Authorization', `Bearer ${token}`)
      .send({ type: 'sale', quantity: 1 });

    const lowRes2 = await request(app)
      .get('/api/products?lowStock=true')
      .set('Authorization', `Bearer ${token}`);
    expect(lowRes2.status).toBe(200);
    expect(lowRes2.body.products).toHaveLength(1);
    expect(lowRes2.body.products[0].quantity).toBe(4);
  });

  test('Cascade delete removes all movements for deleted product', async () => {
    const { token } = await registerOwner('1');
    const created = await request(app)
      .post('/api/products')
      .set('Authorization', `Bearer ${token}`)
      .send({
        name: 'Mouse',
        sku: 'ELE-0042-3',
        category: 'Electronics',
        sellingPrice: 50000,
      });
    const productId = created.body.product._id;

    await request(app)
      .post(`/api/products/${productId}/movements`)
      .set('Authorization', `Bearer ${token}`)
      .send({ type: 'in', quantity: 10, unitCost: 30000 });

    expect(await Movement.countDocuments({ product: productId })).toBe(1);

    const delRes = await request(app)
      .delete(`/api/products/${productId}`)
      .set('Authorization', `Bearer ${token}`);
    expect(delRes.status).toBe(200);
    expect(await Product.findById(productId)).toBeNull();
    expect(await Movement.countDocuments({ product: productId })).toBe(0);
  });
});

describe('Acceptance sequence (4.7a), Concurrency, and IST Sales Report', () => {
  test('Full costing sequence from section 4.7a', async () => {
    const { token } = await registerOwner('1');

    const prodRes = await request(app)
      .post('/api/products')
      .set('Authorization', `Bearer ${token}`)
      .send({
        name: 'Power Bank',
        sku: 'ELE-0042-3',
        category: 'Electronics',
        sellingPrice: 15000,
      });
    expect(prodRes.status).toBe(201);
    const id = prodRes.body.product._id;

    // 1. Stock in 10 at ₹100.00 -> qty 10, value ₹1,000.00
    const step1 = await request(app)
      .post(`/api/products/${id}/movements`)
      .set('Authorization', `Bearer ${token}`)
      .send({ type: 'in', quantity: 10, unitCost: 10000 });
    expect(step1.status).toBe(201);
    expect(step1.body.product.quantity).toBe(10);
    expect(step1.body.product.stockValue).toBe(100000);

    // 2. Stock in 5 at ₹130.00 -> qty 15, value ₹1,650.00
    const step2 = await request(app)
      .post(`/api/products/${id}/movements`)
      .set('Authorization', `Bearer ${token}`)
      .send({ type: 'in', quantity: 5, unitCost: 13000 });
    expect(step2.status).toBe(201);
    expect(step2.body.product.quantity).toBe(15);
    expect(step2.body.product.stockValue).toBe(165000);

    // 3. Sale of 6 -> taxable 76271, gst 13729, costRemoved 66000, profit 10271, qty 9, value 99000
    const step3 = await request(app)
      .post(`/api/products/${id}/movements`)
      .set('Authorization', `Bearer ${token}`)
      .send({ type: 'sale', quantity: 6 });
    expect(step3.status).toBe(201);
    expect(step3.body.movement.taxable).toBe(76271);
    expect(step3.body.movement.gst).toBe(13729);
    expect(step3.body.movement.costRemoved).toBe(66000);
    expect(step3.body.movement.profit).toBe(10271);
    expect(step3.body.product.quantity).toBe(9);
    expect(step3.body.product.stockValue).toBe(99000);

    // 4. Stock in 3 at ₹122.00 -> qty 12, value ₹1,356.00
    const step4 = await request(app)
      .post(`/api/products/${id}/movements`)
      .set('Authorization', `Bearer ${token}`)
      .send({ type: 'in', quantity: 3, unitCost: 12200 });
    expect(step4.status).toBe(201);
    expect(step4.body.product.quantity).toBe(12);
    expect(step4.body.product.stockValue).toBe(135600);

    // 5. Sale of 13 -> 400, nothing changes, no movement written
    const step5 = await request(app)
      .post(`/api/products/${id}/movements`)
      .set('Authorization', `Bearer ${token}`)
      .send({ type: 'sale', quantity: 13 });
    expect(step5.status).toBe(400);
    expect(step5.body.message).toMatch(/Insufficient stock/i);

    const finalProduct = await Product.findById(id);
    expect(finalProduct.quantity).toBe(12);
    expect(finalProduct.stockValue).toBe(135600);

    const movements = await Movement.find({ product: id });
    expect(movements).toHaveLength(4);
    const sumQty = movements.reduce((acc, m) => acc + m.quantity, 0);
    const sumVal = movements.reduce((acc, m) => acc + m.valueChange, 0);
    expect(sumQty).toBe(finalProduct.quantity);
    expect(sumVal).toBe(finalProduct.stockValue);
  });

  test('Concurrency: quantity 5, two simultaneous sales of 5 -> one 201, one 400, final qty 0', async () => {
    const { token } = await registerOwner('1');
    const prodRes = await request(app)
      .post('/api/products')
      .set('Authorization', `Bearer ${token}`)
      .send({
        name: 'Charger',
        sku: 'ACC-0008-3',
        category: 'Accessories',
        sellingPrice: 50000,
      });
    const id = prodRes.body.product._id;

    await request(app)
      .post(`/api/products/${id}/movements`)
      .set('Authorization', `Bearer ${token}`)
      .send({ type: 'in', quantity: 5, unitCost: 30000 });

    const [r1, r2] = await Promise.all([
      request(app)
        .post(`/api/products/${id}/movements`)
        .set('Authorization', `Bearer ${token}`)
        .send({ type: 'sale', quantity: 5 }),
      request(app)
        .post(`/api/products/${id}/movements`)
        .set('Authorization', `Bearer ${token}`)
        .send({ type: 'sale', quantity: 5 }),
    ]);

    const statuses = [r1.status, r2.status].sort((a, b) => a - b);
    expect(statuses).toEqual([201, 400]);

    const finalProduct = await Product.findById(id);
    expect(finalProduct.quantity).toBe(0);
    expect(finalProduct.stockValue).toBe(0);
  });

  test('Sales report IST date boundary: 2026-12-08T19:00:00Z shows as 2026-12-09', async () => {
    const { token } = await registerOwner('1');
    const prodRes = await request(app)
      .post('/api/products')
      .set('Authorization', `Bearer ${token}`)
      .send({
        name: 'Adapter',
        sku: 'ELE-0016-X',
        category: 'Electronics',
        sellingPrice: 20000,
      });
    const id = prodRes.body.product._id;

    await request(app)
      .post(`/api/products/${id}/movements`)
      .set('Authorization', `Bearer ${token}`)
      .send({ type: 'in', quantity: 5, unitCost: 10000 });

    const saleRes = await request(app)
      .post(`/api/products/${id}/movements`)
      .set('Authorization', `Bearer ${token}`)
      .send({ type: 'sale', quantity: 1 });
    expect(saleRes.status).toBe(201);

    await Movement.collection.updateOne(
      { _id: new mongoose.Types.ObjectId(saleRes.body.movement._id) },
      { $set: { createdAt: new Date('2026-12-08T19:00:00Z') } }
    );

    const reportRes = await request(app)
      .get('/api/sales?from=2026-12-09&to=2026-12-09')
      .set('Authorization', `Bearer ${token}`);
    expect(reportRes.status).toBe(200);
    expect(reportRes.body.sales).toHaveLength(1);
    expect(reportRes.body.sales[0].istDate).toBe('2026-12-09');
  });
});
