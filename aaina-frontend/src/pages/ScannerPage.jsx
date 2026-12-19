// import { useCallback, useEffect, useRef, useState } from "react";
// import Navbar from "../components/Navbar";
// import FaceScannerCard from "../components/FaceScannerCard";
// import AnalyticsPanel from "../components/AnalyticsPanel";
// import AuditLogs from "../components/AuditLogs";
// import ErrorBanner from "../components/ErrorBanner";
// import LoadingSpinner from "../components/LoadingSpinner";
// import {
//   loadFaceModels,
//   detectFromVideo,
//   detectFromImage,
//   areModelsLoaded,
// } from "../services/faceApiService";
// import * as predictionService from "../services/predictionService";
// import { computeHeadAngles, formatAngle } from "../utils/faceGeometry";

// let logId = 0;

// const emptyMetrics = {
//   confidence: null,
//   expression: null,
//   liveness: "Not verified (2D)",
//   age: null,
//   expressionConfidence: null,
//   headAngle: null,
//   landmarks: null,
//   latency: null,
// };

// export default function ScannerPage() {
//   const videoRef = useRef(null);
//   const canvasRef = useRef(null);
//   const previewRef = useRef(null);
//   const streamRef = useRef(null);
//   const rafRef = useRef(null);
//   const detectingRef = useRef(false);

//   const [mode, setMode] = useState("webcam");
//   const [modelsReady, setModelsReady] = useState(areModelsLoaded());
//   const [modelLabel, setModelLabel] = useState("");
//   const [cameraActive, setCameraActive] = useState(false);
//   const [uploadedImage, setUploadedImage] = useState(null);
//   const [metrics, setMetrics] = useState(emptyMetrics);
//   const [boxStyle, setBoxStyle] = useState(null);
//   const [logs, setLogs] = useState([]);
//   const [error, setError] = useState("");
//   const [saveError, setSaveError] = useState("");
//   const [saveSuccess, setSaveSuccess] = useState("");
//   const [saving, setSaving] = useState(false);

//   const addLog = useCallback((message, tone = "info") => {
//     setLogs((prev) =>
//       [
//         {
//           id: ++logId,
//           message,
//           tone,
//           time: new Date().toLocaleTimeString(),
//         },
//         ...prev,
//       ].slice(0, 50)
//     );
//   }, []);

//   useEffect(() => {
//     if (modelsReady) return;
//     let active = true;
//     addLog("Loading face analysis models from CDN...");
//     loadFaceModels((label) => active && setModelLabel(label))
//       .then(() => {
//         if (!active) return;
//         setModelsReady(true);
//         setModelLabel("");
//         addLog("All face analysis models loaded successfully.", "success");
//       })
//       .catch(() => {
//         if (!active) return;
//         setError("Could not load the face analysis models. Please check your connection and refresh.");
//         addLog("Model loading failed.", "warning");
//       });
//     return () => {
//       active = false;
//     };
//   }, [modelsReady, addLog]);

//   useEffect(
//     () => () => {
//       stopCamera();
//       if (rafRef.current) cancelAnimationFrame(rafRef.current);
//     },
//     []
//   );

//   function stopCamera() {
//     streamRef.current?.getTracks().forEach((t) => t.stop());
//     streamRef.current = null;
//     setCameraActive(false);
//     setBoxStyle(null);
//   }

//   async function handleStart() {
//     setError("");
//     try {
//       const stream = await navigator.mediaDevices.getUserMedia({ video: { width: 640, height: 480 } });
//       streamRef.current = stream;
//       if (videoRef.current) {
//         videoRef.current.srcObject = stream;
//         await videoRef.current.play().catch(() => {});
//       }
//       setCameraActive(true);
//       setUploadedImage(null);
//       addLog("Webcam started. Live scanning active.", "success");
//       startLoop();
//     } catch {
//       setError("Camera access was denied or is unavailable. Please allow camera access and try again.");
//       addLog("Webcam start denied by browser.", "warning");
//     }
//   }

//   function handleStop() {
//     stopCamera();
//     setMetrics(emptyMetrics);
//     addLog("Webcam stopped. Scanning paused.");
//   }

