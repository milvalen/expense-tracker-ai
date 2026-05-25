'use client';

import { useState, useCallback } from 'react';
import { ArrowLeft, Check, Copy, ExternalLink, Loader2, Link2, Wifi } from 'lucide-react';
import {
  ExportTemplate,
  IntegrationService,
  ExportRecord,
  ServiceId,
  TEMPLATES,
  SERVICES,
  generateShareLink,
  downloadCSV,
  formatAmount,
} from '../../lib/cloudExport';
import { Expense } from '../../lib/types';
import { generateId } from '../../lib/utils';

// ─── QR Code Mockup ───────────────────────────────────────────────────────────

function QRMockup({ seed }: { seed: string }) {
  const hash = seed.split('').reduce((a, c, i) => a ^ (c.charCodeAt(0) * (i + 7)), 0);
  const N = 11;
  const cells = Array.from({ length: N * N }, (_, i) => {
    const r = Math.floor(i / N);
    const c = i % N;
    // Finder patterns (corners)
    if (r < 3 && c < 3) return true;
    if (r < 3 && c >= N - 3) return true;
    if (r >= N - 3 && c < 3) return true;
    // Timing
    if (r === 6 || c === 6) return (r + c) % 2 === 0;
    // Data
    return ((hash * (i * 31 + 17)) >>> 0) % 3 !== 0;
  });

  return (
    <div className="p-1.5 bg-white rounded-lg border border-gray-100 shadow-sm inline-block">
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: `repeat(${N}, 1fr)`,
          width: 66,
          height: 66,
          gap: 1,
        }}
      >
        {cells.map((on, i) => (
          <div
            key={i}
            style={{
              backgroundColor: on ? '#111827' : '#ffffff',
              borderRadius: 1,
            }}
          />
        ))}
      </div>
    </div>
  );
}

// ─── Processing Pipeline ───────────────────────────────────────────────────────

interface Step {
  label: string;
  sub: string;
}

