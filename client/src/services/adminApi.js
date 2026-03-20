import axios from "axios";
import { getAuthToken } from "./authApi";

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || "http://localhost:5000/api";

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    "Content-Type": "application/json",
  },
});

function getAuthHeaders() {
  return {
    Authorization: `Bearer ${getAuthToken()}`,
  };
}

export async function createTopic(payload) {
  const response = await api.post("/admin/topics", payload, {
    headers: getAuthHeaders(),
  });
  return response.data;
}

export async function deleteTopic(topicId) {
  const response = await api.delete(`/admin/topics/${topicId}`, {
    headers: getAuthHeaders(),
  });
  return response.data;
}

export async function createProblem(topicId, payload) {
  const response = await api.post(`/admin/topics/${topicId}/problems`, payload, {
    headers: getAuthHeaders(),
  });
  return response.data;
}

export async function deleteProblem(problemId) {
  const response = await api.delete(`/admin/problems/${problemId}`, {
    headers: getAuthHeaders(),
  });
  return response.data;
}
