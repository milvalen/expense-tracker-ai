'use client';

import { useEffect, useRef, useState } from 'react';
import { X, Clock, Zap } from 'lucide-react';
import { Expense } from '../../lib/types';
import {
  ExportRecord,
  ExportSchedule,
  loadHistory,
  saveHistory,
  loadSchedules,
} from '../../lib/cloudExport';
import TemplatesTab from './TemplatesTab';
import HistoryTab from './HistoryTab';
import ScheduleTab from './ScheduleTab';

type Tab = 'templates' | 'history' | 'schedule';

interface Props {
  open: boolean;
  onClose: () => void;
  expenses: Expense[];
  onToast: (msg: string) => void;
}

export default function CloudExportDrawer({ open, onClose, expenses, onToast }: Props) {
  const [tab, setTab] = useState<Tab>('templates');
  const [history, setHistory] = useState<ExportRecord[]>([]);
  const [schedules, setSchedules] = useState<ExportSchedule[]>([]);
  const [syncTime] = useState(() => {
    const d = new Date();
    d.setMinutes(d.getMinutes() - 2);
    const h = d.getHours() % 12 || 12;
    const m = String(d.getMinutes()).padStart(2, '0');
    const ap = d.getHours() >= 12 ? 'PM' : 'AM';
    return `${h}:${m} ${ap}`;
  });

  // Load storage on first open
  const loaded = useRef(false);
  useEffect(() => {
    if (open && !loaded.current) {
      setHistory(loadHistory(expenses));
      setSchedules(loadSchedules());
      loaded.current = true;
    }
  }, [open, expenses]);

  // Escape key
  useEffect(() => {
    if (!open) return;
    const h = (e: KeyboardEvent) => e.key === 'Escape' && onClose();
    document.addEventListener('keydown', h);
    return () => document.removeEventListener('keydown', h);
  }, [open, onClose]);

  function handleExportComplete(record: Partial<ExportRecord>) {
    const full = record as ExportRecord;
    const updated = [full, ...history];
    setHistory(updated);
    saveHistory(updated);
    const svc = full.serviceId === 'download' ? 'device' : full.serviceId.replace('-', ' ');
    onToast(`Export sent to ${svc} · ${full.recordCount} records`);
  }

  const TABS: { id: Tab; label: string; icon: React.ReactNode }[] = [
    { id: 'templates', label: 'Export', icon: null },
    { id: 'history', label: `History${history.length ? ` (${history.length})` : ''}`, icon: <Clock size={12} /> },
    { id: 'schedule', label: `Schedule${schedules.filter((s) => s.enabled).length ? ' ·' : ''}`, icon: <Zap size={12} /> },
  ];

  return (
    <>
      {/* Backdrop */}
      {open && (
        <div
          className="fixed inset-0 z-40 bg-black/30 backdrop-blur-[2px]"
          onClick={onClose}
        />
      )}

      {/* Drawer */}
      <div
        className={`fixed top-0 right-0 z-50 h-full w-full sm:w-[420px] bg-white shadow-2xl flex flex-col transition-transform duration-300 ease-in-out ${
          open ? 'translate-x-0' : 'translate-x-full'
        }`}
      >
        {/* Header */}
        <div className="flex-none px-5 pt-5 pb-0">
          <div className="flex items-start justify-between mb-1">
            <div>
              <h2 className="text-lg font-bold text-gray-900">Export & Share</h2>
              <div className="flex items-center gap-1.5 mt-0.5">
                <span className="relative flex h-2 w-2">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" />
                  <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500" />
                </span>
                <p className="text-xs text-gray-400">
                  Live sync · Last updated {syncTime}
                </p>
              </div>
            </div>
            <button
              onClick={onClose}
              className="p-2 rounded-xl text-gray-400 hover:text-gray-700 hover:bg-gray-100 transition-colors -mt-1"
            >
              <X size={18} />
            </button>
          </div>

          {/* Tab bar */}
          <div className="flex gap-0.5 mt-4 border-b border-gray-100">
            {TABS.map((t) => (
              <button
                key={t.id}
                onClick={() => setTab(t.id)}
                className={`flex items-center gap-1.5 px-3 pb-2.5 pt-1 text-sm font-semibold border-b-2 transition-colors -mb-px ${
                  tab === t.id
                    ? 'border-indigo-600 text-indigo-700'
                    : 'border-transparent text-gray-500 hover:text-gray-800'
                }`}
              >
                {t.icon}
                {t.label}
              </button>
            ))}
          </div>
        </div>

        {/* Scrollable content */}
        <div className="flex-1 overflow-y-auto">
          {tab === 'templates' && (
            <TemplatesTab
              expenses={expenses}
              onExportComplete={handleExportComplete}
            />
          )}
          {tab === 'history' && <HistoryTab history={history} />}
          {tab === 'schedule' && (
            <ScheduleTab schedules={schedules} onChange={setSchedules} />
          )}
        </div>

        {/* Footer — data summary */}
        <div className="flex-none border-t border-gray-100 px-5 py-3 bg-gray-50">
          <div className="flex items-center justify-between text-xs text-gray-400">
            <span>{expenses.length} total records in vault</span>
            <span className="font-mono">expensetracker.app</span>
          </div>
        </div>
      </div>
    </>
  );
}
