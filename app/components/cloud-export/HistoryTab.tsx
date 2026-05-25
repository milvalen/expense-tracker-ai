'use client';

import { useState } from 'react';
import { Copy, Check, RefreshCw, AlertCircle } from 'lucide-react';
import {
  ExportRecord,
  ExportSchedule,
  TEMPLATES,
  SERVICES,
  timeAgo,
  formatAmount,
} from '../../lib/cloudExport';

interface Props {
  history: ExportRecord[];
}

const STATUS_STYLES = {
  completed: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  processing: 'bg-blue-50 text-blue-700 border-blue-200',
  failed: 'bg-red-50 text-red-700 border-red-200',
};

const STATUS_LABELS = {
  completed: 'Delivered',
  processing: 'Processing',
  failed: 'Failed',
};

function CopyButton({ text }: { text: string }) {
  const [copied, setCopied] = useState(false);
  function copy() {
    navigator.clipboard.writeText(text).catch(() => {});
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }
  return (
    <button
      onClick={copy}
      className="flex items-center gap-1 text-xs text-indigo-600 hover:text-indigo-800 font-medium transition-colors"
    >
      {copied ? <Check size={11} /> : <Copy size={11} />}
      {copied ? 'Copied' : 'Copy link'}
    </button>
  );
}

export default function HistoryTab({ history }: Props) {
  if (history.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-16 text-center px-6">
        <div className="w-12 h-12 rounded-2xl bg-gray-100 flex items-center justify-center text-2xl mb-3">
          📭
        </div>
        <p className="text-gray-700 font-medium mb-1">No exports yet</p>
        <p className="text-gray-400 text-sm">Your export history will appear here</p>
      </div>
    );
  }

  return (
    <div className="px-5 py-4 space-y-1">
      <p className="text-xs font-semibold text-gray-400 uppercase tracking-wide mb-3">
        Recent exports
      </p>
      {history.map((record, idx) => {
        const template = TEMPLATES.find((t) => t.id === record.templateId);
        const service = SERVICES.find((s) => s.id === record.serviceId);
        const isFirst = idx === 0;

        return (
          <div
            key={record.id}
            className={`relative flex gap-3 pb-4 ${!isFirst ? 'pt-4 border-t border-gray-50' : ''}`}
          >
            {/* Timeline dot */}
            <div className="flex-none flex flex-col items-center">
              <div
                className={`w-8 h-8 rounded-xl flex items-center justify-center text-sm flex-none ${
                  record.status === 'failed'
                    ? 'bg-red-50'
                    : record.status === 'processing'
                    ? 'bg-blue-50'
                    : 'bg-gray-50'
                }`}
              >
                {record.status === 'failed' ? (
                  <AlertCircle size={14} className="text-red-400" />
                ) : record.status === 'processing' ? (
                  <RefreshCw size={14} className="text-blue-400 animate-spin" />
                ) : (
                  <span>{template?.icon ?? '📄'}</span>
                )}
              </div>
            </div>

            <div className="flex-1 min-w-0">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <p className="text-sm font-semibold text-gray-900 leading-tight">
                    {template?.label ?? 'Export'}
                  </p>
                  <p className="text-xs text-gray-400 mt-0.5">
                    via {service?.label} · {timeAgo(record.timestamp)}
                    {record.fileSizeKb > 0 && ` · ${record.fileSizeKb} KB`}
                  </p>
                </div>
                <span
                  className={`flex-none text-[10px] font-semibold px-2 py-0.5 rounded-full border ${
                    STATUS_STYLES[record.status]
                  }`}
                >
                  {STATUS_LABELS[record.status]}
                </span>
              </div>

              {record.status === 'completed' && record.recordCount > 0 && (
                <div className="mt-2 flex items-center gap-3 flex-wrap">
                  <span className="text-xs text-gray-500">
                    {record.recordCount} records · {formatAmount(record.totalAmount)}
                  </span>
                  {record.shareLink && <CopyButton text={record.shareLink} />}
                </div>
              )}

              {record.status === 'failed' && (
                <p className="mt-1.5 text-xs text-red-500">
                  Connection lost — service unavailable
                </p>
              )}
            </div>
          </div>
        );
      })}
    </div>
  );
}
