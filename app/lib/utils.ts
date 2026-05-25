import { format, parseISO, startOfMonth, endOfMonth, isWithinInterval } from 'date-fns';
import { Expense, Category, ExpenseFilters } from './types';

export function formatCurrency(amount: number): string {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    minimumFractionDigits: 2,
  }).format(amount);
}

export function formatDate(dateStr: string): string {
  return format(parseISO(dateStr), 'MMM d, yyyy');
}

export function formatDateShort(dateStr: string): string {
  return format(parseISO(dateStr), 'MM/dd/yyyy');
}

export function generateId(): string {
  return `${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;
}

export function filterExpenses(expenses: Expense[], filters: ExpenseFilters): Expense[] {
  return expenses.filter((expense) => {
    if (filters.search) {
      const q = filters.search.toLowerCase();
      if (
        !expense.description.toLowerCase().includes(q) &&
        !expense.category.toLowerCase().includes(q) &&
        !expense.amount.toString().includes(q)
      ) {
        return false;
      }
    }

    if (filters.category !== 'All' && expense.category !== filters.category) {
      return false;
    }

    if (filters.dateFrom) {
      const from = parseISO(filters.dateFrom);
      const expDate = parseISO(expense.date);
      if (expDate < from) return false;
    }

    if (filters.dateTo) {
      const to = parseISO(filters.dateTo);
      const expDate = parseISO(expense.date);
      if (expDate > to) return false;
    }

    return true;
  });
}

export function getTotalSpending(expenses: Expense[]): number {
  return expenses.reduce((sum, e) => sum + e.amount, 0);
}

export function getMonthlySpending(expenses: Expense[], date: Date = new Date()): number {
  const start = startOfMonth(date);
  const end = endOfMonth(date);
  return expenses
    .filter((e) => isWithinInterval(parseISO(e.date), { start, end }))
    .reduce((sum, e) => sum + e.amount, 0);
}

export function getSpendingByCategory(expenses: Expense[]): Record<Category, number> {
  const result = {} as Record<Category, number>;
  for (const expense of expenses) {
    result[expense.category] = (result[expense.category] || 0) + expense.amount;
  }
  return result;
}

export function getMonthlyTrend(
  expenses: Expense[],
  months = 6
): { month: string; total: number }[] {
  const now = new Date();
  const result = [];
  for (let i = months - 1; i >= 0; i--) {
    const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
    const start = startOfMonth(d);
    const end = endOfMonth(d);
    const total = expenses
      .filter((e) => isWithinInterval(parseISO(e.date), { start, end }))
      .reduce((sum, e) => sum + e.amount, 0);
    result.push({ month: format(d, 'MMM yyyy'), total });
  }
  return result;
}

export function exportToCSV(expenses: Expense[]): void {
  const headers = ['Date', 'Category', 'Description', 'Amount'];
  const rows = expenses.map((e) => [
    formatDateShort(e.date),
    e.category,
    `"${e.description.replace(/"/g, '""')}"`,
    e.amount.toFixed(2),
  ]);
  const csv = [headers, ...rows].map((r) => r.join(',')).join('\n');
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = `expenses-${format(new Date(), 'yyyy-MM-dd')}.csv`;
  link.click();
  URL.revokeObjectURL(url);
}
