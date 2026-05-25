'use client';

import { createContext, useContext, ReactNode } from 'react';
import { useExpenses } from '../../hooks/useExpenses';
import Navbar from './Navbar';
import { Expense, ExpenseFormData } from '../../lib/types';

interface ExpenseContextValue {
  expenses: Expense[];
  loaded: boolean;
  addExpense: (data: ExpenseFormData) => Expense;
  updateExpense: (id: string, data: ExpenseFormData) => void;
  deleteExpense: (id: string) => void;
}

const ExpenseContext = createContext<ExpenseContextValue | null>(null);

export function useExpenseContext() {
  const ctx = useContext(ExpenseContext);
  if (!ctx) throw new Error('useExpenseContext must be used inside AppShell');
  return ctx;
}

export default function AppShell({ children }: { children: ReactNode }) {
  const store = useExpenses();

  return (
    <ExpenseContext.Provider value={store}>
      <div className="min-h-screen bg-gray-50">
        <Navbar onAddExpense={store.addExpense} />
        <main className="max-w-6xl mx-auto px-4 sm:px-6 py-8">{children}</main>
      </div>
    </ExpenseContext.Provider>
  );
}
