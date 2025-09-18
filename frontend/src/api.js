import axios from "axios";

const API_BASE = "http://localhost:8080";

export async function createSession() {
  const res = await axios.post(`${API_BASE}/session`);
  return res.data.sessionId;
}

export async function ask(sessionId, query) {
  const res = await axios.post(`${API_BASE}/ask`, { sessionId, query });
  return res.data;
}

export async function getHistory(sessionId) {
  const res = await axios.get(`${API_BASE}/history/${sessionId}`);
  return res.data.history;
}

export async function clearSession(sessionId) {
  await axios.post(`${API_BASE}/clear`, { sessionId });
}
