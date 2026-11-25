import { $, fmtNum } from "../utils.js";
export function renderStats(links) {
  const items = [
    ["Total links", links.length],
    ["Total clicks", links.reduce((s, l) => s + l.clicks, 0)],
    ["Active links", links.filter((l) => l.active).length],
  ];
  $("#stats").innerHTML = items.map(([label, value]) =>
    `<div class="stat"><div class="label">${label}</div><div class="value">${fmtNum(value)}</div></div>`).join("");
}