//   function startLoop() {
//     const tick = async () => {
//       if (!streamRef.current || detectingRef.current) {
//         rafRef.current = requestAnimationFrame(tick);
//         return;
//       }
//       detectingRef.current = true;
//       const started = performance.now();
//       try {
//         const video = videoRef.current;
//         if (video && video.readyState >= 2) {
//           const result = await detectFromVideo(video);
//           applyResult(result, performance.now() - started, video, false);
//         }
//       } catch {
//         // transient detection errors are ignored between frames
//       } finally {
//         detectingRef.current = false;
//         rafRef.current = requestAnimationFrame(tick);
//       }
//     };
//     rafRef.current = requestAnimationFrame(tick);
//   }

//   function applyResult(result, elapsedMs, sourceEl, isUpload) {
//     if (!result) {
//       setBoxStyle(null);
//       setMetrics((m) => ({ ...m, confidence: "No face detected", expression: null, expressionConfidence: null, headAngle: null, landmarks: null, latency: `${Math.round(elapsedMs)} ms` }));
//       return;
//     }

//     const expressions = result.expressions || {};
//     const dominant = Object.entries(expressions).sort((a, b) => b[1] - a[1])[0];
//     const [exprName, exprScore] = dominant || ["neutral", 0];
//     const angles = computeHeadAngles(result.landmarks);
//     const det = result.detection;
//     const box = det?.box;
//     const conf = det?.score ? Math.round(det.score * 100) : null;

//     if (box) {
//       const naturalW = isUpload ? sourceEl.naturalWidth : sourceEl.videoWidth;
//       const naturalH = isUpload ? sourceEl.naturalHeight : sourceEl.videoHeight;
//       const shownW = sourceEl.clientWidth;
//       const shownH = sourceEl.clientHeight;

//       if (naturalW && naturalH && shownW && shownH) {
//         const scale = Math.max(shownW / naturalW, shownH / naturalH);
//         const offX = (shownW - naturalW * scale) / 2;
//         const offY = (shownH - naturalH * scale) / 2;
//         setBoxStyle({
//           left: `${box.x * scale + offX}px`,
//           top: `${box.y * scale + offY}px`,
//           width: `${box.width * scale}px`,
//           height: `${box.height * scale}px`,
//         });
//       }
//     } else {
//       setBoxStyle(null);
//     }

//     setMetrics({
//       confidence: conf !== null ? `${conf}%` : null,
//       expression: exprName.charAt(0).toUpperCase() + exprName.slice(1),
//       liveness: "Not verified (2D)",
//       age: result.age ? `~${Math.round(result.age)} yrs` : null,
//       expressionConfidence: `${Math.round((exprScore || 0) * 100)}%`,
//       headAngle: `${formatAngle(angles.yaw)} / ${formatAngle(angles.pitch)}`,
//       landmarks: "68 Points",
//       latency: `${Math.round(elapsedMs)} ms`,
//       raw: result,
//     });
//   }

//   async function handleUpload(file) {
//     setError("");
//     stopCamera();
//     const url = URL.createObjectURL(file);
//     setUploadedImage(url);
//     addLog(`Sample image loaded: ${file.name}`);

//     if (!modelsReady) {
//       setError("Face analysis models are still loading. Please try again in a moment.");
//       return;
//     }

//     const img = new Image();
//     img.src = url;
//     await new Promise((resolve) => {
//       img.onload = resolve;
//       img.onerror = resolve;
//     });

//     const started = performance.now();
//     try {
//       const result = await detectFromImage(img);
//       applyResult(result, performance.now() - started, img, true);
//       addLog(
//         result ? "Image analysis complete." : "No face detected in the uploaded image.",
//         result ? "success" : "warning"
//       );
//     } catch {
//       setError("Analysis of the uploaded image failed. Please try a different image.");
//       addLog("Image analysis failed.", "warning");
//     }
//   }

//   function handleClearUpload() {
//     setUploadedImage(null);
//     setMetrics(emptyMetrics);
//     setBoxStyle(null);
//     addLog("Uploaded sample cleared.");
//   }

//   async function handleSave() {
//     setSaveError("");
//     setSaveSuccess("");
//     if (!metrics.raw) {
//       setSaveError("Run a scan first — there is no result to save yet.");
//       return;
//     }

