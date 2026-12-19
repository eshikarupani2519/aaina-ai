import { Loader2 } from "lucide-react";

export default function LoadingSpinner({ label = "Loading...", className = "" }) {
  return (
    <div className={`flex flex-col items-center justify-center gap-3 py-8 ${className}`}>
      <Loader2 className="h-7 w-7 animate-spin text-teal-600" />
      {label && <p className="text-sm font-medium text-slate-500">{label}</p>}
    </div>
  );
}
