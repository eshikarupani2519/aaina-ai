import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import Navbar from "../components/Navbar";
import LoadingSpinner from "../components/LoadingSpinner";
import ErrorBanner from "../components/ErrorBanner";
import StatusBadge from "../components/StatusBadge";
import { useAuth } from "../context/AuthContext";
import * as moodService from "../services/moodService";
import { ScanFace, BookHeart, ShieldCheck, ArrowRight, Sparkles } from "lucide-react";

const quickActions = [
  {
    to: "/scanner",
    icon: ScanFace,
    title: "Start a Face Scan",
    description: "A gentle, on-device read of your current emotional state.",
  },
  {
    to: "/journal",
    icon: BookHeart,
    title: "Write a Mood Reflection",
    description: "Capture how you feel and set a small self-care intention.",
  },
  {
    to: "/permissions",
    icon: ShieldCheck,
    title: "Digital Wellbeing",
    description: "Choose what AAINA AI may know about your digital habits.",
  },
];

export default function DashboardPage() {
  const { user } = useAuth();
  const [entries, setEntries] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    moodService
      .getMoods()
      .then((data) => active && setEntries(data))
      .catch((err) => active && setError(err?.message || "Could not load recent journal activity."))
      .finally(() => active && setLoading(false));
    return () => {
      active = false;
    };
  }, []);

  const isDone = (e) => Boolean(e.is_completed ?? e.isComplete ?? e.completed);
  const openTasks = entries.filter((e) => !isDone(e)).length;
  const recent = entries.slice(0, 4);

  const hour = new Date().getHours();
  const greeting = hour < 12 ? "Good morning" : hour < 18 ? "Good afternoon" : "Good evening";

  return (
    <div className="min-h-screen bg-slate-50">
      <Navbar />
      <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6">
        <section className="mb-8 overflow-hidden rounded-2xl border border-teal-100 bg-gradient-to-br from-teal-600 to-teal-700 p-7 text-white shadow-sm sm:p-9">
          <div className="flex items-center gap-2 text-teal-100">
            <Sparkles className="h-4 w-4" />
            <span className="text-xs font-semibold uppercase tracking-wide">{greeting}</span>
          </div>
          <h1 className="mt-2 text-2xl font-bold tracking-tight sm:text-3xl">
            Hello, {user?.name || "friend"}
          </h1>
          <p className="mt-2 max-w-xl text-sm leading-relaxed text-teal-50">
            Whatever today holds, this is a quiet space to check in with yourself — one reflection,
            one scan, one small step at a time.
          </p>
        </section>

        <div className="mb-8 grid grid-cols-1 gap-4 md:grid-cols-3">
          {quickActions.map(({ to, icon: Icon, title, description }) => (
            <Link
              key={to}
              to={to}
              className="group rounded-2xl border border-slate-200 bg-white p-5 shadow-sm hover:border-teal-300 hover:shadow-md"
            >
              <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-teal-50 text-teal-600 group-hover:bg-teal-600 group-hover:text-white">
                <Icon className="h-5 w-5" />
              </span>
              <div className="mt-3.5 flex items-center justify-between">
                <h2 className="text-sm font-semibold text-slate-900">{title}</h2>
                <ArrowRight className="h-4 w-4 text-slate-300 group-hover:translate-x-0.5 group-hover:text-teal-600" />
              </div>
              <p className="mt-1 text-xs leading-relaxed text-slate-500">{description}</p>
            </Link>
          ))}
        </div>

        <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="text-base font-semibold text-slate-900">Recent Journal Activity</h2>
              <p className="text-xs text-slate-400">Your latest reflections from the backend</p>
            </div>
            <div className="flex items-center gap-2">
              <StatusBadge tone="info">{entries.length} entries</StatusBadge>
              <StatusBadge tone="warning">{openTasks} open</StatusBadge>
            </div>
          </div>

          {loading ? (
            <LoadingSpinner label="Loading recent activity..." />
          ) : error ? (
            <ErrorBanner message={error} onRetry={() => window.location.reload()} />
          ) : recent.length === 0 ? (
            <div className="rounded-xl border border-dashed border-slate-200 bg-slate-50/60 px-4 py-10 text-center">
              <p className="text-sm font-medium text-slate-500">No reflections yet</p>
              <p className="mx-auto mt-1 max-w-sm text-xs leading-relaxed text-slate-400">
                When you write your first mood reflection, it will appear here.
              </p>
              <Link
                to="/journal"
                className="mt-4 inline-flex items-center gap-1.5 rounded-xl bg-teal-600 px-4 py-2 text-xs font-semibold text-white hover:bg-teal-700"
              >
                Write your first reflection
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>
          ) : (
            <ul className="space-y-2.5">
              {recent.map((entry) => {
                const done = isDone(entry);
                const tag = entry.aura_tag ?? entry.auraTag ?? "";
                return (
                  <li
                    key={entry.id}
                    className="flex items-start justify-between gap-4 rounded-xl border border-slate-100 bg-slate-50/60 px-4 py-3"
                  >
                    <div className="min-w-0">
                      <p
                        className={`truncate text-sm font-medium ${
                          done ? "text-slate-400 line-through" : "text-slate-700"
                        }`}
                      >
                        {entry.reflection}
                      </p>
                      <p className="mt-0.5 text-[11px] text-slate-400">
                        {entry.created_at ? new Date(entry.created_at).toLocaleString() : ""}
                      </p>
                    </div>
                    {tag && <StatusBadge tone={done ? "success" : "info"}>{tag}</StatusBadge>}
                  </li>
                );
              })}
            </ul>
          )}
        </section>
      </main>
    </div>
  );
}
