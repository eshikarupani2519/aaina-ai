export default function AnalyticsPanel({ metrics, saving, onSave, saveDisabled }) {
  const rows = [
    { label: "Detection Confidence", value: metrics.confidence, icon: "◎", sub: "Soul Resonance" },
    { label: "Dominant Expression", value: metrics.expression, icon: "☺" },
    { label: "Liveness / Shield", value: metrics.liveness, icon: "🛡" },
    { label: "Estimated Age", value: metrics.age, icon: "◈" },
    { label: "Expression Confidence", value: metrics.expressionConfidence, icon: "%" },
    { label: "Head Angle (yaw / pitch)", value: metrics.headAngle, icon: "∠" },
    { label: "Landmarks", value: metrics.landmarks, icon: "⁘" },
    { label: "Latency", value: metrics.latency, icon: "⏱" },
  ];

  return (
    <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
      <div className="mb-4 flex items-center justify-between">
        <div>
          <h2 className="text-base font-semibold text-slate-900">Analysis Panel</h2>
          <p className="text-xs text-slate-400">Live facial insight readout</p>
        </div>
        {saveDisabled && (
          <span className="rounded-full border border-slate-200 bg-slate-50 px-2.5 py-0.5 text-xs font-medium text-slate-500">
            Awaiting scan
          </span>
        )}
      </div>

      <dl className="grid grid-cols-1 gap-2 sm:grid-cols-2">
        {rows.map(({ label, value, sub }) => (
          <div
            key={label}
            className="rounded-xl border border-slate-100 bg-slate-50/60 px-3.5 py-2.5"
          >
            <dt className="text-[11px] font-semibold uppercase tracking-wide text-slate-400">
              {label}
            </dt>
            <dd className="mt-0.5 text-sm font-semibold text-slate-800">
              {value ?? "—"}
              {sub && value && (
                <span className="ml-2 text-[11px] font-normal text-slate-400">{sub}</span>
              )}
            </dd>
          </div>
        ))}
      </dl>

      <button
        onClick={onSave}
        disabled={saving || saveDisabled}
        className="mt-4 w-full rounded-xl bg-teal-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-teal-700 disabled:cursor-not-allowed disabled:opacity-50"
      >
        {saving ? "Saving to backend..." : "Save / Send to Backend"}
      </button>
      <p className="mt-2 text-center text-[11px] leading-relaxed text-slate-400">
        Insights are estimates from on-device analysis, never a clinical diagnosis.
      </p>
    </section>
  );
}
