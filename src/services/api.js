const BASE_URL = (import.meta.env.VITE_API_URL || "http://localhost:5000/api").replace(/\/+$/, "");
const TOKEN_KEY = "chaooi_access_token";

export const tokenStorage = {
  get: () => {
    try {
      return localStorage.getItem(TOKEN_KEY);
    } catch {
      return null;
    }
  },
  set: (token) => {
    try {
      localStorage.setItem(TOKEN_KEY, token);
    } catch {
      // Bỏ qua nếu trình duyệt chặn storage
    }
  },
  clear: () => {
    try {
      localStorage.removeItem(TOKEN_KEY);
    } catch {
      // Bỏ qua nếu trình duyệt chặn storage
    }
  }
};

async function request(path, options = {}) {
  const token = tokenStorage.get();
  const headers = {
    "Content-Type": "application/json",
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
    ...options.headers
  };

  const normalizedPath = path.startsWith("/") ? path : `/${path}`;
  const res = await fetch(`${BASE_URL}${normalizedPath}`, { ...options, headers });
  const data = await res.json().catch(() => ({}));

  if (!res.ok) {
    if (res.status === 401 && path !== "/auth/login" && path !== "/auth/register") {
      tokenStorage.clear();
    }
    throw new Error(data.message || `Lỗi kết nối (${res.status})`);
  }
  return data;
}

export const authApi = {
  register: (payload) => request("/auth/register", { method: "POST", body: JSON.stringify(payload) }),
  login: (payload) => request("/auth/login", { method: "POST", body: JSON.stringify(payload) }),
  me: () => request("/auth/me"),
  updateMe: (payload) => request("/auth/me", { method: "PATCH", body: JSON.stringify(payload) }),
  changePassword: (payload) =>
    request("/auth/password", { method: "PATCH", body: JSON.stringify(payload) })
};

export const menuApi = {
  getProducts: (params = {}) => {
    const query = new URLSearchParams();
    if (params.category) query.set("category", params.category);
    if (params.search) query.set("search", params.search);
    const qs = query.toString();
    return request(`/products${qs ? `?${qs}` : ""}`);
  },
  getProductById: (id) => request(`/products/${id}`),
  getToppings: () => request("/toppings")
};

export const rewardsApi = {
  list: () => request("/rewards"),
  redeem: (rewardId) => request("/rewards/redeem", { method: "POST", body: JSON.stringify({ rewardId }) })
};

export const ordersApi = {
  create: (payload) => request("/orders", { method: "POST", body: JSON.stringify(payload) }),
  myOrders: () => request("/orders/my"),
  track: (orderId = "", phone = "") => {
    const query = new URLSearchParams({ phone: phone.trim() });
    if (orderId.trim()) query.set("orderId", orderId.trim());
    return request(`/orders/track?${query.toString()}`);
  }
};

export const adminApi = {
  getStats: () => request("/admin/stats"),
  getOrders: (status = "") => request(`/admin/orders${status ? `?status=${encodeURIComponent(status)}` : ""}`),
  updateOrder: (orderId, payload) =>
    request(`/admin/orders/${encodeURIComponent(orderId)}`, {
      method: "PATCH",
      body: JSON.stringify(payload)
    }),
  getProducts: () => request("/admin/products"),
  createProduct: (payload) =>
    request("/admin/products", {
      method: "POST",
      body: JSON.stringify(payload)
    }),
  updateProduct: (id, payload) =>
    request(`/admin/products/${encodeURIComponent(id)}`, {
      method: "PATCH",
      body: JSON.stringify(payload)
    }),
  deleteProduct: (id) =>
    request(`/admin/products/${encodeURIComponent(id)}`, {
      method: "DELETE"
    })
};