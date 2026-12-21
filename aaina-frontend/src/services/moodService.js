// import api from "./api";

// const unwrap = (error) => {
//   const err = new Error(
//     error?.friendlyMessage || "Mood request failed. Please try again."
//   );
//   err.status = error?.response?.status;
//   throw err;
// };

// export async function getMoods() {
//   try {
//     const { data } = await api.get("/moods");
//     return Array.isArray(data) ? data : data?.items ?? [];
//   } catch (error) {
//     unwrap(error);
//   }
// }

// export async function createMood(payload) {
//   try {
//     const { data } = await api.post("/moods", payload);
//     return data;
//   } catch (error) {
//     unwrap(error);
//   }
// }

// export async function updateMood(id, payload) {
//   try {
//     const { data } = await api.patch(`/moods/${id}`, payload);
//     return data;
//   } catch (error) {
//     unwrap(error);
//   }
// }

// export async function toggleMoodComplete(id) {
//   try {
//     const { data } = await api.patch(`/moods/${id}/toggle`);
//     return data;
//   } catch (error) {
//     unwrap(error);
//   }
// }

// export async function deleteMood(id) {
//   try {
//     await api.delete(`/moods/${id}`);
//     return id;
//   } catch (error) {
//     unwrap(error);
//   }
// }

// export async function clearAllMoods() {
//   try {
//     await api.delete("/moods");
//   } catch (error) {
//     unwrap(error);
//   }
// }
import api from "./api";

const unwrap = (error) => {
  const err = new Error(
    error?.friendlyMessage || error?.response?.data?.detail || "Mood request failed. Please try again."
  );
  err.status = error?.response?.status;
  throw err;
};

export async function getMoodConfig() {
  try {
    const { data } = await api.get("/moods/config");
    return data;
  } catch (error) {
    unwrap(error);
  }
}

export async function analyzeMood(text) {
  try {
    const { data } = await api.post("/moods/analyze", { text });
    return data;
  } catch (error) {
    unwrap(error);
  }
}

export async function getMoods() {
  try {
    const { data } = await api.get("/moods");
    return {
      items: Array.isArray(data?.items) ? data.items : [],
      stats: data?.stats || { open_tasks: 0, resolved_tasks: 0 },
    };
  } catch (error) {
    unwrap(error);
  }
}

export async function createMood(payload) {
  try {
    const { data } = await api.post("/moods", payload);
    return data;
  } catch (error) {
    unwrap(error);
  }
}

export async function updateMood(id, payload) {
  try {
    const { data } = await api.patch(`/moods/${id}`, payload);
    return data;
  } catch (error) {
    unwrap(error);
  }
}

export async function toggleMoodComplete(id) {
  try {
    const { data } = await api.patch(`/moods/${id}/toggle`);
    return data;
  } catch (error) {
    unwrap(error);
  }
}

export async function deleteMood(id) {
  try {
    await api.delete(`/moods/${id}`);
    return id;
  } catch (error) {
    unwrap(error);
  }
}

export async function clearAllMoods() {
  try {
    await api.delete("/moods");
  } catch (error) {
    unwrap(error);
  }
}