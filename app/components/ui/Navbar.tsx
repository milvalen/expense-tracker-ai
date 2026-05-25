'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { LayoutDashboard, List, Plus } from 'lucide-react';
import { useState } from 'react';
import Modal from './Modal';
import ExpenseForm from '../expenses/ExpenseForm';
import { ExpenseFormData } from '../../lib/types';

interface Props {
  onAddExpense: (data: ExpenseFormData) => void;
}

export default function Navbar({ onAddExpense }: Props) {
  const pathname = usePathname();
  const [modalOpen, setModalOpen] = useState(false);

  const links = [
    { href: '/', label: 'Dashboard', icon: <LayoutDashboard size={18} /> },
    { href: '/expenses', label: 'Expenses', icon: <List size={18} /> },
  ];

  function handleSubmit(data: ExpenseFormData) {
    onAddExpense(data);
    setModalOpen(false);
  }

  return (
    <>
      <nav className="sticky top-0 z-40 bg-white/90 backdrop-blur border-b border-gray-100">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 flex items-center justify-between h-16">
          <div className="flex items-center gap-8">
            <Link href="/" className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-lg bg-indigo-600 flex items-center justify-center">
                <span className="text-white text-sm font-bold">$</span>
              </div>
              <span className="font-semibold text-gray-900 hidden sm:block">ExpenseTracker</span>
            </Link>

            <div className="flex items-center gap-1">
              {links.map((link) => (
                <Link
                  key={link.href}
                  href={link.href}
                  className={`flex items-center gap-2 px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
                    pathname === link.href
                      ? 'bg-indigo-50 text-indigo-700'
                      : 'text-gray-500 hover:text-gray-900 hover:bg-gray-100'
                  }`}
                >
                  {link.icon}
                  <span className="hidden sm:block">{link.label}</span>
                </Link>
              ))}
            </div>
          </div>

          <button
            onClick={() => setModalOpen(true)}
            className="flex items-center gap-2 px-4 py-2 rounded-lg bg-indigo-600 text-white text-sm font-medium hover:bg-indigo-700 transition-colors shadow-sm"
          >
            <Plus size={16} />
            <span>Add Expense</span>
          </button>
        </div>
      </nav>

      <Modal open={modalOpen} onClose={() => setModalOpen(false)} title="Add Expense">
        <ExpenseForm onSubmit={handleSubmit} onCancel={() => setModalOpen(false)} />
      </Modal>
    </>
  );
}
