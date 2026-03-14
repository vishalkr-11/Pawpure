import axios from "axios";

// ─────────────────────────────────────────────────────────────────────────────
// Shared Axios instance for all client-side API calls to /api/*
// ─────────────────────────────────────────────────────────────────────────────

const axiosInstance = axios.create({
  baseURL: process.env.NEXT_PUBLIC_SITE_URL
    ? `${process.env.NEXT_PUBLIC_SITE_URL}/api`
    : "/api",
  timeout: 15000,                 // 15 second timeout
  headers: {
    "Content-Type": "application/json",
    Accept: "application/json",
  },
});

// ── Request interceptor ───────────────────────────────────────────────────────
axiosInstance.interceptors.request.use(
  (config) => {
    // Attach any auth token here if you add authentication later
    // const token = getCookie("token");
    // if (token) config.headers.Authorization = `Bearer ${token}`;
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// ── Response interceptor ──────────────────────────────────────────────────────
axiosInstance.interceptors.response.use(
  // Pass successful responses straight through
  (response) => response,

  // Normalise errors so callers always get a consistent shape
  (error) => {
    const message =
      error.response?.data?.error ||   // API returned { error: "..." }
      error.response?.data?.message || // API returned { message: "..." }
      error.message ||                 // Axios / network error
      "An unexpected error occurred";

    const normalised = {
      message,
      status: error.response?.status ?? 0,
      data:   error.response?.data ?? null,
    };

    // Log to console in development
    if (process.env.NODE_ENV === "development") {
      console.error("[Axios Error]", normalised);
    }

    return Promise.reject(normalised);
  }
);

export default axiosInstance;

// ─────────────────────────────────────────────────────────────────────────────
// Named convenience methods — mirrors the API route structure
// ─────────────────────────────────────────────────────────────────────────────

export const productApi = {
  getAll:  (params) => axiosInstance.get("/products", { params }),
  getOne:  (id)     => axiosInstance.get(`/products/${id}`),
  create:  (data)   => axiosInstance.post("/products", data),
  update:  (id, data) => axiosInstance.put(`/products/${id}`, data),
  delete:  (id)     => axiosInstance.delete(`/products/${id}`),
};

export const orderApi = {
  getAll:  (params) => axiosInstance.get("/orders", { params }),
  getOne:  (id)     => axiosInstance.get(`/orders/${id}`),
  create:  (data)   => axiosInstance.post("/orders", data),
  updateStatus: (id, status) =>
    axiosInstance.patch(`/orders/${id}`, { status }),
};

export const reviewApi = {
  getByProduct: (productId) =>
    axiosInstance.get(`/reviews/${productId}`),
  create: (data) => axiosInstance.post("/reviews", data),
};

export const stripeApi = {
  createPaymentIntent: (data) =>
    axiosInstance.post("/stripe/create-payment-intent", data),
};

export const adminApi = {
  getStats: () => axiosInstance.get("/admin/stats"),
};
