'use client';

import { useState } from 'react';
import { Pencil, Trash2 } from 'lucide-react';
import { Expense, CATEGORY_COLORS, CATEGORY_ICONS } from '../../lib/types';
import { formatCurrency, formatDate } from '../../lib/utils';
import ConfirmDialog from '../ui/ConfirmDialog';

interface Props {
  expense: Expense;
  onEdit: (expense: Expense) => void;
  onDelete: (id: string) => void;
}

export default function ExpenseRow({ expense, onEdit, onDelete }: Props) {
  const [confirmOpen, setConfirmOpen] = useState(false);
  const color = CATEGORY_COLORS[expense.category];
  const icon = CATEGORY_ICONS[expense.category];

  return (
    <>
      <div className="flex items-center gap-4 p-4 bg-white rounded-xl border border-gray-100 hover:border-gray-200 hover:shadow-sm transition-all group">
        <div
          className="flex-none w-10 h-10 rounded-xl flex items-center justify-center text-lg"
          style={{ backgroundColor: `${color}18` }}
        >
          {icon}
        </div>

        <div className="flex-1 min-w-0">
          <p className="font-medium text-gray-900 truncate">{expense.description}</p>
          <p className="text-sm text-gray-500">{formatDate(expense.date)}</p>
        </div>

        <div className="flex-none text-right hidden sm:block">
          <span
            className="inline-block px-2.5 py-0.5 rounded-full text-xs font-medium"
            style={{ backgroundColor: `${color}18`, color }}
          >
            {expense.category}
          </span>
        </div>

        <div className="flex-none text-right">
          <p className="font-semibold text-gray-900">{formatCurrency(expense.amount)}</p>
        </div>

        <div className="flex-none flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
          <button
            onClick={() => onEdit(expense)}
            className="p-1.5 rounded-lg text-gray-400 hover:text-indigo-600 hover:bg-indigo-50 transition-colors"
            title="Edit"
          >
            <Pencil size={15} />
          </button>
          <button
            onClick={() => setConfirmOpen(true)}
            className="p-1.5 rounded-lg text-gray-400 hover:text-red-500 hover:bg-red-50 transition-colors"
            title="Delete"
          >
            <Trash2 size={15} />
          </button>
        </div>
      </div>

      <ConfirmDialog
        open={confirmOpen}
        onClose={() => setConfirmOpen(false)}
        onConfirm={() => onDelete(expense.id)}
        title="Delete Expense"
        message={`Are you sure you want to delete "${expense.description}"? This cannot be undone.`}
        confirmLabel="Delete"
        dangerous
      />
    </>
  );
}
