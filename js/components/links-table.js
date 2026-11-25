import { $, escapeHtml, fmtDate, fmtNum } from "../utils.js";

export function renderLinksTable(links, { shortUrlFor, onDelete }) {
  const body = $("#linksBody");
  if (!links.length) {
    body.innerHTML = `<tr><td colspan="5"><div class="empty">No links found. Create one above.</div></td></tr>`;
    return;
  }
  body.innerHTML = links.map((l) => `
    <tr>
      <td><div class="orig" title="${escapeHtml(l.original_url)}">${escapeHtml(l.original_url)}</div></td>
      <td><span class="dot ${l.active ? "" : "off"}"></span><span class="short">${escapeHtml(shortUrlFor(l))}</span></td>
      <td>${fmtDate(l.created_at)}</td>
      <td class="num">${fmtNum(l.clicks)}</td>
      <td class="num"><button class="btn danger" data-id="${escapeHtml(l.id)}" aria-label="Delete ${escapeHtml(l.short_code)}">Delete</button></td>
    </tr>`).join("");
  body.querySelectorAll("button[data-id]").forEach((b) => b.addEventListener("click", () => onDelete(b.dataset.id)));
}
