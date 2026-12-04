/* ============================================================
   UI — DOM helpers, toasts, rendering. No business logic here.
   ============================================================ */
window.UI = (() => {
  const $ = (sel) => document.querySelector(sel);
  const $$ = (sel) => [...document.querySelectorAll(sel)];

  /** escape untrusted strings before injecting into HTML */
  function esc(s) {
    return String(s).replace(
      /[&<>"']/g,
      (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]
    );
  }

  function toast(msg, type = "") {
    const wrap = $("#toastWrap");
    const el = document.createElement("div");
    el.className = `toast ${type}`;
    el.textContent = msg;
    wrap.appendChild(el);
    setTimeout(() => {
      el.style.opacity = "0";
      el.style.transition = "opacity .3s";
      setTimeout(() => el.remove(), 300);
    }, 3000);
  }

  function setLoading(on, label = "Working…") {
    const btn = $("#runBtn");
    btn.disabled = on;
    btn.innerHTML = on ? `<span class="loading"><span class="spinner"></span>${esc(label)}</span>` : "▶ Run";
  }

  function renderStats(stats) {
    const grid = $("#resultGrid");
    grid.innerHTML = stats
      .map(
        (s) => `
      <div class="card stat-card">
        <div class="stat-value">${esc(s.value)}</div>
        <div class="stat-label">${esc(s.label)}</div>
      </div>`
      )
      .join("");
  }

  function renderOutput(text) {
    $("#output").textContent = typeof text === "string" ? text : JSON.stringify(text, null, 2);
  }

  function showResults({ stats, output, ms }) {
    const section = $("#resultsSection");
    section.hidden = false;
    renderStats(stats || []);
    renderOutput(output);
    $("#timingBadge").textContent = `${ms ?? 0} ms`;
    section.scrollIntoView({ behavior: "smooth", block: "start" });
  }

  function hideResults() {
    $("#resultsSection").hidden = true;
    $("#resultGrid").innerHTML = "";
    $("#output").textContent = "—";
  }

  async function copy(text) {
    try {
      await navigator.clipboard.writeText(text);
      toast("Copied to clipboard", "ok");
    } catch {
      toast("Copy failed — select manually", "err");
    }
  }

  function download(filename, data) {
    const blob = new Blob([data], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = filename;
    a.click();
    URL.revokeObjectURL(url);
    toast(`Saved ${filename}`, "ok");
  }

  return { $, $$, esc, toast, setLoading, showResults, hideResults, copy, download, renderStats, renderOutput };
})();
