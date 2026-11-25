// All HTTP communication lives here. UI code never calls fetch directly.
// Expected Flask endpoints (JSON):
//   GET    /links?q=<search>   -> [{id, original_url, short_code, short_url?, created_at, clicks, active}]
//   POST   /links              -> body {original_url, custom_alias?} -> link object
//   DELETE /links/<id>         -> 204
//   GET    /analytics          -> {clicks_by_day:[{date, clicks}]}
// Errors: non-2xx with {"error": "message"}.
export const config = window.LINKFORGE_CONFIG;

async function request(path, options = {}) {
  const res = await fetch(`${config.API_BASE_URL.replace(/\/$/, "")}${path}`, {
    headers: { "Content-Type": "application/json", Accept: "application/json" },
    ...options,
  });
  if (!res.ok) {
    let message = `Request failed (${res.status})`;
    try { message = (await res.json()).error || message; } catch {}
    throw new Error(message);
  }
  return res.status === 204 ? null : res.json();
}

export const api = {
  listLinks: (q = "") => request(`/links${q ? `?q=${encodeURIComponent(q)}` : ""}`),
  createLink: (original_url, custom_alias) =>
    request("/links", { method: "POST", body: JSON.stringify({ original_url, custom_alias: custom_alias || undefined }) }),
  deleteLink: (id) => request(`/links/${encodeURIComponent(id)}`, { method: "DELETE" }),
  getAnalytics: () => request("/analytics"),
};
