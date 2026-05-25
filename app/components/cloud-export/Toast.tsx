'use client';

import { useEffect, useState } from 'react';
import { Check, X } from 'lucide-react';

interface Props {
  message: string | null;
  onDismiss: () => void;
}

export default function Toast({ message, onDismiss }: Props) {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    if (!message) { setVisible(false); return; }
    setVisible(true);
    const t = setTimeout(() => { setVisible(false); setTimeout(onDismiss, 300); }, 4000);
    return () => clearTimeout(t);
  }, [message, onDismiss]);

  return (
    <div
      className={`fixed bottom-6 left-1/2 -translate-x-1/2 z-[60] transition-all duration-300 ${
        visible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4 pointer-events-none'
      }`}
    >
      <div className="flex items-center gap-3 bg-gray-900 text-white px-4 py-3 rounded-2xl shadow-2xl max-w-sm">
        <div className="w-6 h-6 bg-emerald-500 rounded-full flex items-center justify-center flex-none">
          <Check size={13} strokeWidth={3} />
        </div>
        <p className="text-sm font-medium">{message}</p>
        <button onClick={() => { setVisible(false); setTimeout(onDismiss, 300); }}
          className="text-gray-400 hover:text-white transition-colors ml-1">
          <X size={14} />
        </button>
      </div>
    </div>
  );
}
