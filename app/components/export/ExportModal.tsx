'use client';

import { useState, useEffect, useMemo } from 'react';
import { X, Download, Loader2, FileCheck2 } from 'lucide-react';
import { Expense, CATEGORIES, Category } from '../../lib/types';
import { formatCurrency } from '../../lib/utils';
import { format } from 'date-fns';
import FormatSelector from './FormatSelector';
import ExportFilters from './ExportFilters';
import DataPreview from './DataPreview';
import { ExportFormat, ExportOptions, applyExportFilters, runExport } from '../../lib/exportEngine';

interface Props {
  open: boolean;
  onClose: () => void;
  expenses: Expense[];
}

type ExportState = 'idle' | 'loading' | 'done';

function defaultFilename(fmt: ExportFormat) {
  return `expenses-${format(new Date(), 'yyyy-MM-dd')}`;
}

export default function ExportModal({ open, onClose, expenses }: Props) {
  const [exportFormat, setExportFormat] = useState<ExportFormat>('csv');
  const [dateFrom, setDateFrom] = useState('');
  const [dateTo, setDateTo] = useState('');
  const [categories, setCategories] = useState<Category[]>([...CATEGORIES]);
  const [filename, setFilename] = useState(defaultFilename('csv'));
  const [filenameEdited, setFilenameEdited] = useState(false);
  const [exportState, setExportState] = useState<ExportState>('idle');

  // Reset when modal opens
  useEffect(() => {
    if (open) {
      setExportFormat('csv');
      setDateFrom('');
      setDateTo('');
      setCategories([...CATEGORIES]);
      setFilename(defaultFilename('csv'));
      setFilenameEdited(false);
      setExportState('idle');
    }
  }, [open]);

  // Sync filename with format unless user has customised it
  useEffect(() => {
    if (!filenameEdited) setFilename(defaultFilename(exportFormat));
  }, [exportFormat, filenameEdited]);

  // Escape to close
  useEffect(() => {
    if (!open) return;
    const h = (e: KeyboardEvent) => e.key === 'Escape' && onClose();
    document.addEventListener('keydown', h);
    return () => document.removeEventListener('keydown', h);
  }, [open, onClose]);

  const opts: ExportOptions = useMemo(
    () => ({ format: exportFormat, filename, dateFrom, dateTo, categories }),
    [exportFormat, filename, dateFrom, dateTo, categories]
  );

  const filtered = useMemo(() => applyExportFilters(expenses, opts), [expenses, opts]);
  const total = useMemo(() => filtered.reduce((s, e) => s + e.amount, 0), [filtered]);

  async function handleExport() {
    if (filtered.length === 0 || exportState !== 'idle') return;
    setExportState('loading');
    try {
      await runExport(filtered, opts);
      setExportState('done');
      setTimeout(() => setExportState('idle'), 2500);
    } catch {
      setExportState('idle');
    }
  }

  if (!open) return null;

  const extMap: Record<ExportFormat, string> = { csv: '.csv', json: '.json', pdf: '.pdf' };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/50 backdrop-blur-sm" onClick={onClose} />

      <div className="relative w-full max-w-2xl bg-white rounded-2xl shadow-2xl flex flex-col max-h-[92vh]">
        {/* Header */}
        <div className="flex items-center justify-between px-6 pt-6 pb-4 border-b border-gray-100 flex-none">
          <div>
            <h2 className="text-lg font-bold text-gray-900">Export Data</h2>
            <p className="text-xs text-gray-400 mt-0.5">
              Configure format, filters, and download your expenses
            </p>
          </div>
          <button
            onClick={onClose}
            className="p-2 rounded-xl text-gray-400 hover:text-gray-700 hover:bg-gray-100 transition-colors"
          >
            <X size={18} />
          </button>
        </div>

        {/* Scrollable body */}
        <div className="overflow-y-auto flex-1 px-6 py-5 space-y-6">
          {/* Format */}
          <FormatSelector value={exportFormat} onChange={setExportFormat} />

          {/* Divider */}
          <hr className="border-gray-100" />

          {/* Filters */}
          <ExportFilters
            dateFrom={dateFrom}
            dateTo={dateTo}
            categories={categories}
            onDateFromChange={setDateFrom}
            onDateToChange={setDateTo}
            onCategoriesChange={setCategories}
          />

          {/* Divider */}
          <hr className="border-gray-100" />

          {/* Preview */}
          <div>
            <div className="flex items-center justify-between mb-3">
              <p className="text-xs font-semibold text-gray-500 uppercase tracking-wide">
                Data Preview
              </p>
              <span
                className={`text-xs font-medium px-2 py-0.5 rounded-full ${
                  filtered.length > 0
                    ? 'bg-indigo-50 text-indigo-600'
                    : 'bg-gray-100 text-gray-400'
                }`}
              >
                {filtered.length} record{filtered.length !== 1 ? 's' : ''}
              </span>
            </div>
            <DataPreview expenses={filtered} />
          </div>
        </div>

        {/* Sticky footer */}
        <div className="flex-none border-t border-gray-100 px-6 py-4 bg-gray-50 rounded-b-2xl space-y-3">
          {/* Summary bar */}
          <div className="flex items-center justify-between text-sm">
            <div className="flex items-center gap-4 text-gray-500">
              <span>
                <span className="font-semibold text-gray-900">{filtered.length}</span>{' '}
                record{filtered.length !== 1 ? 's' : ''} selected
              </span>
              {filtered.length > 0 && (
                <span>
                  Total:{' '}
                  <span className="font-semibold text-gray-900">{formatCurrency(total)}</span>
                </span>
              )}
            </div>
            <span className="text-xs text-gray-400 font-mono">
              {extMap[exportFormat]}
            </span>
          </div>

          {/* Filename + Export */}
          <div className="flex gap-2">
            <div className="flex-1 flex items-center rounded-xl border border-gray-200 bg-white overflow-hidden focus-within:ring-2 focus-within:ring-indigo-500 transition">
              <input
                type="text"
                value={filename}
                onChange={(e) => {
                  setFilename(e.target.value);
                  setFilenameEdited(true);
                }}
                placeholder="filename"
                className="flex-1 px-3 py-2.5 text-sm text-gray-900 bg-transparent outline-none min-w-0"
              />
              <span className="pr-3 text-xs text-gray-400 font-mono flex-none">
                {extMap[exportFormat]}
              </span>
            </div>

            <button
              onClick={handleExport}
              disabled={filtered.length === 0 || exportState !== 'idle'}
              className={`flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-semibold text-white transition-all shadow-sm disabled:opacity-50 disabled:cursor-not-allowed ${
                exportState === 'done'
                  ? 'bg-emerald-500'
                  : 'bg-indigo-600 hover:bg-indigo-700 active:scale-95'
              }`}
            >
              {exportState === 'loading' && <Loader2 size={15} className="animate-spin" />}
              {exportState === 'done' && <FileCheck2 size={15} />}
              {exportState === 'idle' && <Download size={15} />}
              {exportState === 'loading' ? 'Exporting…' : exportState === 'done' ? 'Exported!' : 'Export'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
