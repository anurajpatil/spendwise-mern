const mongoose = require('mongoose');

const CATEGORIES = ['Food', 'Transport', 'Rent', 'Shopping', 'Health', 'Entertainment', 'Other'];

const PAYMENT_METHODS = ['Cash', 'UPI', 'Card'];

const expenseSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, 'Title is required'],
      trim: true,
      maxlength: [100, 'Title must be at most 100 characters'],
    },
    amount: {
      type: Number,
      required: [true, 'Amount is required'],
      min: [0.01, 'Amount must be greater than 0'],
    },
    category: {
      type: String,
      enum: { values: CATEGORIES, message: 'Invalid category' },
      default: 'Other',
    },
    paymentMethod: {
      type: String,
      enum: { values: PAYMENT_METHODS, message: 'Invalid payment method' },
      default: 'Cash',
    },
    date: {
      type: Date,
      default: Date.now,
      validate: {
        validator: function(value) {
          return value <= new Date();
        },
        message: 'Date cannot be in the future',
      },
    },
    note: { type: String, trim: true, maxlength: [300, 'Note must be at most 300 characters'] },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Expense', expenseSchema);
module.exports.CATEGORIES = CATEGORIES;
