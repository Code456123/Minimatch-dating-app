import axios from "axios";

const API_URL = process.env.REACT_APP_API_URL || "http://localhost:5000/api";

console.log("API_URL:", API_URL); // Debug log

const api = axios.create({
  baseURL: API_URL,
  headers: {
    "Content-Type": "application/json",
  },
  timeout: 10000, // 10 second timeout
});

api.interceptors.request.use(
  (config) => {
    console.log("Making API request to:", config.baseURL + config.url); // Debug log
    const token = localStorage.getItem("token");
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    console.error("Request error:", error);
    return Promise.reject(error);
  }
);

api.interceptors.response.use(
  (response) => {
    console.log("API response:", response); // Debug log
    return response;
  },
  (error) => {
    console.error("API error:", error);
    if (error.code === 'ECONNREFUSED') {
      console.error("Cannot connect to backend server. Make sure it's running on port 5000");
    }
    if (error.response?.status === 401) {
      localStorage.removeItem("token");
      window.location.href = "/login";
    }
    return Promise.reject(error);
  }
);

export default api;
