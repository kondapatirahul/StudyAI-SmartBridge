import axios from "axios";

const API_URL = process.env.REACT_APP_API_URL || "http://localhost:5000";

const api = axios.create({
  baseURL: API_URL,
  timeout: 60000,
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem("studyai_token");
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

api.interceptors.response.use(
  (res) => res,
  (err) => {
    if (err.response?.status === 401) {
      localStorage.removeItem("studyai_token");
      localStorage.removeItem("studyai_user");
      window.location.href = "/login";
    }
    return Promise.reject(err);
  }
);

export const authAPI = {
  register: (data) => api.post("/api/auth/register", data),
  login: (data) => api.post("/api/auth/login", data),
  getProfile: () => api.get("/api/auth/profile"),
  updateProfile: (data) => api.put("/api/auth/profile", data),
};

export const materialsAPI = {
  upload: (formData) => api.post("/api/materials/upload", formData, {
    headers: { "Content-Type": "multipart/form-data" },
  }),
  getAll: () => api.get("/api/materials/"),
  getOne: (id) => api.get(`/api/materials/${id}`),
  getSummary: (id) => api.get(`/api/materials/${id}/summary`),
  generateFlashcards: (id, count) => api.post(`/api/materials/${id}/flashcards`, { count }),
};

export const quizAPI = {
  generate: (data) => api.post("/api/quiz/generate", data),
  getQuiz: (id) => api.get(`/api/quiz/${id}`),
  submit: (id, answers) => api.post(`/api/quiz/${id}/submit`, { answers }),
  getResults: () => api.get("/api/quiz/results"),
  getResult: (id) => api.get(`/api/quiz/results/${id}`),
  getFlashcards: () => api.get("/api/quiz/flashcards"),
};

export const plannerAPI = {
  generate: (data) => api.post("/api/planner/generate", data),
  getLatest: () => api.get("/api/planner/latest"),
};

export const analyticsAPI = {
  getDashboard: () => api.get("/api/analytics/dashboard"),
};

export default api;
