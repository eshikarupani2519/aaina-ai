import { CheckCircle2, Circle, Loader2, Camera, Globe, Clock } from "lucide-react";

const iconMap = {
  camera: Camera,
  browsing: Globe,
  screen: Clock,
};

export default function PermissionCard({ permission, busy, onToggle }) {
  const Icon = iconMap[permission.icon] || Shield;
  const granted = Boolean(permission.granted);

  return (
    <div
      className={`rounded-2xl border bg-white p-5 shadow-sm ${
        granted ? "border-emerald-200" : "border-slate-200"
      }`}
    >
      <div className="flex items-start justify-between gap-4">
        <div className="flex items-start gap-3.5">
          <span
            className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${
              granted ? "bg-emerald-50 text-emerald-600" : "bg-slate-100 text-slate-500"
            }`}
          >
            <Icon className="h-5 w-5" />
          </span>
          <div className="max-w-md">
            <h3 className="text-sm font-semibold text-slate-900">{permission.title}</h3>
            <p className="mt-1 text-xs leading-relaxed text-slate-500">
              {permission.description}
            </p>
            {permission.browserStatus && (
              <p className="mt-2 inline-flex items-center gap-1.5 rounded-full bg-slate-50 px-2.5 py-0.5 text-[11px] font-medium text-slate-500">
                <span className={`h-1.5 w-1.5 rounded-full ${granted ? "bg-emerald-500" : "bg-slate-300"}`} />
                Browser status: {permission.browserStatus}
              </p>
            )}
          </div>
        </div>

        <button
          onClick={() => onToggle(permission)}
          disabled={busy}
          className="flex shrink-0 items-center gap-2 rounded-xl border px-3.5 py-2 text-xs font-semibold disabled:cursor-wait disabled:opacity-60"
        >
          {busy ? (
            <Loader2 className="h-3.5 w-3.5 animate-spin text-teal-600" />
          ) : granted ? (
            <CheckCircle2 className="h-3.5 w-3.5 text-emerald-500" />
          ) : (
            <Circle className="h-3.5 w-3.5 text-slate-300" />
          )}
          <span className={granted ? "text-rose-600" : "text-teal-700"}>
            {granted ? "Revoke" : "Grant"}
          </span>
        </button>
      </div>
    </div>
  );
}

function Shield(props) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className="h-5 w-5" {...props}>
      <path d="M12 3l7 3v5c0 4.5-3 8.5-7 10-4-1.5-7-5.5-7-10V6l7-3z" strokeLinejoin="round" />
    </svg>
  );
}
