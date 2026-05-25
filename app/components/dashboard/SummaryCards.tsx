'use client';

import { TrendingUp, Calendar, Award, Receipt } from 'lucide-react';
import { Expense, CATEGORY_COLORS, Category } from '../../lib/types';
import {
  formatCurrency,
  getTotalSpending,
  getMonthlySpending,
  getSpendingByCategory,
} from '../../lib/utils';
import { format } from 'date-fns';

interface Props {
  expenses: Expense[];
}

export default function SummaryCards({ expenses }: Props) {
  const total = getTotalSpending(expenses);
  const monthly = getMonthlySpending(expenses);
  const byCategory = getSpendingByCategory(expenses);
  const topCategory = (Object.entries(byCategory) as [Category, number][]).sort(
    (a, b) => b[1] - a[1]
  )[0];

  const cards = [
    {
      label: 'Total Spending',
      value: formatCurrency(total),
      sub: `${expenses.length} expense${expenses.length !== 1 ? 's' : ''}`,
      icon: <Receipt size={20} />,
      color: 'indigo',
    },
    {
      label: format(new Date(), "MMMM 'Spending'"),
      value: formatCurrency(monthly),
      sub: 'This month',
      icon: <Calendar size={20} />,
      color: 'violet',
    },
    {
      label: 'Top Category',
      value: topCategory ? topCategory[0] : '—',
      sub: topCategory ? formatCurrency(topCategory[1]) : 'No data yet',
      icon: <Award size={20} />,
      color: topCategory ? null : 'gray',
      categoryColor: topCategory ? CATEGORY_COLORS[topCategory[0]] : undefined,
    },
    {
      label: 'Avg per Expense',
      value: expenses.length ? formatCurrency(total / expenses.length) : '—',
      sub: 'All time',
      icon: <TrendingUp size={20} />,
      color: 'emerald',
    },
  ];

  const colorMap: Record<string, string> = {
    indigo: 'bg-indigo-50 text-indigo-600',
    violet: 'bg-violet-50 text-violet-600',
    emerald: 'bg-emerald-50 text-emerald-600',
    gray: 'bg-gray-50 text-gray-400',
  };

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
      {cards.map((card) => {
        const iconStyle = card.categoryColor
          ? { backgroundColor: `${card.categoryColor}18`, color: card.categoryColor }
          : undefined;
        const iconClass = !iconStyle ? colorMap[card.color ?? 'gray'] : '';

        return (
          <div
            key={card.label}
            className="bg-white rounded-xl p-5 border border-gray-100 hover:border-gray-200 hover:shadow-sm transition-all"
          >
            <div className="flex items-start justify-between mb-3">
              <p className="text-sm text-gray-500 font-medium">{card.label}</p>
              <div
                className={`p-2 rounded-lg ${iconClass}`}
                style={iconStyle}
              >
                {card.icon}
              </div>
            </div>
            <p className="text-2xl font-bold text-gray-900 mb-0.5">{card.value}</p>
            <p className="text-xs text-gray-400">{card.sub}</p>
          </div>
        );
      })}
    </div>
  );
}
