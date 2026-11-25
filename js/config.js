// Runtime configuration. In Docker you can overwrite this file (mounted volume or
// envsubst at container start) without rebuilding the app.
window.LINKFORGE_CONFIG = {
  // Flask API base URL. Relative "/api" works when Nginx proxies /api to Flask.
  API_BASE_URL: "/api",
  // Base used to display short links. Empty = current origin.
  SHORT_URL_BASE: "",
  // true = render placeholder data and skip API calls (UI preview only).
  // Set to false to talk to the real Flask backend.
  USE_PLACEHOLDER_DATA: true,
};
