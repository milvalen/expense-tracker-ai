'use client';

import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import { Expense, CATEGORY_COLORS, CATEGORY_ICONS } from '../../lib/types';
import { formatCurrency, formatDate } from '../../lib/utils';

interface Props {
  expenses: Expense[];
}

export default function RecentExpenses({ expenses }: Props) {
  const recent = expenses.slice(0, 5);

  return (
    <div className="bg-white rounded-xl border border-gray-100 p-6">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-base font-semibold text-gray-900">Recent Expenses</h3>
        <Link
          href="/expenses"
          className="flex items-center gap-1 text-sm text-indigo-600 hover:text-indigo-700 font-medium"
        >
          View all <ArrowRight size={14} />
        </Link>
      </div>

      {recent.length === 0 ? (
        <p className="text-gray-400 text-sm py-6 text-center">No expenses yet</p>
      ) : (
        <div className="space-y-3">
          {recent.map((expense) => {
            const color = CATEGORY_COLORS[expense.category];
            return (
              <div key={expense.id} className="flex items-center gap-3">
                <div
                  className="w-9 h-9 rounded-lg flex items-center justify-center flex-none text-base"
                  style={{ backgroundColor: `${color}18` }}
                >
                  {CATEGORY_ICONS[expense.category]}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-gray-900 truncate">
                    {expense.description}
                  </p>
                  <p className="text-xs text-gray-400">{formatDate(expense.date)}</p>
                </div>
                <p className="text-sm font-semibold text-gray-900 flex-none">
                  {formatCurrency(expense.amount)}
                </p>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
