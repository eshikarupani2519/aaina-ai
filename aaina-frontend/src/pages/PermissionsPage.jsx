import { useEffect, useState } from "react";
import Navbar from "../components/Navbar";
import PermissionCard from "../components/PermissionCard";
import StatusBadge from "../components/StatusBadge";
import ErrorBanner from "../components/ErrorBanner";
import LoadingSpinner from "../components/LoadingSpinner";
import { Globe, MonitorDown, ShieldAlert, Puzzle } from "lucide-react";
import * as permissionService from "../services/permissionService";

const DEFINITIONS = [
  {
    key: "browsing_history",
    icon: "browsing",
    title: "Chrome Browsing History Access",
    description:
      "Allows AAINA AI to review which sites you spend time on (YouTube, Instagram, Reddit, etc.) so wellbeing insights can reflect your real habits.",
  },
  {
    key: "screen_time",
    icon: "screen",
    title: "Daily Screen Time & App Usage Insights",
    description:
      "Summarises your daily screen time and top apps to help you notice patterns between digital habits and mood.",
  },
  {
    key: "camera",
    icon: "camera",
    title: "Camera Access (Face Scanner)",
    description:
      "Required for the live Face Scanner. This also mirrors your real browser permission state for the camera.",
  },
];

const TRACKED_SITES = ["YouTube", "Instagram", "Reddit", "Twitter / X", "Netflix", "News"];

export default function PermissionsPage() {
  const [permissions, setPermissions] = useState([]);
  const [usage, setUsage] = useState([]);
  const [loading, setLoading] = useState(true);
  const [usageLoading, setUsageLoading] = useState(true);
  const [loadError, setLoadError] = useState("");
  const [actionError, setActionError] = useState("");
  const [busyKey, setBusyKey] = useState(null);
  const [cameraStatus, setCameraStatus] = useState("unknown");

  useEffect(() => {
    async function bootstrap() {
      try {
        const data = await permissionService.getPermissions();
        setPermissions(data);
      } catch (err) {
        setLoadError(err?.message || "Could not load your permissions from the backend.");
      } finally {
        setLoading(false);
      }
    }
    bootstrap();

    if (navigator.permissions?.query) {
      navigator.permissions
        .query({ name: "camera" })
        .then((status) => {
          setCameraStatus(status.state);
          status.onchange = () => setCameraStatus(status.state);
        })
        .catch(() => setCameraStatus("unavailable"));
    } else {
      setCameraStatus("unavailable");
    }
  }, []);

  useEffect(() => {
    if (!usage) return;
    if (usage.length === 0 && !loadError) setUsageLoading(false);
  }, [usage, loadError]);

  useEffect(() => {
    async function loadUsage() {
      try {
        const data = await permissionService.getTrackedSiteUsage();
        setUsage(data);
      } catch {
        setUsage([]);
      } finally {
        setUsageLoading(false);
      }
    }
    loadUsage();
  }, []);

  async function handleToggle(permission) {
    const nextGranted = !permission.granted;
    setBusyKey(permission.key);
    setActionError("");

    if (permission.key === "camera" && nextGranted) {
      try {
        const stream = await navigator.mediaDevices.getUserMedia({ video: true });
        stream.getTracks().forEach((t) => t.stop());
      } catch {
        setActionError(
          "The browser blocked camera access, so this permission could not be granted. Please allow the camera and try again."
        );
        setBusyKey(null);
        return;
      }
    }

    try {
      const updated = await permissionService.updatePermission(permission.key, {
        granted: nextGranted,
      });
      setPermissions((prev) =>
        prev.map((p) =>
          p.key === permission.key
            ? { ...p, granted: updated?.granted ?? nextGranted }
            : p
        )
      );
    } catch (err) {
      setActionError(err?.message || "Could not save this permission change.");
    } finally {
      setBusyKey(null);
    }
  }

  function decorate(def) {
    const existing = permissions.find((p) => p.key === def.key) || {};
    const isCamera = def.key === "camera";
    return {
      ...def,
      granted: existing.granted ?? false,
      browserStatus: isCamera ? cameraStatus : null,
    };
  }

  return (
    <div className="min-h-screen bg-slate-50">
      <Navbar />
      <main className="mx-auto max-w-4xl px-4 py-8 sm:px-6">
        <div className="mb-6">
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">Digital Wellbeing & Permissions</h1>
          <p className="mt-1 text-sm text-slate-500">
            You decide what AAINA AI may see. Every choice is stored on the backend against your
            account, never on this device.
          </p>
        </div>

        {loadError && (
          <div className="mb-5">
            <ErrorBanner message={loadError} onRetry={() => window.location.reload()} />
          </div>
        )}
        {actionError && (
          <div className="mb-5">
            <ErrorBanner message={actionError} onDismiss={() => setActionError("")} />
          </div>
        )}

        {loading ? (
          <LoadingSpinner label="Loading your permissions..." />
        ) : (
          <div className="space-y-3">
            {DEFINITIONS.map((def) => (
              <PermissionCard
                key={def.key}
                permission={decorate(def)}
                busy={busyKey === def.key}
                onToggle={handleToggle}
              />
            ))}
          </div>
        )}

        <section className="mt-6 rounded-2xl border border-amber-200 bg-amber-50/70 p-5">
          <div className="flex items-start gap-3.5">
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-amber-100 text-amber-600">
              <ShieldAlert className="h-5 w-5" />
            </span>
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <h2 className="text-sm font-semibold text-amber-900">Privacy Note — Chrome History</h2>
                <StatusBadge tone="warning">
                  <Puzzle className="h-3 w-3" />
                  Extension Not Connected
                </StatusBadge>
              </div>
              <p className="mt-1.5 text-xs leading-relaxed text-amber-800">
                Reading your live Chrome browsing history from a web app is not possible directly.
                It requires a companion Chrome Extension using the{" "}
                <code className="rounded bg-amber-100 px-1 py-0.5 font-mono text-[11px]">chrome.history</code>{" "}
                API. Until that extension is installed and connected, browsing-based insights stay
                paused and nothing is collected.
              </p>
            </div>
          </div>
        </section>

        <section className="mt-5 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="mb-4 flex items-center gap-2.5">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-teal-50 text-teal-600">
              <MonitorDown className="h-4.5 w-4.5" />
            </span>
            <div>
              <h2 className="text-base font-semibold text-slate-900">Tracked Site Usage</h2>
              <p className="text-xs text-slate-400">Appears once the companion extension is connected</p>
            </div>
          </div>

          {usageLoading ? (
            <LoadingSpinner label="Checking tracked site usage..." className="py-4" />
          ) : usage.length === 0 ? (
            <div className="rounded-xl border border-dashed border-slate-200 bg-slate-50/60 px-4 py-8 text-center">
              <Globe className="mx-auto h-6 w-6 text-slate-300" />
              <p className="mt-2 text-sm font-medium text-slate-500">No tracked usage yet</p>
              <p className="mx-auto mt-1 max-w-sm text-xs leading-relaxed text-slate-400">
                Connect the companion Chrome Extension to see time spent on your most-visited sites
                here.
              </p>
            </div>
          ) : (
            <ul className="space-y-2">
              {usage.map((site) => (
                <li
                  key={site.site ?? site.name}
                  className="flex items-center justify-between rounded-xl border border-slate-100 bg-slate-50/60 px-3.5 py-2.5"
                >
                  <span className="text-sm font-medium text-slate-700">
                    {site.site ?? site.name}
                  </span>
                  <span className="text-sm font-semibold text-teal-700">
                    {site.minutes ?? site.time ?? site.duration ?? "—"}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </section>
      </main>
    </div>
  );
}
