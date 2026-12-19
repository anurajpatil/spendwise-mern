const mongoose = require('mongoose');
const request = require('supertest');
const { MongoMemoryServer } = require('mongodb-memory-server');
const app = require('../src/app');
const Expense = require('../src/models/Expense');

let mongod;
beforeAll(async () => {
  mongod = await MongoMemoryServer.create();
  await mongoose.connect(mongod.getUri());
});
afterAll(async () => {
  await mongoose.disconnect();
  await mongod.stop();
});
beforeEach(() => Expense.deleteMany({}));

const valid = { title: 'Lunch', amount: 120.5, category: 'Food', paymentMethod: 'Card' };

describe('Expenses API', () => {
  test('creates an expense with paymentMethod', async () => {
    const res = await request(app).post('/api/expenses').send(valid);
    expect(res.status).toBe(201);
    expect(res.body.paymentMethod).toBe('Card');
    expect(await Expense.countDocuments()).toBe(1);
  });

  test('defaults paymentMethod to Cash when omitted', async () => {
    const { paymentMethod, ...rest } = valid;
    const res = await request(app).post('/api/expenses').send(rest);
    expect(res.status).toBe(201);
    expect(res.body.paymentMethod).toBe('Cash');
  });

  test('rejects invalid paymentMethod with 400', async () => {
    const res = await request(app).post('/api/expenses').send({ ...valid, paymentMethod: 'Bitcoin' });
    expect(res.status).toBe(400);
    expect(res.body.details).toContain('Invalid payment method');
  });

  test('rejects a future date with 400', async () => {
    const tomorrow = new Date();
    tomorrow.setDate(tomorrow.getDate() + 1);
    const res = await request(app).post('/api/expenses').send({ ...valid, date: tomorrow.toISOString() });
    expect(res.status).toBe(400);
    expect(res.body.details).toContain('Date cannot be in the future');
  });

  test('rejects invalid input with 400', async () => {
    const res = await request(app).post('/api/expenses').send({ title: '', amount: -5, category: 'Nope' });
    expect(res.status).toBe(400);
    expect(res.body.details.length).toBeGreaterThanOrEqual(3);
  });

  test('lists and filters by category', async () => {
    await Expense.create([valid, { title: 'Bus', amount: 20, category: 'Transport' }]);
    const all = await request(app).get('/api/expenses');
    expect(all.body).toHaveLength(2);
    const food = await request(app).get('/api/expenses?category=Food');
    expect(food.body).toHaveLength(1);
  });

  test('updates an expense and validates', async () => {
    const { _id } = await Expense.create(valid);
    const ok = await request(app).put(`/api/expenses/${_id}`).send({ amount: 99 });
    expect(ok.status).toBe(200);
    expect(ok.body.amount).toBe(99);
    const bad = await request(app).put(`/api/expenses/${_id}`).send({ amount: 0 });
    expect(bad.status).toBe(400);
  });

  test('deletes; 404 for missing; 400 for bad id', async () => {
    const { _id } = await Expense.create(valid);
    expect((await request(app).delete(`/api/expenses/${_id}`)).status).toBe(204);
    expect((await request(app).delete(`/api/expenses/${_id}`)).status).toBe(404);
    expect((await request(app).delete('/api/expenses/abc')).status).toBe(400);
  });

  test('summary totals by category', async () => {
    await Expense.create([valid, { title: 'Dinner', amount: 80, category: 'Food' }, { title: 'Bus', amount: 20, category: 'Transport' }]);
    const res = await request(app).get('/api/expenses/summary');
    expect(res.body.total).toBe(220.5);
    expect(res.body.byCategory[0]).toMatchObject({ category: 'Food', total: 200.5, count: 2 });
  });
});
