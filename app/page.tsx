'use client';

import { Download } from 'lucide-react';
import { useExpenseContext } from './components/ui/AppShell';
import SummaryCards from './components/dashboard/SummaryCards';
import CategoryChart from './components/dashboard/CategoryChart';
import TrendChart from './components/dashboard/TrendChart';
import RecentExpenses from './components/dashboard/RecentExpenses';
import { exportToCSV } from './lib/utils';

export default function DashboardPage() {
  const { expenses, loaded } = useExpenseContext();

  if (!loaded) {
    return (
      <div className="flex items-center justify-center min-h-64">
        <div className="w-8 h-8 border-2 border-indigo-600 border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Dashboard</h1>
          <p className="text-gray-500 text-sm mt-1">Overview of your spending</p>
        </div>
        {expenses.length > 0 && (
          <button
            onClick={() => exportToCSV(expenses)}
            className="flex items-center gap-2 px-4 py-2 rounded-lg border border-gray-200 text-gray-600 text-sm font-medium hover:bg-gray-50 transition-colors"
          >
            <Download size={15} />
            Export Data
          </button>
        )}
      </div>

      <SummaryCards expenses={expenses} />

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <TrendChart expenses={expenses} />
        <CategoryChart expenses={expenses} />
      </div>

      <RecentExpenses expenses={expenses} />
    </div>
  );
}
