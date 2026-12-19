export default function FaceScannerCard({
  videoRef,
  canvasRef,
  previewRef,
  mode,
  isActive,
  hasDetection,
  boxStyle,
  error,
  uploadedImage,
  onStart,
  onStop,
  onModeChange,
  onUpload,
  onClearUpload,
}) {
  return (
    <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-base font-semibold text-slate-900">Face Scanner</h2>
          <p className="text-xs text-slate-400">On-device emotional analysis</p>
        </div>
        <div className="flex rounded-xl border border-slate-200 bg-slate-50 p-1">
          {[
            { key: "webcam", label: "Live Webcam" },
            { key: "upload", label: "Upload Image" },
          ].map(({ key, label }) => (
            <button
              key={key}
              onClick={() => onModeChange(key)}
              className={`rounded-lg px-3 py-1.5 text-xs font-semibold ${
                mode === key ? "bg-white text-teal-700 shadow-sm" : "text-slate-500 hover:text-slate-700"
              }`}
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      <div className="relative aspect-[4/3] w-full overflow-hidden rounded-2xl bg-slate-900/95">
        {/* live feed keeps its own ref; the uploaded image swaps in visually */}
        <video
          ref={videoRef}
          autoPlay
          muted
          playsInline
          className={`h-full w-full object-cover ${mode === "webcam" && uploadedImage == null ? "block" : "hidden"}`}
        />

        {mode === "upload" && uploadedImage ? (
          <img
            ref={previewRef}
            src={uploadedImage}
            alt="Uploaded sample"
            className="absolute inset-0 h-full w-full object-cover"
          />
        ) : null}

        {/* teal scanline */}
        <div className="pointer-events-none absolute inset-0 overflow-hidden">
          <div className="scanline absolute left-0 h-0.5 w-full bg-teal-300/90 shadow-[0_0_18px_4px_rgba(45,212,191,0.55)]" />
          <div className="absolute inset-0 bg-teal-400/5" />
        </div>

        {/* face bounding box */}
        {hasDetection && boxStyle && (
          <div
            className="pointer-events-none absolute rounded-xl border-2 border-teal-300/90 shadow-[0_0_0_1px_rgba(15,118,110,0.4)]"
            style={boxStyle}
          >
            <span className="absolute -top-6 left-0 rounded-md bg-teal-600/90 px-2 py-0.5 text-[10px] font-semibold text-white">
              Face locked
            </span>
          </div>
        )}

        {!isActive && mode === "webcam" && uploadedImage == null && (
          <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 bg-slate-900/60 px-6 text-center">
            <div className="soft-pulse flex h-14 w-14 items-center justify-center rounded-2xl bg-teal-500/20 text-teal-200">
              <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round">
                <path d="M4 8V6a2 2 0 0 1 2-2h2M16 4h2a2 2 0 0 1 2 2v2M20 16v2a2 2 0 0 1-2 2h-2M8 20H6a2 2 0 0 1-2-2v-2" />
                <circle cx="12" cy="10" r="2.5" />
                <path d="M7.5 17c.9-1.8 2.6-2.8 4.5-2.8s3.6 1 4.5 2.8" />
              </svg>
            </div>
            <p className="text-sm font-medium text-slate-200">Camera is off</p>
            <p className="max-w-xs text-xs text-slate-400">
              Start the live feed or upload a sample image to begin analysis.
            </p>
          </div>
        )}

        <canvas ref={canvasRef} className="hidden" />
      </div>

      {error && (
        <p className="mt-3 rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs font-medium text-rose-700">
          {error}
        </p>
      )}

      <div className="mt-4 flex flex-wrap items-center gap-2.5">
        {mode === "webcam" ? (
          isActive ? (
            <button
              onClick={onStop}
              className="flex-1 rounded-xl border border-rose-200 bg-rose-50 px-4 py-2.5 text-sm font-semibold text-rose-700 hover:bg-rose-100"
            >
              Stop Camera
            </button>
          ) : (
            <button
              onClick={onStart}
              className="flex-1 rounded-xl bg-teal-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-teal-700"
            >
              Start Camera
            </button>
          )
        ) : (
          <>
            <label className="flex-1 cursor-pointer rounded-xl border border-teal-200 bg-teal-50 px-4 py-2.5 text-center text-sm font-semibold text-teal-700 hover:bg-teal-100">
              Choose Image
              <input
                type="file"
                accept="image/*"
                className="hidden"
                onChange={(e) => {
                  const file = e.target.files?.[0];
                  if (file) onUpload(file);
                  e.target.value = "";
                }}
              />
            </label>
            {uploadedImage && (
              <button
                onClick={onClearUpload}
                className="rounded-xl border border-slate-200 px-4 py-2.5 text-sm font-medium text-slate-600 hover:bg-slate-50"
              >
                Clear
              </button>
            )}
          </>
        )}
      </div>
    </section>
  );
}
