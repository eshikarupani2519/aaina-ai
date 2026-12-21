// import { useState } from "react";
// import { Sparkles, Loader2 } from "lucide-react";
// import { AURA_TAGS, analyzeMoodText, suggestAuraTag } from "../utils/moodAnalyzer";

// const PRIORITIES = ["Normal", "High", "Low"];

// const tagTones = {
//   Inspired: "bg-amber-50 border-amber-200 text-amber-700",
//   Calm: "bg-teal-50 border-teal-200 text-teal-700",
//   Overwhelmed: "bg-rose-50 border-rose-200 text-rose-700",
//   Anxious: "bg-orange-50 border-orange-200 text-orange-700",
//   Tired: "bg-slate-100 border-slate-200 text-slate-600",
//   Focused: "bg-sky-50 border-sky-200 text-sky-700",
// };

// export default function MoodForm({ onSubmit, saving }) {
//   const [reflection, setReflection] = useState("");
//   const [auraTag, setAuraTag] = useState("Calm");
//   const [priority, setPriority] = useState("Normal");
//   const [error, setError] = useState("");

//   const preview = analyzeMoodText(reflection);

//   async function handleSubmit(e) {
//     e.preventDefault();
//     if (!reflection.trim()) {
//       setError("Please write a short reflection before saving.");
//       return;
//     }
//     setError("");
//     try {
//       await onSubmit({ reflection: reflection.trim(), auraTag, priority });
//       setReflection("");
//       setAuraTag("Calm");
//       setPriority("Normal");
//     } catch (err) {
//       setError(err?.message || "Could not save your reflection. Please try again.");
//     }
//   }

//   return (
//     <form
//       onSubmit={handleSubmit}
//       className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"
//     >
//       <div className="mb-4 flex items-center gap-2.5">
//         <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-teal-50 text-teal-600">
//           <Sparkles className="h-4.5 w-4.5" />
//         </span>
//         <div>
//           <h2 className="text-base font-semibold text-slate-900">New Mood Reflection</h2>
//           <p className="text-xs text-slate-400">How are you feeling right now?</p>
//         </div>
//       </div>

//       <label className="block text-xs font-semibold text-slate-600" htmlFor="reflection">
//         Your reflection
//       </label>
//       <textarea
//         id="reflection"
//         value={reflection}
//         onChange={(e) => setReflection(e.target.value)}
//         rows={4}
//         placeholder="Today I felt..."
//         className="mt-1.5 w-full resize-none rounded-xl border border-slate-200 bg-slate-50/60 px-3.5 py-3 text-sm text-slate-800 placeholder:text-slate-400 focus:border-teal-400 focus:bg-white focus:outline-none focus:ring-2 focus:ring-teal-100"
//       />

//       {reflection.trim() && (
//         <div className="fade-up mt-2 flex flex-wrap items-center gap-2 rounded-xl border border-teal-100 bg-teal-50/60 px-3 py-2">
//           <span className="text-[11px] font-semibold uppercase tracking-wide text-teal-700">
//             Sentiment preview
//           </span>
//           <span className="text-xs font-medium text-slate-600">
//             {preview.sentiment} · {preview.sentimentScore}% intensity · {preview.wordCount} words
//           </span>
//         </div>
//       )}

//       <div className="mt-4">
//         <p className="text-xs font-semibold text-slate-600">Aura Tag</p>
//         <div className="mt-2 flex flex-wrap gap-2">
//           {AURA_TAGS.map((tag) => (
//             <button
//               key={tag}
//               type="button"
//               onClick={() => setAuraTag(tag)}
//               className={`rounded-full border px-3 py-1.5 text-xs font-semibold ${
//                 auraTag === tag
//                   ? tagTones[tag] + " ring-2 ring-teal-200"
//                   : "border-slate-200 bg-white text-slate-500 hover:bg-slate-50"
//               }`}
//             >
//               {tag}
//             </button>
//           ))}
//         </div>
//         {reflection.trim() && suggestAuraTag(reflection) && suggestAuraTag(reflection) !== auraTag && (
//           <button
//             type="button"
//             onClick={() => setAuraTag(suggestAuraTag(reflection))}
//             className="mt-2 text-[11px] font-semibold text-teal-700 underline underline-offset-2"
//           >
//             Suggestion: tag as "{suggestAuraTag(reflection)}"
//           </button>
//         )}
//       </div>

//       <div className="mt-4">
//         <p className="text-xs font-semibold text-slate-600">Action Priority</p>
//         <div className="mt-2 flex gap-2">
//           {PRIORITIES.map((p) => (
//             <button
//               key={p}
//               type="button"
//               onClick={() => setPriority(p)}
//               className={`rounded-xl border px-3.5 py-1.5 text-xs font-semibold ${
//                 priority === p
//                   ? "border-teal-300 bg-teal-50 text-teal-700"
//                   : "border-slate-200 bg-white text-slate-500 hover:bg-slate-50"
//               }`}
//             >
//               {p}
//             </button>
//           ))}
//         </div>
//       </div>

//       {error && (
//         <p className="mt-3 rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2 text-xs font-medium text-rose-700">
//           {error}
//         </p>
//       )}

