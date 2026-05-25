import { format, parseISO } from 'date-fns';
import { Expense, Category, CATEGORIES } from './types';
import { formatCurrency, formatDateShort } from './utils';

export type ExportFormat = 'csv' | 'json' | 'pdf';

export interface ExportOptions {
  format: ExportFormat;
  filename: string;
  dateFrom: string;
  dateTo: string;
  categories: Category[];
}

export function applyExportFilters(expenses: Expense[], opts: ExportOptions): Expense[] {
  return expenses.filter((e) => {
    if (opts.dateFrom && e.date < opts.dateFrom) return false;
    if (opts.dateTo && e.date > opts.dateTo) return false;
    if (opts.categories.length < CATEGORIES.length && !opts.categories.includes(e.category))
      return false;
    return true;
  });
}

function triggerDownload(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}

export async function exportCSV(expenses: Expense[], filename: string): Promise<void> {
  const header = ['Date', 'Category', 'Amount', 'Description'];
  const rows = expenses.map((e) => [
    formatDateShort(e.date),
    e.category,
    e.amount.toFixed(2),
    `"${e.description.replace(/"/g, '""')}"`,
  ]);
  const csv = [header, ...rows].map((r) => r.join(',')).join('\n');
  triggerDownload(new Blob([csv], { type: 'text/csv;charset=utf-8;' }), `${filename}.csv`);
}

export async function exportJSON(expenses: Expense[], filename: string): Promise<void> {
  const data = {
    exportedAt: new Date().toISOString(),
    totalRecords: expenses.length,
    totalAmount: expenses.reduce((s, e) => s + e.amount, 0),
    expenses: expenses.map((e) => ({
      date: e.date,
      category: e.category,
      amount: e.amount,
      description: e.description,
    })),
  };
  triggerDownload(
    new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' }),
    `${filename}.json`
  );
}

export async function exportPDF(expenses: Expense[], filename: string): Promise<void> {
  const { jsPDF } = await import('jspdf');
  const doc = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' });

  const pageW = doc.internal.pageSize.getWidth();
  const margin = 14;
  const colW = [28, 36, 28, 94];
  const rowH = 8;
  let y = margin;

  // Header block
  doc.setFillColor(79, 70, 229);
  doc.rect(0, 0, pageW, 28, 'F');
  doc.setTextColor(255, 255, 255);
  doc.setFontSize(16);
  doc.setFont('helvetica', 'bold');
  doc.text('Expense Report', margin, 12);
  doc.setFontSize(9);
  doc.setFont('helvetica', 'normal');
  doc.text(`Generated ${format(new Date(), 'MMMM d, yyyy')}`, margin, 20);

  const total = expenses.reduce((s, e) => s + e.amount, 0);
  doc.text(`${expenses.length} records · Total ${formatCurrency(total)}`, pageW - margin, 20, {
    align: 'right',
  });

  y = 38;

  // Table header
  doc.setFillColor(243, 244, 246);
  doc.rect(margin, y, pageW - margin * 2, rowH, 'F');
  doc.setTextColor(75, 85, 99);
  doc.setFontSize(8);
  doc.setFont('helvetica', 'bold');
  const headers = ['Date', 'Category', 'Amount', 'Description'];
  let x = margin;
  headers.forEach((h, i) => {
    doc.text(h, x + 2, y + 5.5);
    x += colW[i];
  });
  y += rowH;

  // Rows
  doc.setFont('helvetica', 'normal');
  expenses.forEach((e, idx) => {
    if (y + rowH > doc.internal.pageSize.getHeight() - margin) {
      doc.addPage();
      y = margin;
    }
    if (idx % 2 === 1) {
      doc.setFillColor(249, 250, 251);
      doc.rect(margin, y, pageW - margin * 2, rowH, 'F');
    }
    doc.setTextColor(17, 24, 39);
    x = margin;
    const cells = [
      formatDateShort(e.date),
      e.category,
      formatCurrency(e.amount),
      e.description,
    ];
    cells.forEach((cell, i) => {
      const maxChars = Math.floor((colW[i] - 4) / 1.8);
      const text = cell.length > maxChars ? cell.slice(0, maxChars - 1) + '…' : cell;
      doc.text(text, x + 2, y + 5.5);
      x += colW[i];
    });
    // row border
    doc.setDrawColor(229, 231, 235);
    doc.line(margin, y + rowH, pageW - margin, y + rowH);
    y += rowH;
  });

  doc.save(`${filename}.pdf`);
}

export async function runExport(expenses: Expense[], opts: ExportOptions): Promise<void> {
  // Simulate slight processing delay for UX feedback
  await new Promise((r) => setTimeout(r, 400));
  switch (opts.format) {
    case 'csv':  return exportCSV(expenses, opts.filename);
    case 'json': return exportJSON(expenses, opts.filename);
    case 'pdf':  return exportPDF(expenses, opts.filename);
  }
}
