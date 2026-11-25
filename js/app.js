import { api, config } from "./api.js";
import { placeholderLinks, placeholderAnalytics } from "./placeholder.js";
import { $, debounce, randomCode } from "./utils.js";
import { renderStats } from "./components/stats.js";
import { renderLineChart, renderTopLinks } from "./components/charts.js";
import { renderLinksTable } from "./components/links-table.js";
import { initShortenerForm, initResultActions, showResult } from "./components/shortener-form.js";
import { toast } from "./components/toast.js";

const preview = config.USE_PLACEHOLDER_DATA;
const base = (config.SHORT_URL_BASE || location.origin).replace(/\/$/, "");
const shortUrlFor = (l) => l.short_url || `${base}/${l.short_code}`;
const state = { links: [], analytics: { clicks_by_day: [] }, query: "" };

function render() {
  const q = state.query.toLowerCase();
  const visible = q ? state.links.filter((l) => (l.original_url + l.short_code).toLowerCase().includes(q)) : state.links;
  renderStats(state.links);
  renderTopLinks(state.links);
  renderLineChart(state.analytics.clicks_by_day);
  renderLinksTable(visible, { shortUrlFor, onDelete: handleDelete });
}

async function load() {
  if (preview) {
    state.links = structuredClone(placeholderLinks);
    state.analytics = placeholderAnalytics;
    return;
  }
  try {
    [state.links, state.analytics] = await Promise.all([api.listLinks(), api.getAnalytics()]);
  } catch (e) {
    toast(`Could not load data: ${e.message}`, "error");
  }
}

async function handleCreate(url, alias) {
  let link;
  if (preview) { // Preview only: local UI state, nothing is saved anywhere.
    link = { id: Date.now(), original_url: url, short_code: alias || randomCode(), created_at: new Date().toISOString(), clicks: 0, active: true };
    toast("Preview mode: link is not saved");
  } else {
    link = await api.createLink(url, alias);
    toast("Link created");
  }
  state.links.unshift(link);
  showResult(shortUrlFor(link));
  render();
}

async function handleDelete(id) {
  const link = state.links.find((l) => String(l.id) === String(id));
  if (!link || !confirm(`Delete /${link.short_code}? This cannot be undone.`)) return;
  try {
    if (!preview) await api.deleteLink(id);
    state.links = state.links.filter((l) => l !== link);
    toast(preview ? "Preview mode: removed locally only" : "Link deleted");
    render();
  } catch (e) {
    toast(e.message, "error");
  }
}

$("#modeNote").innerHTML = preview ? "<b>Preview</b> · placeholder data" : `API · ${config.API_BASE_URL}`;
initShortenerForm({ prefix: base.replace(/^https?:\/\//, ""), onSubmit: handleCreate });
initResultActions();
$("#search").addEventListener("input", debounce((e) => { state.query = e.target.value.trim(); render(); }, 150));
await load();
render();
