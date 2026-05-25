'use client';

import { useState } from 'react';
import { Plus, Trash2, Zap } from 'lucide-react';
import {
  ExportSchedule,
  Frequency,
  TemplateId,
  ServiceId,
  TEMPLATES,
  SERVICES,
  nextRunLabel,
  loadSchedules,
  saveSchedules,
} from '../../lib/cloudExport';
import { generateId } from '../../lib/utils';

interface Props {
  schedules: ExportSchedule[];
  onChange: (s: ExportSchedule[]) => void;
}

const FREQ_OPTIONS: { value: Frequency; label: string; sub: string }[] = [
  { value: 'daily', label: 'Daily', sub: 'Every day' },
  { value: 'weekly', label: 'Weekly', sub: 'Every Sunday' },
  { value: 'monthly', label: 'Monthly', sub: '1st of month' },
];

function ScheduleCard({
  schedule,
  onToggle,
  onDelete,
}: {
  schedule: ExportSchedule;
  onToggle: () => void;
  onDelete: () => void;
}) {
  const template = TEMPLATES.find((t) => t.id === schedule.templateId);
  const service = SERVICES.find((s) => s.id === schedule.serviceId);
  const [h, m] = schedule.time.split(':').map(Number);
  const timeStr = `${h % 12 || 12}:${String(m).padStart(2, '0')} ${h >= 12 ? 'PM' : 'AM'}`;

  return (
    <div
      className={`rounded-xl border p-3.5 transition-all ${
        schedule.enabled ? 'border-indigo-200 bg-indigo-50/40' : 'border-gray-200 bg-gray-50'
      }`}
    >
      <div className="flex items-start gap-3">
        <div className="w-9 h-9 rounded-xl bg-white border border-gray-100 flex items-center justify-center text-lg flex-none shadow-sm">
          {template?.icon}
        </div>
        <div className="flex-1 min-w-0">
          <div className="flex items-center justify-between gap-2">
            <p className="text-sm font-semibold text-gray-900 truncate">{template?.label}</p>
            <div className="flex items-center gap-1.5 flex-none">
              <button
                onClick={onDelete}
                className="p-1 rounded text-gray-300 hover:text-red-400 transition-colors"
              >
                <Trash2 size={13} />
              </button>
              {/* Toggle */}
              <button
                onClick={onToggle}
                className={`relative w-9 h-5 rounded-full transition-colors ${
                  schedule.enabled ? 'bg-indigo-500' : 'bg-gray-200'
                }`}
              >
                <span
                  className={`absolute top-0.5 left-0.5 w-4 h-4 bg-white rounded-full shadow transition-transform ${
                    schedule.enabled ? 'translate-x-4' : 'translate-x-0'
                  }`}
                />
              </button>
            </div>
          </div>
          <p className="text-xs text-gray-400 mt-0.5">
            {FREQ_OPTIONS.find((f) => f.value === schedule.frequency)?.label} · {timeStr} · via{' '}
            {service?.label}
          </p>
          {schedule.enabled && (
            <div className="flex items-center gap-1.5 mt-2">
              <Zap size={10} className="text-indigo-400" />
              <span className="text-[10px] text-indigo-500 font-medium">
                Next run: {nextRunLabel(schedule.frequency, schedule.time)}
              </span>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default function ScheduleTab({ schedules, onChange }: Props) {
  const [creating, setCreating] = useState(false);
  const [newTemplate, setNewTemplate] = useState<TemplateId>('monthly-summary');
  const [newService, setNewService] = useState<ServiceId>('email');
  const [newFreq, setNewFreq] = useState<Frequency>('weekly');
  const [newTime, setNewTime] = useState('09:00');

  function toggleSchedule(id: string) {
    const updated = schedules.map((s) =>
      s.id === id ? { ...s, enabled: !s.enabled } : s
    );
    onChange(updated);
    saveSchedules(updated);
  }

  function deleteSchedule(id: string) {
    const updated = schedules.filter((s) => s.id !== id);
    onChange(updated);
    saveSchedules(updated);
  }

  function createSchedule() {
    const newSched: ExportSchedule = {
      id: generateId(),
      templateId: newTemplate,
      serviceId: newService,
      frequency: newFreq,
      time: newTime,
      enabled: true,
      nextRun: nextRunLabel(newFreq, newTime),
    };
    const updated = [newSched, ...schedules];
    onChange(updated);
    saveSchedules(updated);
    setCreating(false);
  }

  const connectedServices = SERVICES.filter((s) => s.connected);

  return (
    <div className="px-5 py-4 space-y-4">
      {/* Active schedules */}
      <div>
        <div className="flex items-center justify-between mb-3">
          <p className="text-xs font-semibold text-gray-400 uppercase tracking-wide">
            Active Schedules
          </p>
          <button
            onClick={() => setCreating((v) => !v)}
            className="flex items-center gap-1 text-xs font-semibold text-indigo-600 hover:text-indigo-800"
          >
            <Plus size={13} />
            New
          </button>
        </div>

        {schedules.length === 0 && !creating && (
          <p className="text-sm text-gray-400 py-4 text-center">No schedules configured</p>
        )}

        <div className="space-y-2">
          {schedules.map((s) => (
            <ScheduleCard
              key={s.id}
              schedule={s}
              onToggle={() => toggleSchedule(s.id)}
              onDelete={() => deleteSchedule(s.id)}
            />
          ))}
        </div>
      </div>

      {/* Create form */}
      {creating && (
        <div className="rounded-xl border-2 border-dashed border-indigo-200 bg-indigo-50/30 p-4 space-y-3">
          <p className="text-xs font-semibold text-indigo-600 uppercase tracking-wide">
            New Schedule
          </p>

          <div className="space-y-2">
            <div>
              <label className="block text-xs text-gray-500 mb-1">Template</label>
              <select
                value={newTemplate}
                onChange={(e) => setNewTemplate(e.target.value as TemplateId)}
                className="w-full px-2.5 py-1.5 text-sm rounded-lg border border-gray-200 bg-white text-gray-900 focus:outline-none focus:ring-2 focus:ring-indigo-500"
              >
                {TEMPLATES.map((t) => (
                  <option key={t.id} value={t.id}>
                    {t.icon} {t.label}
                  </option>
                ))}
              </select>
            </div>

            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="block text-xs text-gray-500 mb-1">Frequency</label>
                <select
                  value={newFreq}
                  onChange={(e) => setNewFreq(e.target.value as Frequency)}
                  className="w-full px-2.5 py-1.5 text-sm rounded-lg border border-gray-200 bg-white text-gray-900 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                >
                  {FREQ_OPTIONS.map((f) => (
                    <option key={f.value} value={f.value}>{f.label}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs text-gray-500 mb-1">Time</label>
                <input
                  type="time"
                  value={newTime}
                  onChange={(e) => setNewTime(e.target.value)}
                  className="w-full px-2.5 py-1.5 text-sm rounded-lg border border-gray-200 bg-white text-gray-900 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs text-gray-500 mb-1">Destination</label>
              <select
                value={newService}
                onChange={(e) => setNewService(e.target.value as ServiceId)}
                className="w-full px-2.5 py-1.5 text-sm rounded-lg border border-gray-200 bg-white text-gray-900 focus:outline-none focus:ring-2 focus:ring-indigo-500"
              >
                {connectedServices.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.icon} {s.label}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="flex gap-2 pt-1">
            <button
              onClick={() => setCreating(false)}
              className="flex-1 py-1.5 rounded-lg border border-gray-200 text-xs font-medium text-gray-500 hover:bg-gray-50"
            >
              Cancel
            </button>
            <button
              onClick={createSchedule}
              className="flex-1 py-1.5 rounded-lg bg-indigo-600 text-white text-xs font-semibold hover:bg-indigo-700"
            >
              Create Schedule
            </button>
          </div>
        </div>
      )}

      {/* Info footer */}
      <div className="rounded-xl bg-gray-50 border border-gray-100 p-3">
        <p className="text-[11px] text-gray-400 leading-relaxed">
          Scheduled exports run automatically and are stored in your export history. Connected
          services must remain active for delivery to succeed.
        </p>
      </div>
    </div>
  );
}
