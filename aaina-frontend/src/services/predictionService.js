import api from "./api";

const unwrap = (error) => {
  const err = new Error(
    error?.friendlyMessage || "Prediction request failed. Please try again."
  );
  err.status = error?.response?.status;
  throw err;
};

export async function submitFacePrediction(payload) {
  try {
    const { data } = await api.post("/predictions", payload);
    return data;
  } catch (error) {
    unwrap(error);
  }
}

export async function getPredictionHistory() {
  try {
    const { data } = await api.get("/predictions");
    return Array.isArray(data) ? data : data?.items ?? [];
  } catch (error) {
    unwrap(error);
  }
}
