// import { useEffect, useState } from "react";
// import Navbar from "../components/Navbar";
// import MoodForm from "../components/MoodForm";
// import MoodTodoList from "../components/MoodTodoList";
// import ErrorBanner from "../components/ErrorBanner";
// import LoadingSpinner from "../components/LoadingSpinner";
// import * as moodService from "../services/moodService";

// export default function MoodJournalPage() {
//   const [entries, setEntries] = useState([]);
//   const [loading, setLoading] = useState(true);
//   const [loadError, setLoadError] = useState("");
//   const [saving, setSaving] = useState(false);
//   const [busyId, setBusyId] = useState(null);
//   const [actionError, setActionError] = useState("");

//   async function refresh() {
//     setLoading(true);
//     setLoadError("");
//     try {
//       const data = await moodService.getMoods();
//       setEntries(data);
//     } catch (err) {
//       setLoadError(err?.message || "Could not load your journal from the backend.");
//     } finally {
//       setLoading(false);
//     }
//   }

//   useEffect(() => {
//     refresh();
//   }, []);

//   async function handleCreate(payload) {
//     setSaving(true);
//     setActionError("");
//     try {
//       await moodService.createMood(payload);
//       await refresh();
//     } finally {
//       setSaving(false);
//     }
//   }

//   async function handleToggle(entry) {
//     setBusyId(entry.id);
//     setActionError("");
//     try {
//       await moodService.toggleMoodComplete(entry.id);
//       setEntries((prev) =>
//         prev.map((e) =>
//           e.id === entry.id
//             ? { ...e, is_completed: !(e.is_completed ?? e.isComplete ?? e.completed) }
//             : e
//         )
//       );
//     } catch (err) {
//       setActionError(err?.message || "Could not update this reflection.");
//     } finally {
//       setBusyId(null);
//     }
//   }

//   async function handleDelete(entry) {
//     setBusyId(entry.id);
//     setActionError("");
//     try {
//       await moodService.deleteMood(entry.id);
//       setEntries((prev) => prev.filter((e) => e.id !== entry.id));
//     } catch (err) {
//       setActionError(err?.message || "Could not delete this reflection.");
//     } finally {
//       setBusyId(null);
//     }
//   }

//   async function handleClearAll() {
//     if (!window.confirm("Clear every reflection in your journal? This cannot be undone.")) return;
//     setActionError("");
//     try {
//       await moodService.clearAllMoods();
//       setEntries([]);
//     } catch (err) {
//       setActionError(err?.message || "Could not clear your journal.");
//     }
//   }

//   const isDone = (e) => Boolean(e.is_completed ?? e.isComplete ?? e.completed);
//   const openTasks = entries.filter((e) => !isDone(e)).length;
//   const resolvedTasks = entries.filter(isDone).length;

//   const stats = [
//     { label: "Total Entries", value: entries.length, tone: "text-slate-900" },
//     { label: "Open Tasks", value: openTasks, tone: "text-amber-600" },
//     { label: "Resolved Tasks", value: resolvedTasks, tone: "text-emerald-600" },
//   ];

//   return (
//     <div className="min-h-screen bg-slate-50">
//       <Navbar />
//       <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6">
//         <div className="mb-6 flex flex-wrap items-start justify-between gap-4">
//           <div>
//             <h1 className="text-2xl font-bold tracking-tight text-slate-900">Mood Journal</h1>
//             <p className="mt-1 text-sm text-slate-500">
//               Reflect gently, and keep small self-care promises to yourself.
//             </p>
//           </div>
//           {entries.length > 0 && (
//             <button
//               onClick={handleClearAll}
//               className="rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2 text-xs font-semibold text-rose-600 hover:bg-rose-100"
//             >
//               Clear All Entries
//             </button>
//           )}
//         </div>

//         <div className="mb-6 grid grid-cols-3 gap-3 sm:gap-4">
//           {stats.map(({ label, value, tone }) => (
//             <div
//               key={label}
//               className="rounded-2xl border border-slate-200 bg-white p-4 text-center shadow-sm sm:p-5"
//             >
//               <p className={`text-2xl font-bold sm:text-3xl ${tone}`}>{loading ? "—" : value}</p>
//               <p className="mt-1 text-[11px] font-semibold uppercase tracking-wide text-slate-400 sm:text-xs">
//                 {label}
//               </p>
//             </div>
//           ))}
//         </div>

//         {loadError && (
//           <div className="mb-5">
//             <ErrorBanner message={loadError} onRetry={refresh} />
//           </div>
//         )}
//         {actionError && (
//           <div className="mb-5">
//             <ErrorBanner message={actionError} onDismiss={() => setActionError("")} />
//           </div>
//         )}

