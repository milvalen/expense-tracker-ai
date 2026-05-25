'use client';

import { useState, useMemo } from 'react';
import { Download, Plus } from 'lucide-react';
import { useExpenseContext } from '../components/ui/AppShell';
import ExpenseRow from '../components/expenses/ExpenseRow';
import ExpenseFilterBar from '../components/expenses/ExpenseFilters';
import Modal from '../components/ui/Modal';
import ExpenseForm from '../components/expenses/ExpenseForm';
import { Expense, ExpenseFilters } from '../lib/types';
import { filterExpenses, exportToCSV, formatCurrency, getTotalSpending } from '../lib/utils';

const DEFAULT_FILTERS: ExpenseFilters = {
  search: '',
  category: 'All',
  dateFrom: '',
  dateTo: '',
};

export default function ExpensesPage() {
  const { expenses, loaded, addExpense, updateExpense, deleteExpense } = useExpenseContext();
  const [filters, setFilters] = useState<ExpenseFilters>(DEFAULT_FILTERS);
  const [editExpense, setEditExpense] = useState<Expense | null>(null);
  const [addOpen, setAddOpen] = useState(false);

  const filtered = useMemo(() => filterExpenses(expenses, filters), [expenses, filters]);
  const filteredTotal = getTotalSpending(filtered);

  if (!loaded) {
    return (
      <div className="flex items-center justify-center min-h-64">
        <div className="w-8 h-8 border-2 border-indigo-600 border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Expenses</h1>
          <p className="text-gray-500 text-sm mt-1">
            {filtered.length} expense{filtered.length !== 1 ? 's' : ''}
            {filtered.length > 0 && <> · {formatCurrency(filteredTotal)} total</>}
          </p>
        </div>
        <div className="flex items-center gap-2">
          {expenses.length > 0 && (
            <button
              onClick={() => exportToCSV(filtered.length > 0 ? filtered : expenses)}
              className="flex items-center gap-2 px-3 py-2 rounded-lg border border-gray-200 text-gray-600 text-sm font-medium hover:bg-gray-50 transition-colors"
            >
              <Download size={15} />
              <span className="hidden sm:block">Export CSV</span>
            </button>
          )}
          <button
            onClick={() => setAddOpen(true)}
            className="flex items-center gap-2 px-4 py-2 rounded-lg bg-indigo-600 text-white text-sm font-medium hover:bg-indigo-700 transition-colors shadow-sm"
          >
            <Plus size={16} />
            <span>Add</span>
          </button>
        </div>
      </div>

      <ExpenseFilterBar filters={filters} onChange={setFilters} />

      <div className="space-y-2">
        {filtered.length === 0 ? (
          <div className="bg-white rounded-xl border border-gray-100 p-12 text-center">
            {expenses.length === 0 ? (
              <>
                <p className="text-4xl mb-3">💸</p>
                <p className="text-gray-900 font-medium mb-1">No expenses yet</p>
                <p className="text-gray-400 text-sm mb-4">
                  Start tracking by adding your first expense
                </p>
                <button
                  onClick={() => setAddOpen(true)}
                  className="px-4 py-2 bg-indigo-600 text-white rounded-lg text-sm font-medium hover:bg-indigo-700 transition-colors"
                >
                  Add your first expense
                </button>
              </>
            ) : (
              <>
                <p className="text-4xl mb-3">🔍</p>
                <p className="text-gray-900 font-medium mb-1">No matching expenses</p>
                <p className="text-gray-400 text-sm">Try adjusting your filters</p>
              </>
            )}
          </div>
        ) : (
          filtered.map((expense) => (
            <ExpenseRow
              key={expense.id}
              expense={expense}
              onEdit={setEditExpense}
              onDelete={deleteExpense}
            />
          ))
        )}
      </div>

      <Modal open={addOpen} onClose={() => setAddOpen(false)} title="Add Expense">
        <ExpenseForm
          onSubmit={(data) => { addExpense(data); setAddOpen(false); }}
          onCancel={() => setAddOpen(false)}
        />
      </Modal>

      <Modal open={!!editExpense} onClose={() => setEditExpense(null)} title="Edit Expense">
        <ExpenseForm
          initialData={editExpense ?? undefined}
          onSubmit={(data) => {
            if (editExpense) updateExpense(editExpense.id, data);
            setEditExpense(null);
          }}
          onCancel={() => setEditExpense(null)}
        />
      </Modal>
    </div>
  );
}
