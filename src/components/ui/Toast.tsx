import { CheckCircle2, AlertCircle, X } from 'lucide-react';

export interface ToastMessage {
  id: number;
  text: string;
  type: 'success' | 'error';
}

interface ToastProps {
  toast: ToastMessage | null;
  onDismiss: () => void;
}

export function Toast({ toast, onDismiss }: ToastProps) {
  if (!toast) return null;

  const isError = toast.type === 'error';

  return (
    <div
      role="status"
      aria-live="polite"
      className="fixed bottom-4 right-4 z-50 flex items-center gap-2.5 rounded-xl border px-4 py-2.5 text-xs font-medium shadow-xl transition-all"
      style={{
        backgroundColor: 'var(--bg-panel)',
        borderColor: isError ? 'var(--danger)' : 'var(--accent-primary)',
        color: 'var(--text-primary)',
      }}
    >
      {isError ? (
        <AlertCircle className="h-4 w-4 shrink-0" style={{ color: 'var(--danger)' }} />
      ) : (
        <CheckCircle2 className="h-4 w-4 shrink-0" style={{ color: 'var(--success)' }} />
      )}
      <span>{toast.text}</span>
      <button
        type="button"
        onClick={onDismiss}
        aria-label="Dismiss notification"
        className="ml-1 rounded p-0.5 opacity-70 hover:opacity-100"
      >
        <X className="h-3.5 w-3.5" />
      </button>
    </div>
  );
}
