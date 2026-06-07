import React, { useState, useEffect } from 'react';
import { X } from 'lucide-react';

const CATEGORIES = {
  income: ['Salary', 'Business', 'Investments', 'Freelance', 'Gifts', 'Other'],
  expense: ['Food & Dining', 'Housing & Rent', 'Utilities', 'Transportation', 'Entertainment', 'Healthcare', 'Shopping', 'Education', 'Other']
};

export default function TransactionForm({ isOpen, onClose, onSave, editingTransaction }) {
  const [type, setType] = useState('expense');
  const [amount, setAmount] = useState('');
  const [category, setCategory] = useState('');
  const [date, setDate] = useState(() => new Date().toISOString().split('T')[0]);
  const [description, setDescription] = useState('');
  const [errors, setErrors] = useState({});

  useEffect(() => {
    if (editingTransaction) {
      setType(editingTransaction.type);
      setAmount(editingTransaction.amount.toString());
      setCategory(editingTransaction.category);
      setDate(editingTransaction.date);
      setDescription(editingTransaction.description);
      setErrors({});
    } else {
      // Reset form
      setType('expense');
      setAmount('');
      setCategory('');
      setDate(new Date().toISOString().split('T')[0]);
      setDescription('');
      setErrors({});
    }
  }, [editingTransaction, isOpen]);

  // Adjust category if type changes and current category isn't valid for new type
  useEffect(() => {
    if (!editingTransaction) {
      setCategory(CATEGORIES[type][0]);
    }
  }, [type, editingTransaction]);

  if (!isOpen) return null;

  const validate = () => {
    const newErrors = {};
    if (!amount || isNaN(Number(amount)) || Number(amount) <= 0) {
      newErrors.amount = 'Please enter a valid positive number';
    }
    if (!category) {
      newErrors.category = 'Please select a category';
    }
    if (!date) {
      newErrors.date = 'Please select a date';
    }
    if (!description.trim()) {
      newErrors.description = 'Please enter a brief description';
    }
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!validate()) return;

    onSave({
      id: editingTransaction ? editingTransaction.id : undefined,
      type,
      amount: parseFloat(amount),
      category,
      date,
      description: description.trim()
    });
    onClose();
  };

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal-content" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <h2 className="modal-title">
            {editingTransaction ? 'Edit Transaction' : 'Add Transaction'}
          </h2>
          <button className="modal-close-btn" onClick={onClose} aria-label="Close modal">
            <X size={20} />
          </button>
        </div>

        <form onSubmit={handleSubmit}>
          {/* Transaction Type Toggle */}
          <div className="type-toggle-group">
            <button
              type="button"
              className={`type-toggle-btn ${type === 'expense' ? 'active expense' : ''}`}
              onClick={() => setType('expense')}
            >
              Expense
            </button>
            <button
              type="button"
              className={`type-toggle-btn ${type === 'income' ? 'active income' : ''}`}
              onClick={() => setType('income')}
            >
              Income
            </button>
          </div>

          <div className="form-group-row">
            {/* Amount Input */}
            <div className="form-group">
              <label htmlFor="amount" className="form-label">Amount ($)</label>
              <input
                type="number"
                id="amount"
                className="form-input"
                step="0.01"
                placeholder="0.00"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
              />
              {errors.amount && <span className="form-error">{errors.amount}</span>}
            </div>

            {/* Date Input */}
            <div className="form-group">
              <label htmlFor="date" className="form-label">Date</label>
              <input
                type="date"
                id="date"
                className="form-input"
                value={date}
                onChange={(e) => setDate(e.target.value)}
              />
              {errors.date && <span className="form-error">{errors.date}</span>}
            </div>
          </div>

          {/* Category Dropdown */}
          <div className="form-group">
            <label htmlFor="category" className="form-label">Category</label>
            <select
              id="category"
              className="form-select"
              value={category}
              onChange={(e) => setCategory(e.target.value)}
            >
              {CATEGORIES[type].map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>
            {errors.category && <span className="form-error">{errors.category}</span>}
          </div>

          {/* Description Input */}
          <div className="form-group">
            <label htmlFor="description" className="form-label">Description</label>
            <input
              type="text"
              id="description"
              className="form-input"
              placeholder="e.g. Grocery shopping, Salary payout"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
            />
            {errors.description && <span className="form-error">{errors.description}</span>}
          </div>

          {/* Form Actions */}
          <div className="form-actions">
            <button type="button" className="btn-secondary" onClick={onClose}>
              Cancel
            </button>
            <button type="submit" className="btn-primary">
              {editingTransaction ? 'Save Changes' : 'Add Transaction'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
