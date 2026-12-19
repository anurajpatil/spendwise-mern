const mongoose = require('mongoose');
const Expense = require('../models/Expense');

const ALLOWED = ['title', 'amount', 'category', 'date', 'note', 'paymentMethod'];
const pick = (body) => Object.fromEntries(ALLOWED.filter((k) => k in body).map((k) => [k, body[k]]));

const httpError = (status, message) => Object.assign(new Error(message), { status });
const assertId = (id) => {
  if (!mongoose.isValidObjectId(id)) throw httpError(400, 'Invalid expense id');
};

// Wraps async handlers so errors reach the error middleware
exports.wrap = (fn) => (req, res, next) => Promise.resolve(fn(req, res, next)).catch(next);

exports.list = async (req, res) => {
  const { category, from, to } = req.query;
  const filter = {};
  if (category) filter.category = category;
  if (from || to) {
    filter.date = {};
    if (from) filter.date.$gte = new Date(from);
    if (to) filter.date.$lte = new Date(to);
  }
  const expenses = await Expense.find(filter).sort({ date: -1, createdAt: -1 });
  res.json(expenses);
};

exports.create = async (req, res) => {
  const expense = await Expense.create(pick(req.body));
  res.status(201).json(expense);
};

exports.update = async (req, res) => {
  assertId(req.params.id);
  const expense = await Expense.findByIdAndUpdate(req.params.id, pick(req.body), {
    new: true,
    runValidators: true,
  });
  if (!expense) throw httpError(404, 'Expense not found');
  res.json(expense);
};

exports.remove = async (req, res) => {
  assertId(req.params.id);
  const expense = await Expense.findByIdAndDelete(req.params.id);
  if (!expense) throw httpError(404, 'Expense not found');
  res.status(204).end();
};

exports.summary = async (req, res) => {
  const byCategory = await Expense.aggregate([
    { $group: { _id: '$category', total: { $sum: '$amount' }, count: { $sum: 1 } } },
    { $sort: { total: -1 } },
  ]);
  const total = byCategory.reduce((s, c) => s + c.total, 0);
  res.json({
    total: Math.round(total * 100) / 100,
    byCategory: byCategory.map((c) => ({ category: c._id, total: Math.round(c.total * 100) / 100, count: c.count })),
  });
};
