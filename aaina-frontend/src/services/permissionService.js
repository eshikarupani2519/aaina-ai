import api from "./api";

const unwrap = (error) => {
  const err = new Error(
    error?.friendlyMessage || "Permission request failed. Please try again."
  );
  err.status = error?.response?.status;
  throw err;
};

export async function getPermissions() {
  try {
    const { data } = await api.get("/permissions");
    return Array.isArray(data) ? data : data?.items ?? [];
  } catch (error) {
    unwrap(error);
  }
}

export async function updatePermission(key, { granted } = {}) {
  try {
    const { data } = await api.put(`/permissions/${key}`, { granted });
    return data;
  } catch (error) {
    unwrap(error);
  }
}

export async function getTrackedSiteUsage() {
  try {
    const { data } = await api.get("/permissions/tracked-site-usage");
    return Array.isArray(data) ? data : data?.items ?? [];
  } catch (error) {
    unwrap(error);
  }
}
