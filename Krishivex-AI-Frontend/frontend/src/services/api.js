import axios from "axios";

// ============================================================
// API BASE URL
// ============================================================

const API_BASE_URL =
  import.meta.env.VITE_API_URL ||
  "http://localhost:5000/api";

// ============================================================
// AXIOS INSTANCE
// ============================================================

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    "Content-Type": "application/json",
  },
  timeout: 150000,
});

// ============================================================
// REQUEST INTERCEPTOR
// ============================================================

api.interceptors.request.use(
  (config) => {
    try {
      const token =
        localStorage.getItem("token") ||
        localStorage.getItem("authToken") ||
        localStorage.getItem("accessToken");

      if (token) {
        config.headers.Authorization =
          `Bearer ${token}`;
      }
    } catch (error) {
      console.error(
        "Could not read authentication token:",
        error
      );
    }

    return config;
  },

  (error) => {
    return Promise.reject(error);
  }
);

// ============================================================
// RESPONSE INTERCEPTOR
// ============================================================

api.interceptors.response.use(
  (response) => {
    return response;
  },

  (error) => {
    if (!error.response) {
      console.error(
        "Network error: Backend server may be unavailable."
      );

      return Promise.reject(error);
    }

    if (error.response.status === 401) {
      console.warn(
        "Authentication failed or token expired."
      );
    }

    return Promise.reject(error);
  }
);

// ============================================================
// AUTH API
// ============================================================

export const authAPI = {

  login: (data) =>
    api.post("/auth/login", data),

  register: (data) =>
    api.post("/auth/register", data),

  logout: () => {
    localStorage.removeItem("token");
    localStorage.removeItem("authToken");
    localStorage.removeItem("accessToken");
  },
};

// ============================================================
// CROP RECOMMENDATION API
// ============================================================

export const cropAPI = {

  recommend: (data) =>
    api.post("/crop", data),

  history: () =>
    api.get("/crop/history"),

  search: (query) =>
    api.get("/crop/search", {
      params: {
        query,
      },
    }),

  delete: (id) =>
    api.delete(`/crop/${id}`),
};

// ============================================================
// YIELD PREDICTION API
// ============================================================

export const yieldAPI = {

  predict: (data) =>
    api.post("/predict/yield", data),

  crops: () =>
    api.get("/predict/crops"),

  modelInfo: () =>
    api.get("/predict/model-info"),
};

// ============================================================
// DIRECT ML API
// ============================================================
//
// ML API runs separately on port 8001.
//
// This is useful when you want to test the trained ML
// models directly without going through the Node backend.
// ============================================================

export const mlAPI = axios.create({

  baseURL:
    import.meta.env.VITE_ML_API_URL ||
    "http://127.0.0.1:8001/api",

  headers: {
    "Content-Type": "application/json",
  },

  timeout: 30000,
});

// ============================================================
// ML HEALTH
// ============================================================

export const mlHealthAPI = {

  health: () =>
    mlAPI.get("/health"),

  modelInfo: () =>
    mlAPI.get("/model-info"),

  crops: () =>
    mlAPI.get("/crops"),
};

// ============================================================
// REAL ML CROP RECOMMENDATION
// ============================================================
//
// Required fields:
// N
// P
// K
// temperature
// humidity
// ph
// rainfall
//
// These values are sent to the trained crop_model.pkl.
// ============================================================

export const cropMLAPI = {

  predict: (data) =>
    mlAPI.post(
      "/predict/crop",
      data
    ),
};

// ============================================================
// REAL ML YIELD PREDICTION
// ============================================================

export const yieldMLAPI = {

  predict: (data) =>
    mlAPI.post(
      "/predict/yield",
      data
    ),
};

// ============================================================
// GENERIC API HELPERS
// ============================================================

export const get = (url, config = {}) =>
  api.get(url, config);

export const post = (
  url,
  data = {},
  config = {}
) =>
  api.post(
    url,
    data,
    config
  );

export const put = (
  url,
  data = {},
  config = {}
) =>
  api.put(
    url,
    data,
    config
  );

export const patch = (
  url,
  data = {},
  config = {}
) =>
  api.patch(
    url,
    data,
    config
  );

export const remove = (
  url,
  config = {}
) =>
  api.delete(
    url,
    config
  );

// ============================================================
// DEFAULT EXPORT
// ============================================================

export default api;