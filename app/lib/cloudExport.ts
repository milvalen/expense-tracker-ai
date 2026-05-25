import { format, subDays, subHours, subMinutes } from 'date-fns';
import { Expense } from './types';
import { formatCurrency, formatDateShort } from './utils';

// ─── Templates ───────────────────────────────────────────────────────────────

export type TemplateId = 'tax-report' | 'monthly-summary' | 'category-analysis' | 'custom';

export interface ExportTemplate {
  id: TemplateId;
  label: string;
  description: string;
  icon: string;
  color: string;
  bg: string;
  formats: string[];
  fields: string[];
  badge?: string;
}

export const TEMPLATES: ExportTemplate[] = [
  {
    id: 'tax-report',
    label: 'Tax Report',
    description: 'Annual summary formatted for tax filing. Includes deductible categories.',
    icon: '📋',
    color: 'text-violet-700',
    bg: 'bg-violet-50 border-violet-200',
    formats: ['PDF', 'CSV'],
    fields: ['Date', 'Category', 'Amount', 'Description', 'Tax Deductible'],
    badge: 'Popular',
  },
  {
    id: 'monthly-summary',
    label: 'Monthly Summary',
    description: 'Month-over-month comparison with category breakdowns and trends.',
    icon: '📅',
    color: 'text-blue-700',
    bg: 'bg-blue-50 border-blue-200',
    formats: ['CSV', 'Google Sheets'],
    fields: ['Month', 'Category', 'Total', 'Count', 'Avg'],
  },
  {
    id: 'category-analysis',
    label: 'Category Analysis',
    description: 'Deep-dive spending breakdown grouped by category with percentages.',
    icon: '📊',
    color: 'text-emerald-700',
    bg: 'bg-emerald-50 border-emerald-200',
    formats: ['JSON', 'CSV'],
    fields: ['Category', 'Total', '% of Spend', 'Count', 'Avg per Transaction'],
  },
  {
    id: 'custom',
    label: 'Custom Export',
    description: 'Full raw data export. All fields, all records, any destination.',
    icon: '✏️',
    color: 'text-orange-700',
    bg: 'bg-orange-50 border-orange-200',
    formats: ['CSV', 'JSON', 'PDF'],
    fields: ['All fields'],
  },
];

// ─── Integration Services ────────────────────────────────────────────────────

export type ServiceId = 'email' | 'google-sheets' | 'dropbox' | 'onedrive' | 'download';

export interface IntegrationService {
  id: ServiceId;
  label: string;
  icon: string;
  color: string;
  iconBg: string;
  format: string;
  connected: boolean;
  description: string;
}

export const SERVICES: IntegrationService[] = [
  {
    id: 'email',
    label: 'Email',
    icon: '✉️',
    color: 'text-indigo-700',
    iconBg: 'bg-indigo-50',
    format: 'PDF',
    connected: true,
    description: 'Send to your inbox',
  },
  {
    id: 'google-sheets',
    label: 'Google Sheets',
    icon: '📊',
    color: 'text-green-700',
    iconBg: 'bg-green-50',
    format: 'Spreadsheet',
    connected: true,
    description: 'Sync to a new sheet',
  },
  {
    id: 'dropbox',
    label: 'Dropbox',
    icon: '📦',
    color: 'text-blue-700',
    iconBg: 'bg-blue-50',
    format: 'CSV / PDF',
    connected: false,
    description: 'Save to your Dropbox',
  },
  {
    id: 'onedrive',
    label: 'OneDrive',
    icon: '☁️',
    color: 'text-sky-700',
    iconBg: 'bg-sky-50',
    format: 'CSV / PDF',
    connected: false,
    description: 'Save to Microsoft OneDrive',
  },
  {
    id: 'download',
    label: 'Download',
    icon: '⬇️',
    color: 'text-gray-700',
    iconBg: 'bg-gray-100',
    format: 'CSV',
    connected: true,
    description: 'Save file to device',
  },
];

// ─── Export History ──────────────────────────────────────────────────────────

export type ExportStatus = 'completed' | 'processing' | 'failed';

export interface ExportRecord {
  id: string;
  templateId: TemplateId;
  serviceId: ServiceId;
  timestamp: string;
  status: ExportStatus;
  recordCount: number;
  totalAmount: number;
  shareLink?: string;
  fileSizeKb: number;
}

const HISTORY_KEY = 'expense-tracker-export-history';

