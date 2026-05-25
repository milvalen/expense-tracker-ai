'use client';

import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from 'recharts';
import { Expense } from '../../lib/types';
import { getMonthlyTrend, formatCurrency } from '../../lib/utils';

interface Props {
  expenses: Expense[];
}

export default function TrendChart({ expenses }: Props) {
  const data = getMonthlyTrend(expenses, 6);
  const hasData = data.some((d) => d.total > 0);

  if (!hasData) {
    return (
      <div className="bg-white rounded-xl border border-gray-100 p-6 flex flex-col items-center justify-center min-h-[280px]">
        <p className="text-gray-400 text-sm">No trend data yet</p>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-xl border border-gray-100 p-6">
      <h3 className="text-base font-semibold text-gray-900 mb-4">6-Month Spending Trend</h3>
      <ResponsiveContainer width="100%" height={260}>
        <BarChart data={data} margin={{ top: 4, right: 4, left: 0, bottom: 0 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
          <XAxis
            dataKey="month"
            tick={{ fontSize: 12, fill: '#9ca3af' }}
            axisLine={false}
            tickLine={false}
          />
          <YAxis
            tick={{ fontSize: 11, fill: '#9ca3af' }}
            axisLine={false}
            tickLine={false}
            tickFormatter={(v) => `$${v >= 1000 ? `${(v / 1000).toFixed(1)}k` : v}`}
          />
          <Tooltip
            formatter={(value) => [formatCurrency(Number(value)), 'Spending']}
            contentStyle={{ borderRadius: '8px', border: '1px solid #e5e7eb', fontSize: 13 }}
            cursor={{ fill: '#f5f3ff' }}
          />
          <Bar dataKey="total" fill="#6366f1" radius={[6, 6, 0, 0]} maxBarSize={52} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
