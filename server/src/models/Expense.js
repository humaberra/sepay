// Expense model — Module B (Azra)
// All money values are INTEGERS in kuruş (125.50 ₺ → 12550).
import mongoose from 'mongoose';

export const CATEGORIES = ['Food', 'Rent', 'Bills', 'Transport', 'Shopping', 'Entertainment', 'Other'];
export const CURRENCIES = ['TRY', 'EUR', 'USD', 'GBP'];

// Makes sure a money value is a whole number (kuruş)
const integer = {
  validator: Number.isInteger,
  message: '{PATH} kuruş cinsinden tam sayı olmalı',
};

// One participant's share: { user, amount }
const shareSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    amount: { type: Number, required: true, min: 0, validate: integer },
  },
  { _id: false } // shares don't need their own id
);

const expenseSchema = new mongoose.Schema(
  {
    group: { type: mongoose.Schema.Types.ObjectId, ref: 'Group', required: true, index: true },
    description: { type: String, required: true, trim: true, maxlength: 100 },
    category: { type: String, enum: CATEGORIES, default: 'Other' },

    // Amount in TRY (kuruş). Balances and reports use THIS field.
    amount: { type: Number, required: true, min: 1, validate: integer },

    // What the user actually entered, e.g. 4500 = 45.00 €
    originalAmount: { type: Number, required: true, min: 1, validate: integer },
    currency: { type: String, enum: CURRENCIES, default: 'TRY' },
    exchangeRate: { type: Number, default: 1, min: 0 }, // 1 unit of currency = ? TRY (1 for TRY)

    paidBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    date: { type: Date, default: Date.now },

    shares: {
      type: [shareSchema],
      validate: {
        validator: (arr) => arr.length > 0,
        message: 'En az bir katılımcı olmalı',
      },
    },

    createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  },
  { timestamps: true } // adds createdAt and updatedAt automatically
);

export const Expense = mongoose.model('Expense', expenseSchema);
export default Expense;
