import axiosInstance from "./axios";

export const productsApi = {
  getAll: async () => {
    const { data } = await axiosInstance.get("/admin/products/");
    return data;
  },

  create: async (formData) => {
    const { data } = await axiosInstance.post("/admin/products", formData);
    return data;
  },

  update: async ({ id, formData }) => {
    const { data } = await axiosInstance.put(`/admin/products/${id}`, formData);
    return data;
  },

  delete: async (id) => {
    const { data } = await axiosInstance.delete(`/admin/products/${id}`);
    return data;
  },
};

export const ordersApi = {
  getAll: async () => {
    const { data } = await axiosInstance.get("/admin/orders");
    return data;
  },

  updateStatus: async ({ orderId, status }) => {
    // Changed oderId -> orderId
    const { data } = await axiosInstance.put(
      `/admin/orders/${orderId}/status`,
      {
        status,
      },
    );
    return data;
  },
};

export const statsApi = {
  getDashboardStats: async () => {
    const { data } = await axiosInstance.get("/admin/dashboard/stats");
    return data;
  },
};

export const customersApi = {
  getAll: async () => {
    const { data } = await axiosInstance.get("/admin/customers");
    return data;
  },
};

export const loginUser = async (formData) => {
  const { data } = await axiosInstance.post("/auth/login", formData);
  return data;
};
export const registerUser = async (formData) => {
  const { data } = await axiosInstance.post("/auth/register", formData);
  return data;
};
export const logoutUser = async () => {
  return await axiosInstance.post("/auth/logout");
};

// src/lib/api.js
export const checkAuthStatus = async () => {
  try {
    // CHANGE THIS TO .post TO MATCH YOUR ROUTES
    const { data } = await axiosInstance.post("/auth/refresh");
    return data;
  } catch (error) {
    // The interceptor will catch 401s, but we return false here
    // so the AuthContext sets isSignedIn to false.
    return { success: false };
  }
};

export const forgotPassword = async (email) => {
  const { data } = await axiosInstance.post("/auth/forgot-password", { email });
  return data;
};

// ADDED: Reset Password Call
// Expected argument: { token: "abc...", password: "newPassword123" }
export const resetPassword = async ({ token, password }) => {
  const { data } = await axiosInstance.post(`/auth/reset-password/${token}`, {
    password,
  });
  return data;
};
