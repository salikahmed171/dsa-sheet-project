import axios from "axios";
import { getAuthToken } from "./authApi";

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || "http://localhost:5000/api";

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    "Content-Type": "application/json",
  },
});

export async function fetchTopics() {
  const token = getAuthToken();
  const response = await api.get("/topics", {
    headers: { Authorization: `Bearer ${token}` },
  });
  return response.data;
}

export async function fetchProgress() {
  const token = getAuthToken();
  const response = await api.get("/progress", {
    headers: { Authorization: `Bearer ${token}` },
  });
  return response.data;
}

export async function toggleProgress(problemId) {
  const token = getAuthToken();
  const response = await api.post(`/progress/${problemId}`, {}, {
    headers: { Authorization: `Bearer ${token}` },
  });
  return response.data;
}
