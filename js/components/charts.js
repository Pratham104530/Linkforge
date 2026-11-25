import { $, escapeHtml, fmtNum } from "../utils.js";

export function renderLineChart(points) {
  if (!points.length) { $("#lineChart").innerHTML = `<div class="empty">No click data yet.</div>`; return; }
  const W = 600, H = 230, P = { l: 38, r: 12, t: 12, b: 28 };
  const max = Math.max(...points.map((p) => p.clicks), 1);
  const x = (i) => P.l + (i * (W - P.l - P.r)) / Math.max(points.length - 1, 1);
  const y = (v) => H - P.b - (v / max) * (H - P.t - P.b);
  const line = points.map((p, i) => `${i ? "L" : "M"}${x(i)},${y(p.clicks)}`).join(" ");
  const area = `${line} L${x(points.length - 1)},${H - P.b} L${x(0)},${H - P.b}Z`;
  const day = (d) => new Date(d).toLocaleDateString(undefined, { weekday: "short" });
  $("#lineChart").innerHTML = `
  <svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Clicks per day">
    <defs><linearGradient id="g" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="#7c6cff" stop-opacity=".45"/><stop offset="1" stop-color="#7c6cff" stop-opacity="0"/></linearGradient></defs>
    ${[0, .5, 1].map((t) => `<line x1="${P.l}" x2="${W - P.r}" y1="${y(max * t)}" y2="${y(max * t)}" stroke="rgba(150,160,255,.14)"/><text class="axis" x="${P.l - 6}" y="${y(max * t) + 4}" text-anchor="end">${fmtNum(Math.round(max * t))}</text>`).join("")}
    <path d="${area}" fill="url(#g)"/><path d="${line}" fill="none" stroke="#7c6cff" stroke-width="2.5" stroke-linejoin="round"/>
    ${points.map((p, i) => `<circle cx="${x(i)}" cy="${y(p.clicks)}" r="4" fill="#4aa8ff"><title>${day(p.date)}: ${p.clicks} clicks</title></circle><text class="axis" x="${x(i)}" y="${H - 8}" text-anchor="middle">${day(p.date)}</text>`).join("")}
  </svg>`;
}

export function renderTopLinks(links) {
  const top = [...links].sort((a, b) => b.clicks - a.clicks).slice(0, 5);
  const max = Math.max(...top.map((l) => l.clicks), 1);
  $("#topLinks").innerHTML = top.length
    ? top.map((l) => `<div><div class="bar-top"><span>/${escapeHtml(l.short_code)}</span><span>${fmtNum(l.clicks)}</span></div><div class="bar"><i style="width:${(l.clicks / max) * 100}%"></i></div></div>`).join("")
    : `<div class="empty">No links yet.</div>`;
}