//     const r = metrics.raw;
//     const payload = {
//       expression: metrics.expression,
//       expression_confidence: metrics.expressionConfidence,
//       confidence: metrics.confidence,
//       estimated_age: metrics.age,
//       liveness: metrics.liveness,
//       head_yaw: r.angle?.yaw ?? null,
//       head_pitch: r.angle?.pitch ?? null,
//       head_roll: r.angle?.roll ?? null,
//       latency_ms: metrics.latency,
//       source: uploadedImage ? "upload" : "webcam",
//       captured_at: new Date().toISOString(),
//     };

//     setSaving(true);
//     try {
//       await predictionService.submitFacePrediction(payload);
//       setSaveSuccess("Scan saved to your history on the backend.");
//       addLog("Face scan saved to backend.", "success");
//     } catch (err) {
//       setSaveError(err?.message || "Could not save the scan to the backend.");
//       addLog("Failed to save scan to backend.", "warning");
//     } finally {
//       setSaving(false);
//     }
//   }

//   return (
//     <div className="min-h-screen bg-slate-50">
//       <Navbar />
//       <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6">
//         <div className="mb-6">
//           <h1 className="text-2xl font-bold tracking-tight text-slate-900">Live Face Scanner</h1>
//           <p className="mt-1 text-sm text-slate-500">
//             A calm, on-device read of your present emotional state.
//           </p>
//         </div>

//         {!modelsReady && !error && (
//           <div className="mb-5">
//             <LoadingSpinner
//               label={modelLabel ? `Loading ${modelLabel}...` : "Preparing face analysis models..."}
//             />
//           </div>
//         )}

//         {error && (
//           <div className="mb-5">
//             <ErrorBanner message={error} onDismiss={() => setError("")} />
//           </div>
//         )}

//         {(saveError || saveSuccess) && (
//           <div className="mb-5 space-y-3">
//             {saveError && <ErrorBanner message={saveError} onDismiss={() => setSaveError("")} />}
//             {saveSuccess && (
//               <div className="fade-up rounded-2xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm font-medium text-emerald-700">
//                 {saveSuccess}
//               </div>
//             )}
//           </div>
//         )}

//         <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
//           <FaceScannerCard
//             videoRef={videoRef}
//             canvasRef={canvasRef}
//             previewRef={previewRef}
//             mode={mode}
//             isActive={cameraActive}
//             hasDetection={Boolean(boxStyle)}
//             boxStyle={boxStyle}
//             error={null}
//             uploadedImage={uploadedImage}
//             onStart={handleStart}
//             onStop={handleStop}
//             onModeChange={(m) => {
//               setMode(m);
//               if (m === "webcam") handleClearUpload();
//             }}
//             onUpload={handleUpload}
//             onClearUpload={handleClearUpload}
//           />
//           <div className="space-y-5">
//             <AnalyticsPanel
//               metrics={metrics}
//               saving={saving}
//               onSave={handleSave}
//               saveDisabled={!metrics.raw}
//             />
//             <AuditLogs logs={logs} onClear={() => setLogs([])} />
//           </div>
//         </div>
//       </main>
//     </div>
//   );
// }
import { useEffect, useRef, useState } from "react";
import Navbar from "../components/Navbar";
import {
  Camera,
  CameraOff,
  Upload,
  ScanFace,
  RefreshCw,
  AlertCircle,
  CheckCircle2,
} from "lucide-react";
import {
  predictFromVideoElement,
  predictEmotionFromBlob,
} from "../services/faceApiService";

