const styles = {
  success: "bg-emerald-50 text-emerald-700 border-emerald-200",
  warning: "bg-amber-50 text-amber-700 border-amber-200",
  danger: "bg-rose-50 text-rose-700 border-rose-200",
  info: "bg-teal-50 text-teal-700 border-teal-200",
  neutral: "bg-slate-100 text-slate-600 border-slate-200",
};

export default function StatusBadge({ tone = "neutral", children }) {
  const cls = styles[tone] || styles.neutral;
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-semibold ${cls}`}
    >
      {children}
    </span>
  );
}
