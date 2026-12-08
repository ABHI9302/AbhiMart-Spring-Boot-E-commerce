// All backend calls live here. Pages never call fetch() directly.
const BASE_URL = import.meta.env.VITE_API_URL || "/api";

async function request(path, { method = "GET", body } = {}) {
  const token = localStorage.getItem("token");

  const res = await fetch(`${BASE_URL}${path}`, {
    method,
    headers: {
      "Content-Type": "application/json",
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
    body: body ? JSON.stringify(body) : undefined,
  });

  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(data.message || `Request failed (${res.status})`);
  }
  return data;
}

// ---- Auth ----
export const loginUser = (email, password) =>
  request("/auth/login", { method: "POST", body: { email, password } });
export const registerUser = (name, email, password) =>
  request("/auth/register", { method: "POST", body: { name, email, password } });

// ---- Products ----
export const getProducts = () => request("/products");
export const getProduct = (id) => request(`/products/${id}`);

// ---- Orders ----
export const createOrder = (order) =>
  request("/orders", { method: "POST", body: order });
export const getMyOrders = () => request("/orders/my");

// ---- Payments (Razorpay) ----
export const createPaymentOrder = (orderId) =>
  request("/payments/create", { method: "POST", body: { orderId } });
export const verifyPayment = (payload) =>
  request("/payments/verify", { method: "POST", body: payload });
