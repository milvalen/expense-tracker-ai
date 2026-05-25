'use client';

import { CATEGORIES, Category, CATEGORY_COLORS, CATEGORY_ICONS } from '../../lib/types';

interface Props {
  dateFrom: string;
  dateTo: string;
  categories: Category[];
  onDateFromChange: (v: string) => void;
  onDateToChange: (v: string) => void;
  onCategoriesChange: (cats: Category[]) => void;
}

export default function ExportFilters({
  dateFrom,
  dateTo,
  categories,
  onDateFromChange,
  onDateToChange,
  onCategoriesChange,
}: Props) {
  const allSelected = categories.length === CATEGORIES.length;

  function toggleCategory(cat: Category) {
    if (categories.includes(cat)) {
      // Keep at least one selected
      if (categories.length === 1) return;
      onCategoriesChange(categories.filter((c) => c !== cat));
    } else {
      onCategoriesChange([...categories, cat]);
    }
  }

  function toggleAll() {
    onCategoriesChange(allSelected ? [CATEGORIES[0]] : [...CATEGORIES]);
  }

  return (
    <div className="space-y-4">
      {/* Date range */}
      <div>
        <p className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-2">
          Date Range
        </p>
        <div className="grid grid-cols-2 gap-2">
          <div>
            <label className="block text-xs text-gray-400 mb-1">From</label>
            <input
              type="date"
              value={dateFrom}
              max={dateTo || undefined}
              onChange={(e) => onDateFromChange(e.target.value)}
              className="w-full px-2.5 py-1.5 text-sm rounded-lg border border-gray-200 text-gray-900 bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500 transition"
            />
          </div>
          <div>
            <label className="block text-xs text-gray-400 mb-1">To</label>
            <input
              type="date"
              value={dateTo}
              min={dateFrom || undefined}
              onChange={(e) => onDateToChange(e.target.value)}
              className="w-full px-2.5 py-1.5 text-sm rounded-lg border border-gray-200 text-gray-900 bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500 transition"
            />
          </div>
        </div>
      </div>

      {/* Category filter */}
      <div>
        <div className="flex items-center justify-between mb-2">
          <p className="text-xs font-semibold text-gray-500 uppercase tracking-wide">
            Categories
          </p>
          <button
            onClick={toggleAll}
            className="text-xs text-indigo-600 hover:text-indigo-800 font-medium"
          >
            {allSelected ? 'Deselect all' : 'Select all'}
          </button>
        </div>
        <div className="flex flex-wrap gap-1.5">
          {CATEGORIES.map((cat) => {
            const selected = categories.includes(cat);
            const color = CATEGORY_COLORS[cat];
            return (
              <button
                key={cat}
                onClick={() => toggleCategory(cat)}
                style={
                  selected
                    ? { backgroundColor: `${color}18`, borderColor: color, color }
                    : undefined
                }
                className={`flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium border transition-all ${
                  selected
                    ? 'shadow-sm'
                    : 'bg-gray-50 border-gray-200 text-gray-500 hover:border-gray-300'
                }`}
              >
                <span>{CATEGORY_ICONS[cat]}</span>
                {cat}
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
