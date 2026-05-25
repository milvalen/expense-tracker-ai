'use client';

import { useExpenseContext } from './components/ui/AppShell';
import SummaryCards from './components/dashboard/SummaryCards';
import CategoryChart from './components/dashboard/CategoryChart';
import TrendChart from './components/dashboard/TrendChart';
import RecentExpenses from './components/dashboard/RecentExpenses';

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
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Dashboard</h1>
        <p className="text-gray-500 text-sm mt-1">Overview of your spending</p>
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
