import { Trash2 } from "lucide-react";

const toneStyles = {
  info: { dot: "bg-teal-500", text: "text-slate-600" },
  success: { dot: "bg-emerald-500", text: "text-emerald-700" },
  warning: { dot: "bg-amber-500", text: "text-amber-700" },
};

export default function AuditLogs({ logs, onClear }) {
  return (
    <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
      <div className="mb-3 flex items-center justify-between">
        <div>
          <h2 className="text-base font-semibold text-slate-900">Audit Logs</h2>
          <p className="text-xs text-slate-400">Session activity trail</p>
        </div>
        <button
          onClick={onClear}
          disabled={logs.length === 0}
          className="flex items-center gap-1.5 rounded-xl border border-slate-200 px-2.5 py-1.5 text-xs font-medium text-slate-500 hover:bg-slate-50 hover:text-rose-600 disabled:cursor-not-allowed disabled:opacity-50"
        >
          <Trash2 className="h-3.5 w-3.5" />
          Clear
        </button>
      </div>

      {logs.length === 0 ? (
        <p className="rounded-xl border border-dashed border-slate-200 bg-slate-50/60 px-4 py-6 text-center text-sm text-slate-400">
          No activity yet. Start a scan to see logs here.
        </p>
      ) : (
        <ul className="max-h-72 space-y-1.5 overflow-y-auto pr-1">
          {logs.map((log) => {
            const tone = toneStyles[log.tone] || toneStyles.info;
            return (
              <li
                key={log.id}
                className="flex items-start gap-2.5 rounded-xl border border-slate-100 bg-slate-50/60 px-3 py-2"
              >
                <span className={`mt-1.5 h-2 w-2 shrink-0 rounded-full ${tone.dot}`} />
                <div className="min-w-0 flex-1">
                  <p className={`text-xs font-medium leading-relaxed ${tone.text}`}>
                    {log.message}
                  </p>
                  <p className="text-[10px] font-medium text-slate-400">{log.time}</p>
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}
