'use client';

import { useState } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { Expense, CATEGORY_COLORS } from '../../lib/types';
import { formatCurrency, formatDate } from '../../lib/utils';

const PAGE_SIZE = 5;

interface Props {
  expenses: Expense[];
}

export default function DataPreview({ expenses }: Props) {
  const [page, setPage] = useState(0);
  const totalPages = Math.ceil(expenses.length / PAGE_SIZE);
  const slice = expenses.slice(page * PAGE_SIZE, page * PAGE_SIZE + PAGE_SIZE);

  if (expenses.length === 0) {
    return (
      <div className="rounded-xl border border-dashed border-gray-200 bg-gray-50 py-8 text-center">
        <p className="text-sm text-gray-400">No records match your filters</p>
      </div>
    );
  }

  return (
    <div>
      <div className="rounded-xl border border-gray-100 overflow-hidden">
        <table className="w-full text-sm">
          <thead>
            <tr className="bg-gray-50 border-b border-gray-100">
              <th className="text-left px-3 py-2.5 text-xs font-semibold text-gray-500 uppercase tracking-wide">
                Date
              </th>
              <th className="text-left px-3 py-2.5 text-xs font-semibold text-gray-500 uppercase tracking-wide">
                Category
              </th>
              <th className="text-right px-3 py-2.5 text-xs font-semibold text-gray-500 uppercase tracking-wide">
                Amount
              </th>
              <th className="text-left px-3 py-2.5 text-xs font-semibold text-gray-500 uppercase tracking-wide hidden sm:table-cell">
                Description
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-50">
            {slice.map((e) => {
              const color = CATEGORY_COLORS[e.category];
              return (
                <tr key={e.id} className="hover:bg-gray-50 transition-colors">
                  <td className="px-3 py-2 text-gray-600 whitespace-nowrap text-xs">
                    {formatDate(e.date)}
                  </td>
                  <td className="px-3 py-2">
                    <span
                      className="inline-block px-2 py-0.5 rounded-full text-xs font-medium"
                      style={{ backgroundColor: `${color}18`, color }}
                    >
                      {e.category}
                    </span>
                  </td>
                  <td className="px-3 py-2 text-right font-semibold text-gray-900 whitespace-nowrap">
                    {formatCurrency(e.amount)}
                  </td>
                  <td className="px-3 py-2 text-gray-500 text-xs max-w-[160px] truncate hidden sm:table-cell">
                    {e.description}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {totalPages > 1 && (
        <div className="flex items-center justify-between mt-2 px-1">
          <p className="text-xs text-gray-400">
            Showing {page * PAGE_SIZE + 1}–{Math.min((page + 1) * PAGE_SIZE, expenses.length)} of{' '}
            {expenses.length}
          </p>
          <div className="flex items-center gap-1">
            <button
              onClick={() => setPage((p) => Math.max(0, p - 1))}
              disabled={page === 0}
              className="p-1 rounded text-gray-400 hover:text-gray-600 disabled:opacity-30 disabled:cursor-not-allowed transition-colors"
            >
              <ChevronLeft size={14} />
            </button>
            <span className="text-xs text-gray-500 px-1">
              {page + 1} / {totalPages}
            </span>
            <button
              onClick={() => setPage((p) => Math.min(totalPages - 1, p + 1))}
              disabled={page === totalPages - 1}
              className="p-1 rounded text-gray-400 hover:text-gray-600 disabled:opacity-30 disabled:cursor-not-allowed transition-colors"
            >
              <ChevronRight size={14} />
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
