import { $, isValidUrl, isValidAlias } from "../utils.js";
import { toast } from "./toast.js";

// onSubmit(originalUrl, alias) resolves once the link is created.
export function initShortenerForm({ prefix, onSubmit }) {
  const form = $("#shortenForm"), err = $("#formError"), btn = $("#submitBtn");
  $("#aliasPrefix").textContent = `${prefix}/`;

  form.addEventListener("submit", async (e) => {
    e.preventDefault();
    const url = form.original_url.value.trim(), alias = form.custom_alias.value.trim();
    err.textContent = "";
    if (!isValidUrl(url)) return (err.textContent = "Enter a full URL starting with http:// or https://");
    if (alias && !isValidAlias(alias)) return (err.textContent = "Alias must be 3–32 letters, numbers, - or _");
    btn.disabled = true;
    try {
      await onSubmit(url, alias);
      form.reset();
    } catch (ex) {
      err.textContent = ex.message;
    } finally {
      btn.disabled = false;
    }
  });
}

export function showResult(shortUrl) {
  $("#resultEmpty").hidden = true;
  $("#resultBody").hidden = false;
  $("#resultUrl").value = shortUrl;
  const box = $("#qr");
  box.innerHTML = "";
  if (window.QRCode) new QRCode(box, { text: shortUrl, width: 140, height: 140, colorDark: "#080c1c", colorLight: "#ffffff" });
  else box.textContent = "QR library unavailable";
}

export function initResultActions() {
  $("#copyBtn").addEventListener("click", async () => {
    try { await navigator.clipboard.writeText($("#resultUrl").value); toast("Link copied"); }
    catch { $("#resultUrl").select(); toast("Press Ctrl+C to copy", "error"); }
  });
  $("#qrDownload").addEventListener("click", () => {
    const canvas = $("#qr canvas");
    if (!canvas) return toast("QR code not ready", "error");
    const a = document.createElement("a");
    a.href = canvas.toDataURL("image/png");
    a.download = "linkforge-qr.png";
    a.click();
  });
}
