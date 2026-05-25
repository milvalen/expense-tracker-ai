'use client';

import { useState, useEffect } from 'react';
import { ExpenseFormData, CATEGORIES, Category, Expense } from '../../lib/types';
import { format } from 'date-fns';

interface Props {
  initialData?: Expense;
  onSubmit: (data: ExpenseFormData) => void;
  onCancel: () => void;
}

const EMPTY: ExpenseFormData = {
  date: format(new Date(), 'yyyy-MM-dd'),
  amount: '',
  category: 'Food',
  description: '',
};

interface Errors {
  date?: string;
  amount?: string;
  description?: string;
}

export default function ExpenseForm({ initialData, onSubmit, onCancel }: Props) {
  const [form, setForm] = useState<ExpenseFormData>(EMPTY);
  const [errors, setErrors] = useState<Errors>({});
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (initialData) {
      setForm({
        date: initialData.date,
        amount: initialData.amount.toString(),
        category: initialData.category,
        description: initialData.description,
      });
    } else {
      setForm(EMPTY);
    }
    setErrors({});
  }, [initialData]);

  function validate(): boolean {
    const errs: Errors = {};
    if (!form.date) errs.date = 'Date is required';
    const amt = parseFloat(form.amount);
    if (!form.amount) errs.amount = 'Amount is required';
    else if (isNaN(amt) || amt <= 0) errs.amount = 'Amount must be a positive number';
    else if (amt > 1_000_000) errs.amount = 'Amount too large';
    if (!form.description.trim()) errs.description = 'Description is required';
    else if (form.description.trim().length > 200) errs.description = 'Max 200 characters';
    setErrors(errs);
    return Object.keys(errs).length === 0;
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!validate()) return;
    setSubmitting(true);
    await new Promise((r) => setTimeout(r, 120));
    onSubmit(form);
    setSubmitting(false);
  }

  function field(key: keyof ExpenseFormData, value: string) {
    setForm((f) => ({ ...f, [key]: value }));
    if (errors[key as keyof Errors]) setErrors((e) => ({ ...e, [key]: undefined }));
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">Date</label>
        <input
          type="date"
          value={form.date}
          onChange={(e) => field('date', e.target.value)}
          max={format(new Date(), 'yyyy-MM-dd')}
          className={`w-full px-3 py-2 rounded-lg border text-gray-900 bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500 transition ${
            errors.date ? 'border-red-400' : 'border-gray-300'
          }`}
        />
        {errors.date && <p className="mt-1 text-xs text-red-500">{errors.date}</p>}
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">Amount</label>
        <div className="relative">
          <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500 font-medium">$</span>
          <input
            type="number"
            step="0.01"
            min="0.01"
            placeholder="0.00"
            value={form.amount}
            onChange={(e) => field('amount', e.target.value)}
            className={`w-full pl-7 pr-3 py-2 rounded-lg border text-gray-900 bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500 transition ${
              errors.amount ? 'border-red-400' : 'border-gray-300'
            }`}
          />
        </div>
        {errors.amount && <p className="mt-1 text-xs text-red-500">{errors.amount}</p>}
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">Category</label>
        <select
          value={form.category}
          onChange={(e) => field('category', e.target.value as Category)}
          className="w-full px-3 py-2 rounded-lg border border-gray-300 text-gray-900 bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500 transition"
        >
          {CATEGORIES.map((c) => (
            <option key={c} value={c}>{c}</option>
          ))}
        </select>
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">Description</label>
        <input
          type="text"
          placeholder="What did you spend on?"
          value={form.description}
          onChange={(e) => field('description', e.target.value)}
          maxLength={200}
          className={`w-full px-3 py-2 rounded-lg border text-gray-900 bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500 transition ${
            errors.description ? 'border-red-400' : 'border-gray-300'
          }`}
        />
        <div className="flex justify-between mt-1">
          {errors.description ? (
            <p className="text-xs text-red-500">{errors.description}</p>
          ) : <span />}
          <span className="text-xs text-gray-400">{form.description.length}/200</span>
        </div>
      </div>

      <div className="flex gap-3 pt-2">
        <button
          type="button"
          onClick={onCancel}
          className="flex-1 px-4 py-2.5 rounded-lg border border-gray-300 text-gray-700 font-medium hover:bg-gray-50 transition-colors"
        >
          Cancel
        </button>
        <button
          type="submit"
          disabled={submitting}
          className="flex-1 px-4 py-2.5 rounded-lg bg-indigo-600 text-white font-medium hover:bg-indigo-700 disabled:opacity-60 transition-colors"
        >
          {submitting ? 'Saving…' : initialData ? 'Save Changes' : 'Add Expense'}
        </button>
      </div>
    </form>
  );
}