//       <button
//         type="submit"
//         disabled={saving}
//         className="mt-5 flex w-full items-center justify-center gap-2 rounded-xl bg-teal-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-teal-700 disabled:cursor-not-allowed disabled:opacity-60"
//       >
//         {saving && <Loader2 className="h-4 w-4 animate-spin" />}
//         {saving ? "Saving..." : "Save Reflection"}
//       </button>
//     </form>
//   );
// }
import { useEffect, useState } from "react";
import { Sparkles, Loader2 } from "lucide-react";
import * as moodService from "../services/moodService";

export default function MoodForm({ onSubmit, saving, auraTags = [], priorities = [] }) {
  const [reflection, setReflection] = useState("");
  const [auraTag, setAuraTag] = useState("");
  const [priority, setPriority] = useState("");
  const [preview, setPreview] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!auraTag && auraTags.length > 0) setAuraTag(auraTags[0].name);
    if (!priority && priorities.length > 0) setPriority(priorities[0].name);
  }, [auraTags, priorities, auraTag, priority]);

  useEffect(() => {
    if (!reflection.trim()) {
      setPreview(null);
      return;
    }
    const timer = setTimeout(async () => {
      try {
        const res = await moodService.analyzeMood(reflection);
        setPreview(res);
      } catch {
        setPreview(null);
      }
    }, 350);
    return () => clearTimeout(timer);
  }, [reflection]);

  async function handleSubmit(e) {
    e.preventDefault();
    if (!reflection.trim()) {
      setError("Please write a short reflection before saving.");
      return;
    }
    setError("");
    try {
      await onSubmit({ reflection: reflection.trim(), auraTag, priority });
      setReflection("");
      setPreview(null);
      if (auraTags.length > 0) setAuraTag(auraTags[0].name);
      if (priorities.length > 0) setPriority(priorities[0].name);
    } catch (err) {
      setError(err?.message || "Could not save your reflection. Please try again.");
    }
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"
    >
      <div className="mb-4 flex items-center gap-2.5">
        <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-teal-50 text-teal-600">
          <Sparkles className="h-4.5 w-4.5" />
        </span>
        <div>
          <h2 className="text-base font-semibold text-slate-900">New Mood Reflection</h2>
          <p className="text-xs text-slate-400">How are you feeling right now?</p>
        </div>
      </div>

      <label className="block text-xs font-semibold text-slate-600" htmlFor="reflection">
        Your reflection
      </label>
      <textarea
        id="reflection"
        value={reflection}
        onChange={(e) => setReflection(e.target.value)}
        rows={4}
        placeholder="Today I felt..."
        className="mt-1.5 w-full resize-none rounded-xl border border-slate-200 bg-slate-50/60 px-3.5 py-3 text-sm text-slate-800 placeholder:text-slate-400 focus:border-teal-400 focus:bg-white focus:outline-none focus:ring-2 focus:ring-teal-100"
      />

      {preview && (
        <div className="fade-up mt-2 flex flex-wrap items-center gap-2 rounded-xl border border-teal-100 bg-teal-50/60 px-3 py-2">
          <span className="text-[11px] font-semibold uppercase tracking-wide text-teal-700">
            Sentiment preview
          </span>
          <span className="text-xs font-medium text-slate-600">
            {preview.sentiment} · {preview.sentiment_score}% intensity · {preview.word_count} words
          </span>
        </div>
      )}

      <div className="mt-4">
        <p className="text-xs font-semibold text-slate-600">Aura Tag</p>
        <div className="mt-2 flex flex-wrap gap-2">
          {auraTags.map(({ name, tone }) => (
            <button
              key={name}
              type="button"
              onClick={() => setAuraTag(name)}
              className={`rounded-full border px-3 py-1.5 text-xs font-semibold ${
                auraTag === name
                  ? `${tone} ring-2 ring-teal-200`
                  : "border-slate-200 bg-white text-slate-500 hover:bg-slate-50"
              }`}
            >
              {name}
            </button>
          ))}
        </div>
        {preview?.suggested_tag && preview.suggested_tag !== auraTag && (
          <button
            type="button"
            onClick={() => setAuraTag(preview.suggested_tag)}
            className="mt-2 text-[11px] font-semibold text-teal-700 underline underline-offset-2"
          >
            Suggestion: tag as "{preview.suggested_tag}"
          </button>
        )}
      </div>

      <div className="mt-4">
        <p className="text-xs font-semibold text-slate-600">Action Priority</p>
        <div className="mt-2 flex gap-2">
          {priorities.map(({ name }) => (
            <button
              key={name}
              type="button"
              onClick={() => setPriority(name)}
              className={`rounded-xl border px-3.5 py-1.5 text-xs font-semibold ${
                priority === name
                  ? "border-teal-300 bg-teal-50 text-teal-700"
                  : "border-slate-200 bg-white text-slate-500 hover:bg-slate-50"
              }`}
            >
              {name}
            </button>
          ))}
        </div>
      </div>

      {error && (
        <p className="mt-3 rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2 text-xs font-medium text-rose-700">
          {error}
        </p>
      )}

      <button
        type="submit"
        disabled={saving}
        className="mt-5 flex w-full items-center justify-center gap-2 rounded-xl bg-teal-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-teal-700 disabled:cursor-not-allowed disabled:opacity-60"
      >
        {saving && <Loader2 className="h-4 w-4 animate-spin" />}
        {saving ? "Saving..." : "Save Reflection"}
      </button>
    </form>
  );
}