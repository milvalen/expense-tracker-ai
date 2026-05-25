'use client';

import { FileText, Braces, FileDown, Check } from 'lucide-react';
import { ExportFormat } from '../../lib/exportEngine';

interface FormatOption {
  id: ExportFormat;
  label: string;
  ext: string;
  description: string;
  icon: React.ReactNode;
  accent: string;
  bg: string;
}

const OPTIONS: FormatOption[] = [
  {
    id: 'csv',
    label: 'CSV',
    ext: '.csv',
    description: 'Spreadsheet-ready, works with Excel & Google Sheets',
    icon: <FileText size={20} />,
    accent: 'text-emerald-600',
    bg: 'bg-emerald-50 border-emerald-200',
  },
  {
    id: 'json',
    label: 'JSON',
    ext: '.json',
    description: 'Structured data for developers and automation',
    icon: <Braces size={20} />,
    accent: 'text-amber-600',
    bg: 'bg-amber-50 border-amber-200',
  },
  {
    id: 'pdf',
    label: 'PDF',
    ext: '.pdf',
    description: 'Formatted report ready to share or print',
    icon: <FileDown size={20} />,
    accent: 'text-rose-600',
    bg: 'bg-rose-50 border-rose-200',
  },
];

interface Props {
  value: ExportFormat;
  onChange: (f: ExportFormat) => void;
}

export default function FormatSelector({ value, onChange }: Props) {
  return (
    <div>
      <p className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-2">
        Export Format
      </p>
      <div className="grid grid-cols-3 gap-2">
        {OPTIONS.map((opt) => {
          const selected = value === opt.id;
          return (
            <button
              key={opt.id}
              onClick={() => onChange(opt.id)}
              className={`relative flex flex-col items-start gap-1.5 p-3 rounded-xl border-2 text-left transition-all ${
                selected
                  ? `${opt.bg} border-current ${opt.accent} shadow-sm`
                  : 'border-gray-200 bg-white hover:border-gray-300 hover:bg-gray-50 text-gray-600'
              }`}
            >
              {selected && (
                <span className="absolute top-2 right-2">
                  <Check size={13} strokeWidth={2.5} />
                </span>
              )}
              <span className={selected ? opt.accent : 'text-gray-400'}>{opt.icon}</span>
              <div>
                <p className="font-semibold text-sm leading-none mb-0.5">{opt.label}</p>
                <p className="text-[10px] text-gray-400 font-mono">{opt.ext}</p>
              </div>
              <p className="text-[10px] text-gray-400 leading-tight hidden sm:block">
                {opt.description}
              </p>
            </button>
          );
        })}
      </div>
    </div>
  );
}