function seedHistory(expenses: Expense[]): ExportRecord[] {
  const now = new Date();
  const total = expenses.reduce((s, e) => s + e.amount, 0);
  return [
    {
      id: 'hist-1',
      templateId: 'monthly-summary',
      serviceId: 'google-sheets',
      timestamp: subHours(now, 2).toISOString(),
      status: 'completed',
      recordCount: expenses.length,
      totalAmount: total,
      shareLink: 'https://share.expensetracker.app/e/a7Kx2p',
      fileSizeKb: 4.2,
    },
    {
      id: 'hist-2',
      templateId: 'tax-report',
      serviceId: 'email',
      timestamp: subDays(now, 1).toISOString(),
      status: 'completed',
      recordCount: expenses.length,
      totalAmount: total,
      fileSizeKb: 28.7,
    },
    {
      id: 'hist-3',
      templateId: 'category-analysis',
      serviceId: 'dropbox',
      timestamp: subDays(now, 3).toISOString(),
      status: 'failed',
      recordCount: 0,
      totalAmount: 0,
      fileSizeKb: 0,
    },
    {
      id: 'hist-4',
      templateId: 'custom',
      serviceId: 'download',
      timestamp: subDays(now, 5).toISOString(),
      status: 'completed',
      recordCount: 14,
      totalAmount: total * 0.7,
      fileSizeKb: 2.1,
    },
    {
      id: 'hist-5',
      templateId: 'monthly-summary',
      serviceId: 'email',
      timestamp: subDays(now, 7).toISOString(),
      status: 'completed',
      recordCount: expenses.length,
      totalAmount: total,
      shareLink: 'https://share.expensetracker.app/e/m3Rq8t',
      fileSizeKb: 12.4,
    },
  ];
}

export function loadHistory(expenses: Expense[]): ExportRecord[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = localStorage.getItem(HISTORY_KEY);
    if (raw) return JSON.parse(raw);
    const seeded = seedHistory(expenses);
    localStorage.setItem(HISTORY_KEY, JSON.stringify(seeded));
    return seeded;
  } catch {
    return [];
  }
}

export function saveHistory(records: ExportRecord[]): void {
  localStorage.setItem(HISTORY_KEY, JSON.stringify(records));
}

// ─── Schedules ───────────────────────────────────────────────────────────────

export type Frequency = 'daily' | 'weekly' | 'monthly';

export interface ExportSchedule {
  id: string;
  templateId: TemplateId;
  serviceId: ServiceId;
  frequency: Frequency;
  time: string;
  enabled: boolean;
  nextRun: string;
  lastRun?: string;
}

const SCHEDULE_KEY = 'expense-tracker-schedules';

export function loadSchedules(): ExportSchedule[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = localStorage.getItem(SCHEDULE_KEY);
    if (raw) return JSON.parse(raw);
    const defaultSchedule: ExportSchedule[] = [
      {
        id: 'sched-1',
        templateId: 'monthly-summary',
        serviceId: 'email',
        frequency: 'weekly',
        time: '09:00',
        enabled: true,
        nextRun: 'Sunday at 9:00 AM',
        lastRun: subDays(new Date(), 7).toISOString(),
      },
    ];
    localStorage.setItem(SCHEDULE_KEY, JSON.stringify(defaultSchedule));
    return defaultSchedule;
  } catch {
    return [];
  }
}

export function saveSchedules(schedules: ExportSchedule[]): void {
  localStorage.setItem(SCHEDULE_KEY, JSON.stringify(schedules));
}

// ─── Share Links ─────────────────────────────────────────────────────────────

export function generateShareLink(): string {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZabcdefghjkmnpqrstuvwxyz23456789';
  const id = Array.from({ length: 6 }, () => chars[Math.floor(Math.random() * chars.length)]).join('');
  return `https://share.expensetracker.app/e/${id}`;
}

// ─── Actual download (for "Download" service) ─────────────────────────────────

export function downloadCSV(expenses: Expense[]): void {
  const header = ['Date', 'Category', 'Amount', 'Description'];
  const rows = expenses.map((e) => [
    formatDateShort(e.date),
    e.category,
    e.amount.toFixed(2),
    `"${e.description.replace(/"/g, '""')}"`,
  ]);
  const csv = [header, ...rows].map((r) => r.join(',')).join('\n');
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `expenses-${format(new Date(), 'yyyy-MM-dd')}.csv`;
  a.click();
  URL.revokeObjectURL(url);
}

// ─── Helpers ─────────────────────────────────────────────────────────────────

export function timeAgo(isoStr: string): string {
  const diff = Date.now() - new Date(isoStr).getTime();
  const mins = Math.floor(diff / 60000);
  if (mins < 1) return 'just now';
  if (mins < 60) return `${mins}m ago`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs}h ago`;
  return `${Math.floor(hrs / 24)}d ago`;
}

export function formatAmount(amount: number): string {
  return formatCurrency(amount);
}

export function nextRunLabel(freq: Frequency, time: string): string {
  const [h, m] = time.split(':').map(Number);
  const t = `${h % 12 || 12}:${String(m).padStart(2, '0')} ${h >= 12 ? 'PM' : 'AM'}`;
  if (freq === 'daily') return `Tomorrow at ${t}`;
  if (freq === 'weekly') return `Sunday at ${t}`;
  return `1st of next month at ${t}`;
}
