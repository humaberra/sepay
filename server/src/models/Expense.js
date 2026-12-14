// Expense model — Module B (Azra)
// All money values are INTEGERS in kuruş (125.50 ₺ → 12550).
import mongoose from 'mongoose';

export const CATEGORIES = ['Food', 'Rent', 'Bills', 'Transport', 'Shopping', 'Entertainment', 'Other'];
export const CURRENCIES = ['TRY', 'EUR', 'USD', 'GBP'];

// Makes sure a money value is a whole number (kuruş)
const integer = {
  validator: Number.isInteger,
  message: '{PATH} must be a whole number (in kuruş)',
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
    group: { type: mongoose.Schema.Types.ObjectId, ref: 'Group', required: true },
    description: { type: String, required: true, trim: true, maxlength: 100 },
    category: { type: String, enum: CATEGORIES, default: 'Other' },

    // Amount in TRY (kuruş). Balances and reports use THIS field.
    amount: { type: Number, required: true, min: 1, validate: integer },

    // What the user actually entered, e.g. 4500 = 45.00 €
    originalAmount: { type: Number, required: true, min: 1, validate: integer },
    currency: { type: String, enum: CURRENCIES, default: 'TRY' },
    exchangeRate: { // 1 unit of currency = ? TRY (1 for TRY)
      type: Number,
      default: 1,
      validate: { validator: (rate) => rate > 0, message: 'Exchange rate must be greater than 0' },
    },

    paidBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    date: { type: Date, default: Date.now },

    shares: {
      type: [shareSchema],
      validate: {
        validator: (arr) => arr.length > 0,
        message: 'There must be at least one participant',
      },
    },

    createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  },
  { timestamps: true } // adds createdAt and updatedAt automatically
);

// The list query filters by group and sorts by date → one combined index
expenseSchema.index({ group: 1, date: -1 });

// Safety check: the shares must always add up to the total amount
expenseSchema.pre('validate', function () {
  const total = this.shares.reduce((sum, share) => sum + share.amount, 0);
  if (this.shares.length > 0 && total !== this.amount) {
    this.invalidate('shares', 'The shares must add up to the total amount');
  }
});

export const Expense = mongoose.model('Expense', expenseSchema);
export default Expense;
