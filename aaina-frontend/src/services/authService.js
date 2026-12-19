import api, { tokenStore } from "./api";

const unwrap = (error) => {
  const err = new Error(
    error?.friendlyMessage || "Authentication request failed."
  );
  err.status = error?.response?.status;
  throw err;
};

export async function register({ name, email, password }) {
  try {
    const { data } = await api.post("/auth/register", {
      name,
      email,
      password,
    });
    if (data?.access_token) tokenStore.set(data.access_token);
    return data;
  } catch (error) {
    unwrap(error);
  }
}

export async function login({ email, password }) {
  try {
    const { data } = await api.post("/auth/login", { email, password });
    if (data?.access_token) tokenStore.set(data.access_token);
    return data;
  } catch (error) {
    unwrap(error);
  }
}

export async function getCurrentUser() {
  try {
    const { data } = await api.get("/auth/me");
    return data;
  } catch (error) {
    unwrap(error);
  }
}

export async function logout() {
  try {
    await api.post("/auth/logout");
  } catch {
    // local sign-out should always succeed even if the backend call fails
  }
  tokenStore.clear();
}
