import axios from 'axios';

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || '/api';

const axiosClient = axios.create({
  baseURL: API_BASE_URL,
  withCredentials: true,
  headers: {
    'Content-Type': 'application/json',
  },
});

let authCallbacks = {
  getToken: () => null,
  onRefreshed: () => {},
  onLogout: () => {},
};

export function configureAxiosAuth(callbacks) {
  authCallbacks = { ...authCallbacks, ...callbacks };
}

/**
 * Every caller that needs a fresh access token shares ONE in-flight refresh request:
 * parallel refreshes would race the server's token rotation. A 409 means another tab won the
 * race a moment ago; the browser now holds the newer cookie, so retry once.
 */
let refreshPromise = null;
export function refreshSession() {
  if (!refreshPromise) {
    const attempt = () => axiosClient.post('/auth/refresh').then((r) => r.data);
    refreshPromise = attempt()
      .catch((err) => {
        if (err?.response?.status === 409) {
          return new Promise((r) => setTimeout(r, 300)).then(attempt);
        }
        throw err;
      })
      .finally(() => {
        refreshPromise = null;
      });
  }
  return refreshPromise;
}

let isRefreshing = false;
let failedQueue = [];

function processQueue(error, token = null) {
  failedQueue.forEach(({ resolve, reject }) => {
    if (error) {
      reject(error);
    } else {
      resolve(token);
    }
  });
  failedQueue = [];
}

axiosClient.interceptors.request.use((config) => {
  const token = authCallbacks.getToken();
  if (token && !config.headers.Authorization) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

axiosClient.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config;
    const status = error.response?.status;
    const requestUrl = originalRequest?.url || '';

    const isAuthEndpoint =
      requestUrl.includes('/auth/login') ||
      requestUrl.includes('/auth/register') ||
      requestUrl.includes('/auth/refresh');

    if (status === 401 && !originalRequest._retry && !isAuthEndpoint) {
      if (isRefreshing) {
        return new Promise((resolve, reject) => {
          failedQueue.push({ resolve, reject });
        }).then((newToken) => {
          originalRequest.headers.Authorization = `Bearer ${newToken}`;
          return axiosClient(originalRequest);
        });
      }

      originalRequest._retry = true;
      isRefreshing = true;

      try {
        const res = await refreshSession();
        const { accessToken, user } = res.data;
        authCallbacks.onRefreshed({ accessToken, user });
        processQueue(null, accessToken);
        originalRequest.headers.Authorization = `Bearer ${accessToken}`;
        return axiosClient(originalRequest);
      } catch (refreshError) {
        processQueue(refreshError, null);
        authCallbacks.onLogout();
        return Promise.reject(refreshError);
      } finally {
        isRefreshing = false;
      }
    }

    return Promise.reject(error);
  }
);

export default axiosClient;
