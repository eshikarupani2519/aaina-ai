import { AlertTriangle, X } from "lucide-react";

export default function ErrorBanner({ message, onDismiss, onRetry }) {
  if (!message) return null;

  return (
    <div className="fade-up flex items-start gap-3 rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3.5">
      <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-rose-500" />
      <div className="flex-1">
        <p className="text-sm font-medium text-rose-800">{message}</p>
        {onRetry && (
          <button
            onClick={onRetry}
            className="mt-1.5 text-xs font-semibold text-rose-700 underline underline-offset-2 hover:text-rose-900"
          >
            Try again
          </button>
        )}
      </div>
      {onDismiss && (
        <button
          onClick={onDismiss}
          className="rounded-lg p-1 text-rose-400 hover:bg-rose-100 hover:text-rose-600"
          aria-label="Dismiss"
        >
          <X className="h-4 w-4" />
        </button>
      )}
    </div>
  );
}
