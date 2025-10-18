import axios from "axios";
import type { AxiosInstance, InternalAxiosRequestConfig } from "axios";

// API base URL - can be configured via environment variable
const API_BASE_URL =
    import.meta.env.VITE_API_URL || "http://localhost:8000/api";

// Create axios instance
const api: AxiosInstance = axios.create({
    baseURL: API_BASE_URL,
    headers: {
        "Content-Type": "application/json",
    },
});

// Request interceptor to add auth token
api.interceptors.request.use(
    (config: InternalAxiosRequestConfig) => {
        const token = localStorage.getItem("access_token");
        if (token && config.headers) {
            config.headers.Authorization = `Bearer ${token}`;
        }
        return config;
    },
    (error) => {
        return Promise.reject(error);
    },
);

// Response interceptor to handle token refresh
api.interceptors.response.use(
    (response) => response,
    async (error) => {
        const originalRequest = error.config;

        // If error is 401 and we haven't tried to refresh yet
        if (error.response?.status === 401 && !originalRequest._retry) {
            originalRequest._retry = true;

            try {
                const refreshToken = localStorage.getItem("refresh_token");
                if (refreshToken) {
                    const response = await axios.post(
                        `${API_BASE_URL.replace("/api", "")}/api/token/refresh/`,
                        {
                            refresh: refreshToken,
                        },
                    );

                    const { access } = response.data;
                    localStorage.setItem("access_token", access);

                    // Retry original request with new token
                    originalRequest.headers.Authorization = `Bearer ${access}`;
                    return api(originalRequest);
                }
            } catch (refreshError) {
                // Refresh failed, redirect to login
                localStorage.removeItem("access_token");
                localStorage.removeItem("refresh_token");
                localStorage.removeItem("user");
                window.location.href = "/login";
                return Promise.reject(refreshError);
            }
        }

        return Promise.reject(error);
    },
);

// Auth API
export const authAPI = {
    login: async (username: string, password: string) => {
        const response = await axios.post(
            `${API_BASE_URL.replace("/api", "")}/api/token/`,
            {
                username,
                password,
            },
        );
        return response.data;
    },

    refresh: async (refreshToken: string) => {
        const response = await axios.post(
            `${API_BASE_URL.replace("/api", "")}/api/token/refresh/`,
            {
                refresh: refreshToken,
            },
        );
        return response.data;
    },

    verify: async (token: string) => {
        const response = await axios.post(
            `${API_BASE_URL.replace("/api", "")}/api/token/verify/`,
            {
                token,
            },
        );
        return response.data;
    },
};

// Companies API
export const companiesAPI = {
    getAll: async (params?: any) => {
        const response = await api.get("/companies/", { params });
        return response.data;
    },

    getById: async (id: number) => {
        const response = await api.get(`/companies/${id}/`);
        return response.data;
    },

    create: async (data: any) => {
        const response = await api.post("/companies/", data);
        return response.data;
    },

    update: async (id: number, data: any) => {
        const response = await api.put(`/companies/${id}/`, data);
        return response.data;
    },

    partialUpdate: async (id: number, data: any) => {
        const response = await api.patch(`/companies/${id}/`, data);
        return response.data;
    },

    delete: async (id: number) => {
        const response = await api.delete(`/companies/${id}/`);
        return response.data;
    },

    getWorkers: async (id: number) => {
        const response = await api.get(`/companies/${id}/workers/`);
        return response.data;
    },

    getDocuments: async (id: number) => {
        const response = await api.get(`/companies/${id}/documents/`);
        return response.data;
    },
};

