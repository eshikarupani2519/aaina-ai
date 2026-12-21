// import { useState } from "react";
// import { CheckCircle2, Circle, Loader2, Trash2, Flag } from "lucide-react";

// const tagTones = {
//   Inspired: "bg-amber-50 text-amber-700 border-amber-200",
//   Calm: "bg-teal-50 text-teal-700 border-teal-200",
//   Overwhelmed: "bg-rose-50 text-rose-700 border-rose-200",
//   Anxious: "bg-orange-50 text-orange-700 border-orange-200",
//   Tired: "bg-slate-100 text-slate-600 border-slate-200",
//   Focused: "bg-sky-50 text-sky-700 border-sky-200",
// };

// const priorityTones = {
//   High: "bg-rose-50 text-rose-600",
//   Normal: "bg-slate-100 text-slate-500",
//   Low: "bg-sky-50 text-sky-600",
// };

// export default function MoodTodoList({ entries, busyId, onToggle, onDelete }) {
//   const [confirmDelete, setConfirmDelete] = useState(null);

//   if (entries.length === 0) {
//     return (
//       <div className="rounded-2xl border border-dashed border-slate-200 bg-white/70 px-6 py-14 text-center">
//         <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-teal-50 text-teal-500">
//           <Flag className="h-6 w-6" />
//         </div>
//         <h3 className="mt-4 text-base font-semibold text-slate-800">No reflections yet</h3>
//         <p className="mx-auto mt-1 max-w-sm text-sm text-slate-400">
//           Your saved mood reflections will appear here as a gentle self-care list. Write your first
//           one using the form.
//         </p>
//       </div>
//     );
//   }

//   return (
//     <ul className="space-y-2.5">
//       {entries.map((entry) => {
//         const done = Boolean(entry.is_completed ?? entry.isComplete ?? entry.completed);
//         const busy = busyId === entry.id;
//         const tag = entry.aura_tag ?? entry.auraTag ?? "";
//         const priority = entry.priority ?? "Normal";

//         return (
//           <li
//             key={entry.id}
//             className={`rounded-2xl border bg-white p-4 shadow-sm ${
//               done ? "border-emerald-100 bg-emerald-50/40" : "border-slate-200"
//             }`}
//           >
//             <div className="flex items-start gap-3">
//               <button
//                 onClick={() => onToggle(entry)}
//                 disabled={busy}
//                 className="mt-0.5 shrink-0 disabled:opacity-50"
//                 aria-label={done ? "Mark as open" : "Mark as resolved"}
//               >
//                 {busy ? (
//                   <Loader2 className="h-5 w-5 animate-spin text-teal-600" />
//                 ) : done ? (
//                   <CheckCircle2 className="h-5 w-5 text-emerald-500" />
//                 ) : (
//                   <Circle className="h-5 w-5 text-slate-300 hover:text-teal-500" />
//                 )}
//               </button>

//               <div className="min-w-0 flex-1">
//                 <p
//                   className={`text-sm leading-relaxed ${
//                     done ? "text-slate-400 line-through" : "text-slate-700"
//                   }`}
//                 >
//                   {entry.reflection}
//                 </p>
//                 <div className="mt-2 flex flex-wrap items-center gap-1.5">
//                   {tag && (
//                     <span className={`rounded-full border px-2 py-0.5 text-[11px] font-semibold ${tagTones[tag] || tagTones.Tired}`}>
//                       {tag}
//                     </span>
//                   )}
//                   <span className={`rounded-full px-2 py-0.5 text-[11px] font-semibold ${priorityTones[priority] || priorityTones.Normal}`}>
//                     {priority} priority
//                   </span>
//                   <span className="text-[11px] text-slate-400">
//                     {entry.created_at ? new Date(entry.created_at).toLocaleString() : ""}
//                   </span>
//                 </div>
//               </div>

//               <button
//                 onClick={() => {
//                   if (confirmDelete === entry.id) {
//                     onDelete(entry);
//                     setConfirmDelete(null);
//                   } else {
//                     setConfirmDelete(entry.id);
//                   }
//                 }}
//                 disabled={busy}
//                 className={`shrink-0 rounded-lg p-1.5 disabled:opacity-50 ${
//                   confirmDelete === entry.id
//                     ? "bg-rose-100 text-rose-600"
//                     : "text-slate-300 hover:bg-slate-50 hover:text-rose-500"
//                 }`}
//                 aria-label={confirmDelete === entry.id ? "Confirm delete" : "Delete entry"}
//               >
//                 <Trash2 className="h-4 w-4" />
//               </button>
//             </div>
//             {confirmDelete === entry.id && (
//               <p className="fade-up mt-2 text-[11px] font-medium text-rose-500">
//                 Click the trash icon again to permanently delete this reflection.
//               </p>
//             )}
//           </li>
//         );
//       })}
//     </ul>
//   );
// }
import { useState } from "react";
import { CheckCircle2, Circle, Loader2, Trash2, Flag } from "lucide-react";

