// import * as faceapi from "face-api.js";

// const MODEL_URL =
//   "https://cdn.jsdelivr.net/gh/justadudewhohacks/face-api.js@master/weights";

// let loadPromise = null;

// export function areModelsLoaded() {
//   return Boolean(loadPromise);
// }

// export async function loadFaceModels(onProgress) {
//   if (loadPromise) return loadPromise;

//   loadPromise = (async () => {
//     const steps = [
//       ["Tiny Face Detector", () => faceapi.nets.tinyFaceDetector.loadFromUri(MODEL_URL)],
//       ["Face Landmark 68 Net", () => faceapi.nets.faceLandmark68Net.loadFromUri(MODEL_URL)],
//       ["Face Expression Net", () => faceapi.nets.faceExpressionNet.loadFromUri(MODEL_URL)],
//       ["Age & Gender Net", () => faceapi.nets.ageGenderNet.loadFromUri(MODEL_URL)],
//     ];
//     for (const [label, task] of steps) {
//       onProgress?.(label);
//       await task();
//     }
//   })();

//   try {
//     await loadPromise;
//   } catch (error) {
//     loadPromise = null;
//     throw error;
//   }
// }

// export function detectorOptions() {
//   return new faceapi.TinyFaceDetectorOptions({
//     inputSize: 320,
//     scoreThreshold: 0.4,
//   });
// }

// export async function detectFromVideo(video) {
//   return faceapi
//     .detectSingleFace(video, detectorOptions())
//     .withFaceLandmarks()
//     .withFaceExpressions()
//     .withAgeAndGender();
// }

// export async function detectFromImage(image) {
//   return faceapi
//     .detectSingleFace(image, detectorOptions())
//     .withFaceLandmarks()
//     .withFaceExpressions()
//     .withAgeAndGender();
// }

// export { faceapi };
import api from "./api";

/**
 * Image File ya Blob ko FastAPI backend par bhejta hai emotion predict karne ke liye
 */
export async function predictEmotionFromBlob(imageBlob) {
  const formData = new FormData();
  formData.append("file", imageBlob, "frame.jpg");

  try {
    const { data } = await api.post("/predict/emotion", formData, {
      headers: {
        "Content-Type": "multipart/form-data",
      },
    });
    return data;
  } catch (error) {
    const err = new Error(
      error?.friendlyMessage || "Failed to analyze emotion on server."
    );
    err.status = error?.response?.status;
    throw err;
  }
}

/**
 * Live <video> element se ek frame capture karke Blob banata hai aur API call karta hai
 */
export async function predictFromVideoElement(videoElement) {
  if (!videoElement || videoElement.readyState < 2) {
    return null;
  }

  const canvas = document.createElement("canvas");
  canvas.width = videoElement.videoWidth;
  canvas.height = videoElement.videoHeight;

  const ctx = canvas.getContext("2d");
  ctx.drawImage(videoElement, 0, 0, canvas.width, canvas.height);

  const blob = await new Promise((resolve) =>
    canvas.toBlob(resolve, "image/jpeg", 0.85)
  );

  if (!blob) return null;
  return await predictEmotionFromBlob(blob);
}