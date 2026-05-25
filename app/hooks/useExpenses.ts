'use client';

import { useState, useEffect, useCallback } from 'react';
import { Expense, ExpenseFormData } from '../lib/types';
import { generateId } from '../lib/utils';
import { SEED_EXPENSES } from '../lib/seedData';

const STORAGE_KEY = 'expense-tracker-data';

function loadFromStorage(): Expense[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

function saveToStorage(expenses: Expense[]): void {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(expenses));
}

export function useExpenses() {
  const [expenses, setExpenses] = useState<Expense[]>([]);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    const stored = loadFromStorage();
    if (stored.length === 0) {
      // Load seed data on first visit
      const seeded: Expense[] = SEED_EXPENSES.map((s) => ({
        ...s,
        id: generateId(),
        createdAt: new Date().toISOString(),
      })).sort((a, b) => b.date.localeCompare(a.date));
      setExpenses(seeded);
    } else {
      setExpenses(stored);
    }
    setLoaded(true);
  }, []);

  useEffect(() => {
    if (loaded) saveToStorage(expenses);
  }, [expenses, loaded]);

  const addExpense = useCallback((data: ExpenseFormData) => {
    const expense: Expense = {
      id: generateId(),
      date: data.date,
      amount: parseFloat(data.amount),
      category: data.category,
      description: data.description.trim(),
      createdAt: new Date().toISOString(),
    };
    setExpenses((prev) => [expense, ...prev].sort((a, b) => b.date.localeCompare(a.date)));
    return expense;
  }, []);

  const updateExpense = useCallback((id: string, data: ExpenseFormData) => {
    setExpenses((prev) =>
      prev
        .map((e) =>
          e.id === id
            ? {
                ...e,
                date: data.date,
                amount: parseFloat(data.amount),
                category: data.category,
                description: data.description.trim(),
              }
            : e
        )
        .sort((a, b) => b.date.localeCompare(a.date))
    );
  }, []);

  const deleteExpense = useCallback((id: string) => {
    setExpenses((prev) => prev.filter((e) => e.id !== id));
  }, []);

  return { expenses, loaded, addExpense, updateExpense, deleteExpense };
}