// Workers API
export const workersAPI = {
    getAll: async (params?: any) => {
        const response = await api.get("/workers/", { params });
        return response.data;
    },

    getById: async (id: number) => {
        const response = await api.get(`/workers/${id}/`);
        return response.data;
    },

    create: async (data: any) => {
        const response = await api.post("/workers/", data);
        return response.data;
    },

    update: async (id: number, data: any) => {
        const response = await api.put(`/workers/${id}/`, data);
        return response.data;
    },

    partialUpdate: async (id: number, data: any) => {
        const response = await api.patch(`/workers/${id}/`, data);
        return response.data;
    },

    delete: async (id: number) => {
        const response = await api.delete(`/workers/${id}/`);
        return response.data;
    },

    getDocuments: async (id: number) => {
        const response = await api.get(`/workers/${id}/documents/`);
        return response.data;
    },

    getExpiringDocuments: async (days?: number) => {
        const response = await api.get("/workers/expiring_documents/", {
            params: { days },
        });
        return response.data;
    },

    exportCSV: async () => {
        const response = await api.get("/workers/export_csv/", {
            responseType: "blob",
        });
        return response.data;
    },
};

// Documents API
export const documentsAPI = {
    getAll: async (params?: any) => {
        const response = await api.get("/documents/", { params });
        return response.data;
    },

    getById: async (id: number) => {
        const response = await api.get(`/documents/${id}/`);
        return response.data;
    },

    create: async (data: any) => {
        const response = await api.post("/documents/", data);
        return response.data;
    },

    update: async (id: number, data: any) => {
        const response = await api.put(`/documents/${id}/`, data);
        return response.data;
    },

    partialUpdate: async (id: number, data: any) => {
        const response = await api.patch(`/documents/${id}/`, data);
        return response.data;
    },

    delete: async (id: number) => {
        const response = await api.delete(`/documents/${id}/`);
        return response.data;
    },

    getExpiringSoon: async (days?: number) => {
        const response = await api.get("/documents/expiring_soon/", {
            params: { days },
        });
        return response.data;
    },

    getExpired: async () => {
        const response = await api.get("/documents/expired/");
        return response.data;
    },

    getByType: async (type: string) => {
        const response = await api.get("/documents/by_type/", {
            params: { type },
        });
        return response.data;
    },

    exportCSV: async () => {
        const response = await api.get("/documents/export_csv/", {
            responseType: "blob",
        });
        return response.data;
    },

    exportExcel: async () => {
        const response = await api.get("/documents/export_excel/", {
            responseType: "blob",
        });
        return response.data;
    },
};

// Extension Processes API
export const extensionsAPI = {
    getAll: async (params?: any) => {
        const response = await api.get("/extensions/", { params });
        return response.data;
    },

    getById: async (id: number) => {
        const response = await api.get(`/extensions/${id}/`);
        return response.data;
    },

    create: async (data: any) => {
        const response = await api.post("/extensions/", data);
        return response.data;
    },

    update: async (id: number, data: any) => {
        const response = await api.put(`/extensions/${id}/`, data);
        return response.data;
    },

    partialUpdate: async (id: number, data: any) => {
        const response = await api.patch(`/extensions/${id}/`, data);
        return response.data;
    },

    delete: async (id: number) => {
        const response = await api.delete(`/extensions/${id}/`);
        return response.data;
    },

    submit: async (id: number) => {
        const response = await api.post(`/extensions/${id}/submit/`);
        return response.data;
    },

    approve: async (id: number) => {
        const response = await api.post(`/extensions/${id}/approve/`);
        return response.data;
    },

    reject: async (id: number, reason: string) => {
        const response = await api.post(`/extensions/${id}/reject/`, {
            rejection_reason: reason,
        });
        return response.data;
    },

    complete: async (id: number, data: any) => {
        const response = await api.post(`/extensions/${id}/complete/`, data);
        return response.data;
    },

    getStatistics: async () => {
        const response = await api.get("/extensions/statistics/");
        return response.data;
    },
};

// Dashboard API
export const dashboardAPI = {
    getStats: async () => {
        const response = await api.get("/dashboard/stats/");
        return response.data;
    },

    getExpiringDocuments: async (days?: number) => {
        const response = await api.get("/dashboard/expiring_documents/", {
            params: { days },
        });
        return response.data;
    },

    getRecentActivities: async (limit?: number) => {
        const response = await api.get("/dashboard/recent_activities/", {
            params: { limit },
        });
        return response.data;
    },
};

export default api;
