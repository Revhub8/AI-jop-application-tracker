const API_BASE = import.meta.env.VITE_API_BASE_URL || "http://127.0.0.1:8000";

async function request(path, options = {}) {
  const response = await fetch(`${API_BASE}${path}`, {
    headers: { "Content-Type": "application/json" },
    ...options,
  });

  if (!response.ok) {
    const payload = await response.json().catch(() => ({}));
    throw new Error(payload.detail || "Something went wrong.");
  }

  if (response.status === 204) return null;
  return response.json();
}

export const api = {
  getResume: () => request("/resume"),
  saveResume: (content) =>
    request("/resume", {
      method: "POST",
      body: JSON.stringify({ content }),
    }),
  analyzeJd: (jdText) =>
    request("/analyze-jd", {
      method: "POST",
      body: JSON.stringify({ jd_text: jdText }),
    }),
  getApplications: () => request("/applications"),
  createApplication: (payload) =>
    request("/applications", {
      method: "POST",
      body: JSON.stringify(payload),
    }),
  updateApplication: (id, payload) =>
    request(`/applications/${id}`, {
      method: "PATCH",
      body: JSON.stringify(payload),
    }),
  deleteApplication: (id) =>
    request(`/applications/${id}`, {
      method: "DELETE",
    }),
  getStats: () => request("/stats"),
};