export default function ScannerPage() {
  const videoRef = useRef(null);
  const streamRef = useRef(null);
  const fileInputRef = useRef(null);

  const [cameraActive, setCameraActive] = useState(false);
  const [previewUrl, setPreviewUrl] = useState(null);
  const [selectedFile, setSelectedFile] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [result, setResult] = useState(null);

  // Page band hone par camera automatic band kar do
  useEffect(() => {
    return () => {
      stopCamera();
      if (previewUrl) URL.revokeObjectURL(previewUrl);
    };
  }, []);

  // 1. Webcam Open Karna (Frontend ka kaam)
  const startCamera = async () => {
    setError("");
    setResult(null);
    setPreviewUrl(null);
    setSelectedFile(null);

    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: "user", width: { ideal: 640 }, height: { ideal: 480 } },
        audio: false,
      });
      streamRef.current = stream;
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
      }
      setCameraActive(true);
    } catch {
      setError(
        "Camera access denied ya available nahi hai. Browser settings mein camera permission allow karo."
      );
    }
  };

  // 2. Webcam Band Karna
  const stopCamera = () => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => track.stop());
      streamRef.current = null;
    }
    if (videoRef.current) {
      videoRef.current.srcObject = null;
    }
    setCameraActive(false);
  };

  // 3. Live Camera se Frame Capture karke Backend ko Bhejna
  const handleScanLive = async () => {
    if (!videoRef.current || !cameraActive) return;
    setLoading(true);
    setError("");

    try {
      const data = await predictFromVideoElement(videoRef.current);
      if (!data?.detected) {
        setResult(null);
        setError(data?.message || "Face clear nahi dikha. Thoda roshni mein aakar try karo.");
      } else {
        setResult(data);
      }
    } catch (err) {
      setError(err.message || "Backend se connect nahi ho paya.");
    } finally {
      setLoading(false);
    }
  };

  // 4. Image File Select Karna
  const handleFileChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    stopCamera();
    setError("");
    setResult(null);
    setSelectedFile(file);
    setPreviewUrl(URL.createObjectURL(file));
  };

  // 5. Uploaded Image ko Backend ko Bhejna
  const handleScanImage = async () => {
    if (!selectedFile) return;
    setLoading(true);
    setError("");

    try {
      const data = await predictEmotionFromBlob(selectedFile);
      if (!data?.detected) {
        setResult(null);
        setError(data?.message || "Is image mein koi face detect nahi hua.");
      } else {
        setResult(data);
      }
    } catch (err) {
      setError(err.message || "Backend se connect nahi ho paya.");
    } finally {
      setLoading(false);
    }
  };

  const resetAll = () => {
    stopCamera();
    setPreviewUrl(null);
    setSelectedFile(null);
    setResult(null);
    setError("");
  };

  return (
    <div className="min-h-screen bg-slate-50 p-4 md:p-8">
       <Navbar />
      <div className="mx-auto max-w-5xl">
        {/* Header */}
        <div className="mb-6 flex flex-col gap-2 md:flex-row md:items-center md:justify-between">
          <button
            onClick={resetAll}
            className="inline-flex w-fit items-center gap-2 rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-sm font-medium text-slate-600 transition hover:bg-slate-100"
          >
            <RefreshCw className="h-4 w-4" />
            Reset
          </button>
        </div>

        {/* Main Grid */}
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
          {/* Left: Camera / Image Preview Box */}
          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm lg:col-span-2">
            <div className="relative flex aspect-video w-full items-center justify-center overflow-hidden rounded-xl border border-dashed border-slate-300 bg-slate-100">
              {/* Live Video */}
              <video
                ref={videoRef}
                autoPlay
                playsInline
                muted
                className={`h-full w-full object-cover ${
                  cameraActive ? "block" : "hidden"
                }`}
              />

              {/* Uploaded Image Preview */}
              {!cameraActive && previewUrl && (
                <img
                  src={previewUrl}
                  alt="Uploaded preview"
                  className="h-full w-full object-contain"
                />
              )}

              {/* Empty State */}
              {!cameraActive && !previewUrl && (
                <div className="flex flex-col items-center gap-2 p-6 text-center text-slate-400">
                  <ScanFace className="h-12 w-12 stroke-[1.5]" />
                  <p className="text-sm font-medium text-slate-500">
                    Camera off hai
                  </p>
                  <p className="text-xs">
                    Neeche se camera start karo ya image upload karo
                  </p>
                </div>
              )}

              {/* Scanning Overlay */}
              {loading && (
                <div className="absolute inset-0 flex flex-col items-center justify-center gap-2 bg-white/75 backdrop-blur-sm">
                  <div className="h-8 w-8 animate-spin rounded-full border-4 border-sky-200 border-t-sky-600" />
                  <p className="text-sm font-medium text-slate-700">
                    Analyzing face...
                  </p>
                </div>
              )}
            </div>

            {/* Error Banner */}
            {error && (
              <div className="mt-4 flex items-start gap-2 rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-700">
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                <span>{error}</span>
              </div>
            )}

            {/* Action Buttons */}
            <div className="mt-5 flex flex-wrap gap-3">
              {!cameraActive ? (
                <button
                  onClick={startCamera}
                  className="inline-flex items-center gap-2 rounded-xl bg-sky-600 px-4 py-2.5 text-sm font-medium text-white shadow-sm transition hover:bg-sky-700"
                >
                  <Camera className="h-4 w-4" />
                  Open Camera
                </button>
              ) : (
                <>
                  <button
                    onClick={handleScanLive}
                    disabled={loading}
                    className="inline-flex items-center gap-2 rounded-xl bg-emerald-600 px-4 py-2.5 text-sm font-medium text-white shadow-sm transition hover:bg-emerald-700 disabled:opacity-60"
                  >
                    <ScanFace className="h-4 w-4" />
                    Capture & Scan
                  </button>
                  <button
                    onClick={stopCamera}
                    className="inline-flex items-center gap-2 rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-sm font-medium text-slate-700 transition hover:bg-slate-100"
                  >
                    <CameraOff className="h-4 w-4" />
                    Close Camera
                  </button>
                </>
              )}

              {/* Upload Trigger */}
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                onChange={handleFileChange}
                className="hidden"
              />
              <button
                onClick={() => fileInputRef.current?.click()}
                className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-slate-50 px-4 py-2.5 text-sm font-medium text-slate-700 transition hover:bg-slate-100"
              >
                <Upload className="h-4 w-4" />
                Upload Photo
              </button>

              {selectedFile && !cameraActive && (
                <button
                  onClick={handleScanImage}
                  disabled={loading}
                  className="inline-flex items-center gap-2 rounded-xl bg-sky-600 px-4 py-2.5 text-sm font-medium text-white shadow-sm transition hover:bg-sky-700 disabled:opacity-60"
                >
                  <ScanFace className="h-4 w-4" />
                  Scan Uploaded Photo
                </button>
              )}
            </div>
          </div>

          {/* Right: Result Panel */}
          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
            <h2 className="mb-4 text-base font-semibold text-slate-800">
              Detection Result
            </h2>

            {!result ? (
              <div className="flex h-60 flex-col items-center justify-center rounded-xl bg-slate-50 p-4 text-center">
                <p className="text-sm font-medium text-slate-500">
                  Abhi koi scan nahi hua
                </p>
                <p className="mt-1 text-xs text-slate-400">
                  Scan karte hi emotion aur confidence score yahan dikhega.
                </p>
              </div>
            ) : (
              <div className="space-y-5">
                {/* Main Emotion Card */}
                <div className="rounded-xl border border-sky-100 bg-sky-50 p-4">
                  <div className="flex items-center gap-2 text-xs font-medium text-sky-700">
                    <CheckCircle2 className="h-4 w-4" />
                    Detected Emotion
                  </div>
                  <div className="mt-2 flex items-baseline justify-between">
                    <span className="text-2xl font-bold text-slate-800">
                      {result.emotion}
                    </span>
                    <span className="text-sm font-semibold text-sky-700">
                      {result.confidence}%
                    </span>
                  </div>
                </div>

                {/* All Scores Breakdown (agar backend bhejta hai) */}
                {result.all_scores && (
                  <div className="space-y-2.5">
                    <p className="text-xs font-semibold uppercase tracking-wide text-slate-400">
                      Confidence Breakdown
                    </p>
                    {Object.entries(result.all_scores)
                      .sort(([, a], [, b]) => b - a)
                      .map(([label, score]) => (
                        <div key={label} className="space-y-1">
                          <div className="flex justify-between text-xs text-slate-600">
                            <span>{label}</span>
                            <span className="font-medium">{score}%</span>
                          </div>
                          <div className="h-2 w-full overflow-hidden rounded-full bg-slate-100">
                            <div
                              className="h-full rounded-full bg-sky-500 transition-all duration-300"
                              style={{ width: `${Math.min(100, Math.max(0, score))}%` }}
                            />
                          </div>
                        </div>
                      ))}
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}