export default function MoodTodoList({
  entries,
  busyId,
  onToggle,
  onDelete,
  auraTags = [],
  priorities = [],
}) {
  const [confirmDelete, setConfirmDelete] = useState(null);

  const getTagTone = (tagName) =>
    auraTags.find((t) => t.name === tagName)?.tone ||
    "bg-slate-100 text-slate-600 border-slate-200";

  const getPriorityTone = (priorityName) =>
    priorities.find((p) => p.name === priorityName)?.tone ||
    "bg-slate-100 text-slate-500";

  if (entries.length === 0) {
    return (
      <div className="rounded-2xl border border-dashed border-slate-200 bg-white/70 px-6 py-14 text-center">
        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-teal-50 text-teal-500">
          <Flag className="h-6 w-6" />
        </div>
        <h3 className="mt-4 text-base font-semibold text-slate-800">No reflections yet</h3>
        <p className="mx-auto mt-1 max-w-sm text-sm text-slate-400">
          Your saved mood reflections will appear here as a gentle self-care list. Write your first
          one using the form.
        </p>
      </div>
    );
  }

  return (
    <ul className="space-y-2.5">
      {entries.map((entry) => {
        const done = Boolean(entry.is_completed);
        const busy = busyId === entry.id;
        const tag = entry.aura_tag || "";
        const priority = entry.priority || "";

        return (
          <li
            key={entry.id}
            className={`rounded-2xl border bg-white p-4 shadow-sm ${
              done ? "border-emerald-100 bg-emerald-50/40" : "border-slate-200"
            }`}
          >
            <div className="flex items-start gap-3">
              <button
                onClick={() => onToggle(entry)}
                disabled={busy}
                className="mt-0.5 shrink-0 disabled:opacity-50"
                aria-label={done ? "Mark as open" : "Mark as resolved"}
              >
                {busy ? (
                  <Loader2 className="h-5 w-5 animate-spin text-teal-600" />
                ) : done ? (
                  <CheckCircle2 className="h-5 w-5 text-emerald-500" />
                ) : (
                  <Circle className="h-5 w-5 text-slate-300 hover:text-teal-500" />
                )}
              </button>

              <div className="min-w-0 flex-1">
                <p
                  className={`text-sm leading-relaxed ${
                    done ? "text-slate-400 line-through" : "text-slate-700"
                  }`}
                >
                  {entry.reflection}
                </p>
                <div className="mt-2 flex flex-wrap items-center gap-1.5">
                  {tag && (
                    <span
                      className={`rounded-full border px-2 py-0.5 text-[11px] font-semibold ${getTagTone(
                        tag
                      )}`}
                    >
                      {tag}
                    </span>
                  )}
                  {priority && (
                    <span
                      className={`rounded-full px-2 py-0.5 text-[11px] font-semibold ${getPriorityTone(
                        priority
                      )}`}
                    >
                      {priority} priority
                    </span>
                  )}
                  <span className="text-[11px] text-slate-400">
                    {entry.created_at ? new Date(entry.created_at).toLocaleString() : ""}
                  </span>
                </div>
              </div>

              <button
                onClick={() => {
                  if (confirmDelete === entry.id) {
                    onDelete(entry);
                    setConfirmDelete(null);
                  } else {
                    setConfirmDelete(entry.id);
                  }
                }}
                disabled={busy}
                className={`shrink-0 rounded-lg p-1.5 disabled:opacity-50 ${
                  confirmDelete === entry.id
                    ? "bg-rose-100 text-rose-600"
                    : "text-slate-300 hover:bg-slate-50 hover:text-rose-500"
                }`}
                aria-label={confirmDelete === entry.id ? "Confirm delete" : "Delete entry"}
              >
                <Trash2 className="h-4 w-4" />
              </button>
            </div>
            {confirmDelete === entry.id && (
              <p className="fade-up mt-2 text-[11px] font-medium text-rose-500">
                Click the trash icon again to permanently delete this reflection.
              </p>
            )}
          </li>
        );
      })}
    </ul>
  );
}