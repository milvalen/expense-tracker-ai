'use client';

import { useState } from 'react';
import { Share2 } from 'lucide-react';
import { useExpenseContext } from './components/ui/AppShell';
import SummaryCards from './components/dashboard/SummaryCards';
import CategoryChart from './components/dashboard/CategoryChart';
import TrendChart from './components/dashboard/TrendChart';
import RecentExpenses from './components/dashboard/RecentExpenses';
import CloudExportDrawer from './components/cloud-export/CloudExportDrawer';
import Toast from './components/cloud-export/Toast';

export default function DashboardPage() {
  const { expenses, loaded } = useExpenseContext();
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [toast, setToast] = useState<string | null>(null);

  if (!loaded) {
    return (
      <div className="flex items-center justify-center min-h-64">
        <div className="w-8 h-8 border-2 border-indigo-600 border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-start justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Dashboard</h1>
          <p className="text-gray-500 text-sm mt-1">Overview of your spending</p>
        </div>
        {expenses.length > 0 && (
          <button
            onClick={() => setDrawerOpen(true)}
            className="flex items-center gap-2 px-4 py-2.5 rounded-xl border border-gray-200 bg-white text-gray-700 text-sm font-semibold hover:border-indigo-300 hover:text-indigo-700 hover:bg-indigo-50 transition-all shadow-sm"
          >
            <Share2 size={15} />
            Export & Share
          </button>
        )}
      </div>

      <SummaryCards expenses={expenses} />

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <TrendChart expenses={expenses} />
        <CategoryChart expenses={expenses} />
      </div>

      <RecentExpenses expenses={expenses} />

      <CloudExportDrawer
        open={drawerOpen}
        onClose={() => setDrawerOpen(false)}
        expenses={expenses}
        onToast={setToast}
      />

      <Toast message={toast} onDismiss={() => setToast(null)} />
    </div>
  );
}
