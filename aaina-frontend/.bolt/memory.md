# Project memory

## Product intent & audience

- AAINA AI: empathetic mental wellness & AI therapist companion web app.
- Core features: dashboard, live face scan analysis, mood journal with self-care to-dos, digital wellbeing permissions page.
- Audience seeks calm, supportive self-care tooling; frontend is backend-ready (user's own FastAPI + MySQL backend, not in-app DB).

## Brand personality & voice

- Empathetic, calm, professional — therapist/healthcare tone, not clinical-cold or tech-neon.
- Gentle, supportive microcopy (e.g., "gentle empty state", soft confirmations).

## Visual design & UX direction

- Light minimal theme: bg `#F8FAFC`, white cards with `#E2E8F0` borders and `shadow-sm`, teal/sage accent (`#0D9488`/`#0F766E`), slate headings `#0F172A`, muted slate body (`#475569`/`#64748B`), semantic emerald/amber/rose badges.
- Inter font, `rounded-2xl`, generous whitespace, subtle smooth transitions.
- Scanner: teal animated scanline overlay, accurately mapped face bounding box (handles `object-fit: cover` crop math), analytics panel (detection confidence labeled "Soul Resonance", dominant expression, liveness "Not verified (2D)", estimated age, expression %, yaw/pitch proxy, 68 landmarks, latency), clearable color-coded audit logs.
- Responsive across desktop/tablet/mobile; top navbar with logo, nav links, user name, logout.
- Handle loading, empty, and error states everywhere (error banner + retry when backend unreachable).

## Decisions, constraints & rationale

- Stack: Vite + React, plain JS only (.jsx/.js, no TypeScript), Tailwind, react-router-dom, lucide-react, axios, face-api.js.
- Strict modularity: `src/components/`, `src/pages/`, `src/services/`, `src/utils/`, `src/context/AuthContext.jsx`.
- Axios layer in `src/services/api.js`: baseURL `import.meta.env.VITE_API_URL || "http://localhost:8000"`, `withCredentials: false`, JSON headers, Bearer token request interceptor, 401/error response interceptor.
- Services: `authService`, `moodService`, `predictionService`, `permissionService`, `faceApiService`. face-api models loaded from jsDelivr CDN weights (tinyFaceDetector, faceLandmark68Net, faceExpressionNet, ageGenderNet).
- No localStorage for moods, permissions, or app data — all persistence via API to FastAPI + MySQL. Auth uses secure token storage per `.bolt/prompt` instructions; no credentials in code.
- Users model fields: id, name, email, password (sent plaintext to backend, hashed server-side), created_at.
- Scanner supports live webcam (`getUserMedia` start/stop) and image upload; "Save / Send to Backend" posts via `predictionService.submitFacePrediction`.
- Mood journal: Aura Tags (Inspired, Calm, Overwhelmed, Anxious, Tired, Focused), priorities (Normal, High, Low), stats (total/open/resolved) computed from backend.
- Permissions page: browsing history, screen time, camera (mirrors `navigator.permissions`); explains Chrome Extension requirement for `chrome.history`; "Extension Not Connected" status; tracked site usage section gated on `getTrackedSiteUsage()`.
- Client-side helpers: `moodAnalyzer.js` (sentiment preview), `faceGeometry.js` (yaw/pitch/roll proxy).
- Assumed API routes: `/auth/register`, `/auth/login`, `/auth/me`, `/moods`, `/predictions`, `/permissions`, `/permissions/tracked-site-usage`.
- Build verified passing; Supabase DB exists in this environment but app intentionally wired to the user's external backend, so live API couldn't be tested here.

## Open questions & assumptions

- Exact FastAPI route paths and response shapes unconfirmed — awaiting user confirmation to align services.
- Auth token flow assumed Bearer JWT in login/register responses; storage mechanism follows secure storage instructions in `.bolt/prompt`.
- Chrome Extension is a future/external deliverable; tracked-site-usage data contract not yet defined.
- Delete-mood uses confirmation; clear-all behavior (single endpoint vs. looped deletes) assumed from service API.