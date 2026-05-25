import { Expense } from './types';
import { format, subDays, subMonths } from 'date-fns';

function d(daysAgo: number) {
  return format(subDays(new Date(), daysAgo), 'yyyy-MM-dd');
}

function m(monthsAgo: number, day: number) {
  const date = subMonths(new Date(), monthsAgo);
  date.setDate(day);
  return format(date, 'yyyy-MM-dd');
}

export const SEED_EXPENSES: Omit<Expense, 'id' | 'createdAt'>[] = [
  { date: d(0),  amount: 12.50,  category: 'Food',           description: 'Lunch at Chipotle' },
  { date: d(1),  amount: 45.00,  category: 'Transportation', description: 'Gas fill-up' },
  { date: d(2),  amount: 8.99,   category: 'Entertainment',  description: 'Netflix subscription' },
  { date: d(3),  amount: 67.34,  category: 'Shopping',       description: 'Amazon order – kitchen supplies' },
  { date: d(4),  amount: 120.00, category: 'Bills',          description: 'Electric bill' },
  { date: d(5),  amount: 22.00,  category: 'Food',           description: 'Grocery run – Trader Joe\'s' },
  { date: d(7),  amount: 15.00,  category: 'Entertainment',  description: 'Movie tickets' },
  { date: d(8),  amount: 9.50,   category: 'Food',           description: 'Coffee & pastry' },
  { date: d(10), amount: 55.00,  category: 'Transportation', description: 'Uber rides this week' },
  { date: d(12), amount: 200.00, category: 'Bills',          description: 'Internet bill' },
  { date: m(1, 5),  amount: 30.00,  category: 'Food',           description: 'Dinner with friends' },
  { date: m(1, 8),  amount: 89.99,  category: 'Shopping',       description: 'New headphones' },
  { date: m(1, 12), amount: 14.99,  category: 'Entertainment',  description: 'Spotify subscription' },
  { date: m(1, 15), amount: 450.00, category: 'Bills',          description: 'Rent portion' },
  { date: m(1, 20), amount: 38.00,  category: 'Food',           description: 'Weekly groceries' },
  { date: m(2, 3),  amount: 25.00,  category: 'Transportation', description: 'Metro card top-up' },
  { date: m(2, 10), amount: 110.00, category: 'Shopping',       description: 'Clothes – H&M' },
  { date: m(2, 14), amount: 60.00,  category: 'Entertainment',  description: 'Concert tickets' },
  { date: m(2, 22), amount: 95.00,  category: 'Bills',          description: 'Phone bill' },
  { date: m(3, 5),  amount: 42.00,  category: 'Food',           description: 'Meal prep groceries' },
];
