import axios from "axios";

export const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || "http://localhost:5000/api"
});

// Attach access token
api.interceptors.request.use((config) => {
  const token = sessionStorage.getItem("accessToken");
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

// Auto-refresh on 401 using the refresh token
let refreshing: Promise<string | null> | null = null;

api.interceptors.response.use(
  (r) => r,
  async (error) => {
    const original = error.config;
    if (error.response?.status === 401 && !original._retry) {
      original._retry = true;
      refreshing ??= (async () => {
        try {
          const refreshToken = sessionStorage.getItem("refreshToken");
          if (!refreshToken) return null;
          const { data } = await axios.post(
            `${api.defaults.baseURL}/auth/refresh`, { refreshToken }
          );
          sessionStorage.setItem("accessToken", data.data.accessToken);
          sessionStorage.setItem("refreshToken", data.data.refreshToken);
          return data.data.accessToken as string;
        } catch { return null; }
        finally { refreshing = null; }
      })();
      const newToken = await refreshing;
      if (newToken) {
        original.headers.Authorization = `Bearer ${newToken}`;
        return api(original);
      }
      sessionStorage.clear();
    }
    return Promise.reject(error);
  }
);