//         {loading ? (
//           <LoadingSpinner label="Loading your journal..." />
//         ) : (
//           <div className="grid grid-cols-1 gap-5 lg:grid-cols-5">
//             <div className="lg:col-span-2">
//               <MoodForm onSubmit={handleCreate} saving={saving} />
//             </div>
//             <div className="lg:col-span-3">
//               <MoodTodoList
//                 entries={entries}
//                 busyId={busyId}
//                 onToggle={handleToggle}
//                 onDelete={handleDelete}
//               />
//             </div>
//           </div>
//         )}
//       </main>
//     </div>
//   );
// }
import { useEffect, useState } from "react";
import Navbar from "../components/Navbar";
import MoodForm from "../components/MoodForm";
import MoodTodoList from "../components/MoodTodoList";
import ErrorBanner from "../components/ErrorBanner";
import LoadingSpinner from "../components/LoadingSpinner";
import * as moodService from "../services/moodService";

export default function MoodJournalPage() {
  const [entries, setEntries] = useState([]);
  const [statsData, setStatsData] = useState({ open_tasks: 0, resolved_tasks: 0 });
  const [config, setConfig] = useState({ aura_tags: [], priorities: [] });
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState("");
  const [saving, setSaving] = useState(false);
  const [busyId, setBusyId] = useState(null);
  const [actionError, setActionError] = useState("");

  async function refresh() {
    setLoading(true);
    setLoadError("");
    try {
      const [moodRes, configRes] = await Promise.all([
        moodService.getMoods(),
        moodService.getMoodConfig(),
      ]);
      setEntries(moodRes.items);
      setStatsData(moodRes.stats);
      setConfig(configRes);
    } catch (err) {
      setLoadError(err?.message || "Could not load your journal from the backend.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    refresh();
  }, []);

  async function handleCreate(payload) {
    setSaving(true);
    setActionError("");
    try {
      await moodService.createMood(payload);
      await refresh();
    } finally {
      setSaving(false);
    }
  }

  async function handleToggle(entry) {
    setBusyId(entry.id);
    setActionError("");
    try {
      await moodService.toggleMoodComplete(entry.id);
      const { items, stats } = await moodService.getMoods();
      setEntries(items);
      setStatsData(stats);
    } catch (err) {
      setActionError(err?.message || "Could not update this reflection.");
    } finally {
      setBusyId(null);
    }
  }

  async function handleDelete(entry) {
    setBusyId(entry.id);
    setActionError("");
    try {
      await moodService.deleteMood(entry.id);
      const { items, stats } = await moodService.getMoods();
      setEntries(items);
      setStatsData(stats);
    } catch (err) {
      setActionError(err?.message || "Could not delete this reflection.");
    } finally {
      setBusyId(null);
    }
  }

  async function handleClearAll() {
    if (!window.confirm("Clear every reflection in your journal? This cannot be undone.")) return;
    setActionError("");
    try {
      await moodService.clearAllMoods();
      setEntries([]);
      setStatsData({ open_tasks: 0, resolved_tasks: 0 });
    } catch (err) {
      setActionError(err?.message || "Could not clear your journal.");
    }
  }

  const stats = [
    { label: "Open Tasks", value: statsData.open_tasks, tone: "text-amber-600" },
    { label: "Resolved Tasks", value: statsData.resolved_tasks, tone: "text-emerald-600" },
  ];

  return (
    <div className="min-h-screen bg-slate-50">
      <Navbar />
      <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6">
        <div className="mb-6 flex flex-wrap items-start justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold tracking-tight text-slate-900">Mood Journal</h1>
            <p className="mt-1 text-sm text-slate-500">
              Reflect gently, and keep small self-care promises to yourself.
            </p>
          </div>
          {entries.length > 0 && (
            <button
              onClick={handleClearAll}
              className="rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2 text-xs font-semibold text-rose-600 hover:bg-rose-100"
            >
              Clear All Entries
            </button>
          )}
        </div>

        <div className="mb-6 grid grid-cols-2 gap-3 sm:gap-4">
          {stats.map(({ label, value, tone }) => (
            <div
              key={label}
              className="rounded-2xl border border-slate-200 bg-white p-4 text-center shadow-sm sm:p-5"
            >
              <p className={`text-2xl font-bold sm:text-3xl ${tone}`}>{loading ? "—" : value}</p>
              <p className="mt-1 text-[11px] font-semibold uppercase tracking-wide text-slate-400 sm:text-xs">
                {label}
              </p>
            </div>
          ))}
        </div>

        {loadError && (
          <div className="mb-5">
            <ErrorBanner message={loadError} onRetry={refresh} />
          </div>
        )}
        {actionError && (
          <div className="mb-5">
            <ErrorBanner message={actionError} onDismiss={() => setActionError("")} />
          </div>
        )}

        {loading ? (
          <LoadingSpinner label="Loading your journal..." />
        ) : (
          <div className="grid grid-cols-1 gap-5 lg:grid-cols-5">
            <div className="lg:col-span-2">
              <MoodForm
                onSubmit={handleCreate}
                saving={saving}
                auraTags={config.aura_tags}
                priorities={config.priorities}
              />
            </div>
            <div className="lg:col-span-3">
              <MoodTodoList
                entries={entries}
                busyId={busyId}
                onToggle={handleToggle}
                onDelete={handleDelete}
                auraTags={config.aura_tags}
                priorities={config.priorities}
              />
            </div>
          </div>
        )}
      </main>
    </div>
  );
}