function ProcessingView({
  service,
  template,
  expenses,
  onComplete,
}: {
  service: IntegrationService;
  template: ExportTemplate;
  expenses: Expense[];
  onComplete: (record: Partial<ExportRecord>) => void;
}) {
  const [step, setStep] = useState(0);
  const steps: Step[] = [
    { label: 'Preparing data', sub: `${expenses.length} records` },
    { label: `Applying ${template.label} template`, sub: 'Formatting fields…' },
    { label: `Sending to ${service.label}`, sub: 'Establishing connection…' },
    { label: 'Finalising', sub: 'Almost done…' },
  ];

  useCallback(() => {
    let s = 0;
    const tick = () => {
      s++;
      setStep(s);
      if (s < steps.length) setTimeout(tick, 700 + Math.random() * 400);
      else {
        const shareLink = service.id !== 'download' ? generateShareLink() : undefined;
        if (service.id === 'download') downloadCSV(expenses);
        setTimeout(
          () =>
            onComplete({
              shareLink,
              recordCount: expenses.length,
              totalAmount: expenses.reduce((sum, e) => sum + e.amount, 0),
              fileSizeKb: +(expenses.length * 0.18 + 1.2).toFixed(1),
            }),
          500
        );
      }
    };
    setTimeout(tick, 600);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])();

  const done = step >= steps.length;

  return (
    <div className="flex flex-col items-center justify-center py-8 px-6">
      <div
        className={`w-14 h-14 rounded-2xl flex items-center justify-center text-2xl mb-5 ${service.iconBg}`}
      >
        {done ? '✅' : service.icon}
      </div>

      <div className="w-full space-y-2.5 max-w-xs">
        {steps.map((s, i) => {
          const isPast = i < step;
          const isCurrent = i === step;
          return (
            <div key={i} className={`flex items-center gap-3 transition-opacity ${i > step ? 'opacity-30' : 'opacity-100'}`}>
              <div
                className={`w-5 h-5 rounded-full flex items-center justify-center flex-none transition-colors ${
                  isPast
                    ? 'bg-emerald-500'
                    : isCurrent
                    ? 'bg-indigo-500'
                    : 'bg-gray-200'
                }`}
              >
                {isPast ? (
                  <Check size={11} className="text-white" strokeWidth={3} />
                ) : isCurrent ? (
                  <Loader2 size={11} className="text-white animate-spin" />
                ) : null}
              </div>
              <div>
                <p className={`text-sm font-medium leading-none ${isCurrent ? 'text-indigo-700' : isPast ? 'text-gray-700' : 'text-gray-400'}`}>
                  {s.label}
                </p>
                {isCurrent && (
                  <p className="text-xs text-gray-400 mt-0.5">{s.sub}</p>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

// ─── Share Result ─────────────────────────────────────────────────────────────

function ShareResult({
  service,
  record,
  onDone,
}: {
  service: IntegrationService;
  record: Partial<ExportRecord>;
  onDone: () => void;
}) {
  const [copied, setCopied] = useState(false);
  const [showQR, setShowQR] = useState(false);

  function copy() {
    if (record.shareLink) navigator.clipboard.writeText(record.shareLink).catch(() => {});
    setCopied(true);
    setTimeout(() => setCopied(false), 2500);
  }

  return (
    <div className="px-5 py-4 space-y-5">
      {/* Success banner */}
      <div className="flex items-center gap-3 bg-emerald-50 border border-emerald-200 rounded-xl p-4">
        <div className="w-9 h-9 rounded-xl bg-emerald-100 flex items-center justify-center text-lg flex-none">
          ✅
        </div>
        <div>
          <p className="text-sm font-semibold text-emerald-800">Export complete!</p>
          <p className="text-xs text-emerald-600 mt-0.5">
            {record.recordCount} records · {formatAmount(record.totalAmount ?? 0)} ·{' '}
            {record.fileSizeKb} KB · via {service.label}
          </p>
        </div>
      </div>

      {/* Share link */}
      {record.shareLink && (
        <div className="space-y-2">
          <div className="flex items-center gap-2 mb-1">
            <Link2 size={13} className="text-gray-400" />
            <p className="text-xs font-semibold text-gray-500 uppercase tracking-wide">
              Shareable Link
            </p>
          </div>
          <div className="flex items-center gap-2">
            <div className="flex-1 flex items-center bg-gray-50 border border-gray-200 rounded-lg overflow-hidden">
              <span className="flex-1 px-3 py-2 text-xs text-gray-600 font-mono truncate">
                {record.shareLink}
              </span>
              <button
                onClick={() => window.open(record.shareLink, '_blank')}
                className="px-2 py-2 border-l border-gray-200 text-gray-400 hover:text-gray-600 transition-colors"
              >
                <ExternalLink size={13} />
              </button>
            </div>
            <button
              onClick={copy}
              className={`flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-semibold transition-all ${
                copied
                  ? 'bg-emerald-500 text-white'
                  : 'bg-indigo-600 text-white hover:bg-indigo-700'
              }`}
            >
              {copied ? <Check size={12} /> : <Copy size={12} />}
              {copied ? 'Copied!' : 'Copy'}
            </button>
          </div>
          <p className="text-[10px] text-gray-400">
            Link expires in 7 days · View-only access
          </p>
        </div>
      )}

      {/* QR Code */}
      {record.shareLink && (
        <div>
          <button
            onClick={() => setShowQR((v) => !v)}
            className="text-xs text-indigo-600 font-semibold hover:text-indigo-800 flex items-center gap-1"
          >
            {showQR ? 'Hide' : 'Show'} QR code
          </button>
          {showQR && (
            <div className="mt-3 flex items-center gap-4 bg-gray-50 rounded-xl p-4 border border-gray-100">
              <QRMockup seed={record.shareLink} />
              <div>
                <p className="text-xs font-semibold text-gray-700 mb-0.5">Scan to open</p>
                <p className="text-[10px] text-gray-400 leading-relaxed">
                  Scan with any camera app to open the shared report on another device
                </p>
              </div>
            </div>
          )}
        </div>
      )}

      <button
        onClick={onDone}
        className="w-full py-2.5 rounded-xl bg-gray-100 text-gray-700 text-sm font-semibold hover:bg-gray-200 transition-colors"
      >
        Export another
      </button>
    </div>
  );
}

// ─── Service Tile ─────────────────────────────────────────────────────────────

function ServiceTile({
  service,
  selected,
  connected,
  onSelect,
  onConnect,
}: {
  service: IntegrationService;
  selected: boolean;
  connected: boolean;
  onSelect: () => void;
  onConnect: () => void;
}) {
  const [connecting, setConnecting] = useState(false);

  async function handleConnect(e: React.MouseEvent) {
    e.stopPropagation();
    setConnecting(true);
    await new Promise((r) => setTimeout(r, 1400));
    setConnecting(false);
    onConnect();
  }

  return (
    <button
      onClick={connected ? onSelect : undefined}
      disabled={!connected && !connecting}
      className={`relative flex flex-col items-start p-3 rounded-xl border-2 text-left transition-all w-full ${
        selected
          ? 'border-indigo-400 bg-indigo-50 shadow-sm'
          : connected
          ? 'border-gray-200 bg-white hover:border-gray-300 hover:bg-gray-50'
          : 'border-dashed border-gray-200 bg-gray-50 opacity-70'
      }`}
    >
      {selected && (
        <span className="absolute top-2 right-2 w-4 h-4 bg-indigo-500 rounded-full flex items-center justify-center">
          <Check size={10} className="text-white" strokeWidth={3} />
        </span>
      )}

      <div className={`w-8 h-8 rounded-lg flex items-center justify-center text-base mb-2 ${service.iconBg}`}>
        {service.icon}
      </div>
      <p className="text-xs font-semibold text-gray-900 leading-none">{service.label}</p>
      <p className="text-[10px] text-gray-400 mt-0.5">{service.format}</p>

      {connected ? (
        <div className="flex items-center gap-1 mt-1.5">
          <div className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
          <span className="text-[10px] text-emerald-600 font-medium">Connected</span>
        </div>
      ) : (
        <button
          onClick={handleConnect}
          className="mt-1.5 text-[10px] font-semibold text-indigo-600 hover:text-indigo-800 flex items-center gap-1"
        >
          {connecting ? (
            <>
              <Loader2 size={9} className="animate-spin" /> Connecting…
            </>
          ) : (
            <>
              <Wifi size={9} /> Connect
            </>
          )}
        </button>
      )}
    </button>
  );
}

// ─── Main Templates Tab ───────────────────────────────────────────────────────

type Stage = 'templates' | 'services' | 'processing' | 'result';

interface Props {
  expenses: Expense[];
  onExportComplete: (record: Partial<ExportRecord>) => void;
}

export default function TemplatesTab({ expenses, onExportComplete }: Props) {
  const [stage, setStage] = useState<Stage>('templates');
  const [selectedTemplate, setSelectedTemplate] = useState<ExportTemplate | null>(null);
  const [selectedService, setSelectedService] = useState<IntegrationService | null>(null);
  const [connectedServices, setConnectedServices] = useState<Set<ServiceId>>(
    new Set(SERVICES.filter((s) => s.connected).map((s) => s.id))
  );
  const [result, setResult] = useState<Partial<ExportRecord> | null>(null);

  function handleTemplateSelect(t: ExportTemplate) {
    setSelectedTemplate(t);
    setSelectedService(null);
    setStage('services');
  }

  function handleConnect(id: ServiceId) {
    setConnectedServices((prev) => new Set([...prev, id]));
  }

  function handleExport() {
    if (!selectedTemplate || !selectedService) return;
    setStage('processing');
  }

  function handleProcessingComplete(record: Partial<ExportRecord>) {
    const full = {
      ...record,
      id: generateId(),
      templateId: selectedTemplate!.id,
      serviceId: selectedService!.id,
      timestamp: new Date().toISOString(),
      status: 'completed' as const,
    };
    setResult(full);
    onExportComplete(full);
    setStage('result');
  }

  function reset() {
    setStage('templates');
    setSelectedTemplate(null);
    setSelectedService(null);
    setResult(null);
  }

  // ── Stage: Processing ──
  if (stage === 'processing' && selectedTemplate && selectedService) {
    return (
      <ProcessingView
        service={selectedService}
        template={selectedTemplate}
        expenses={expenses}
        onComplete={handleProcessingComplete}
      />
    );
  }

  // ── Stage: Result ──
  if (stage === 'result' && selectedService && result) {
    return <ShareResult service={selectedService} record={result} onDone={reset} />;
  }

  // ── Stage: Service picker ──
  if (stage === 'services' && selectedTemplate) {
    return (
      <div className="px-5 py-4 space-y-4">
        <button
          onClick={() => setStage('templates')}
          className="flex items-center gap-1.5 text-sm text-gray-500 hover:text-gray-800 font-medium"
        >
          <ArrowLeft size={14} /> Templates
        </button>

        {/* Selected template recap */}
        <div className={`flex items-center gap-3 rounded-xl border p-3 ${selectedTemplate.bg}`}>
          <span className="text-2xl">{selectedTemplate.icon}</span>
          <div>
            <p className={`text-sm font-bold ${selectedTemplate.color}`}>
              {selectedTemplate.label}
            </p>
            <p className="text-xs text-gray-500 mt-0.5">
              Fields: {selectedTemplate.fields.join(', ')}
            </p>
          </div>
        </div>

        <div>
          <p className="text-xs font-semibold text-gray-400 uppercase tracking-wide mb-2">
            Choose Destination
          </p>
          <div className="grid grid-cols-3 gap-2">
            {SERVICES.map((s) => (
              <ServiceTile
                key={s.id}
                service={s}
                selected={selectedService?.id === s.id}
                connected={connectedServices.has(s.id)}
                onSelect={() => setSelectedService(s)}
                onConnect={() => handleConnect(s.id)}
              />
            ))}
          </div>
        </div>

        {selectedService && (
          <div className="space-y-2 pt-1">
            <div className="flex items-center justify-between text-xs text-gray-500">
              <span>{expenses.length} records will be exported</span>
              <span className="font-mono text-gray-400">
                {selectedTemplate.formats.includes('CSV')
                  ? '.csv'
                  : selectedTemplate.formats[0].toLowerCase()}
              </span>
            </div>
            <button
              onClick={handleExport}
              className="w-full py-2.5 rounded-xl bg-indigo-600 text-white text-sm font-bold hover:bg-indigo-700 transition-colors shadow-sm"
            >
              Export to {selectedService.label} →
            </button>
          </div>
        )}
      </div>
    );
  }

  // ── Stage: Templates ──
  return (
    <div className="px-5 py-4 space-y-4">
      <p className="text-xs font-semibold text-gray-400 uppercase tracking-wide">
        Export Templates
      </p>
      <div className="space-y-2">
        {TEMPLATES.map((t) => (
          <button
            key={t.id}
            onClick={() => handleTemplateSelect(t)}
            className={`w-full flex items-start gap-3 p-4 rounded-xl border-2 text-left transition-all hover:shadow-sm ${t.bg} hover:border-current`}
          >
            <span className="text-2xl flex-none mt-0.5">{t.icon}</span>
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2">
                <p className={`text-sm font-bold ${t.color}`}>{t.label}</p>
                {t.badge && (
                  <span className="text-[10px] font-semibold px-1.5 py-0.5 bg-white/70 rounded-full border border-current/20 text-current opacity-70">
                    {t.badge}
                  </span>
                )}
              </div>
              <p className="text-xs text-gray-500 mt-0.5 leading-relaxed">{t.description}</p>
              <div className="flex items-center gap-1.5 mt-2 flex-wrap">
                {t.formats.map((f) => (
                  <span
                    key={f}
                    className="text-[10px] font-mono font-semibold px-1.5 py-0.5 bg-white/70 rounded border border-gray-200 text-gray-500"
                  >
                    {f}
                  </span>
                ))}
              </div>
            </div>
          </button>
        ))}
      </div>
    </div>
  );
}
