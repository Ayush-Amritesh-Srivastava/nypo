/* ============================================================
   UI — DOM helpers, toasts, modal, confirm (ExamPilot)
   ============================================================ */
window.UI = (() => {
  const $ = (sel, root = document) => root.querySelector(sel);
  const $$ = (sel, root = document) => [...root.querySelectorAll(sel)];

  function esc(s) {
    return String(s ?? "").replace(
      /[&<>"']/g,
      (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]
    );
  }

  function toast(msg, type = "") {
    const wrap = $("#toastWrap");
    if (!wrap) return;
    const el = document.createElement("div");
    el.className = `toast ${type}`;
    el.setAttribute("role", "status");
    el.textContent = msg;
    wrap.appendChild(el);
    requestAnimationFrame(() => el.classList.add("show"));
    setTimeout(() => {
      el.classList.remove("show");
      setTimeout(() => el.remove(), 320);
    }, 2800);
  }

  /* -------- modal: builds a dialog from an HTML form -------- */
  let modalSubmit = null;

  function openModal({ title, body, submitLabel = "Save", onSubmit, wide }) {
    const root = $("#modalRoot");
    root.innerHTML = `
      <div class="modal-backdrop">
        <div class="modal ${wide ? "modal-wide" : ""}" role="dialog" aria-modal="true" aria-label="${esc(title)}">
          <div class="modal-head">
            <h3>${esc(title)}</h3>
            <button type="button" class="icon-btn" data-close aria-label="Close">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18"/></svg>
            </button>
          </div>
          <form class="modal-form" novalidate>
            <div class="modal-body">${body}</div>
            <div class="modal-actions">
              <button type="button" class="btn btn-ghost" data-close>Cancel</button>
              <button type="submit" class="btn btn-primary">${esc(submitLabel)}</button>
            </div>
          </form>
        </div>
      </div>`;
    root.hidden = false;
    document.body.classList.add("modal-open");
    modalSubmit = onSubmit;

    const first = root.querySelector("input:not([type=hidden]), select, textarea");
    if (first) setTimeout(() => first.focus(), 40);
  }

  function closeModal() {
    const root = $("#modalRoot");
    root.innerHTML = "";
    root.hidden = true;
    document.body.classList.remove("modal-open");
    modalSubmit = null;
  }

  function isOpen() { return !$("#modalRoot").hidden; }

  /** confirm dialog via native confirm — reliable & keyboard friendly */
  function confirm(msg) {
    return window.confirm(msg);
  }

  function download(filename, data, mime = "text/plain") {
    const blob = new Blob([data], { type: mime });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = filename;
    a.click();
    URL.revokeObjectURL(url);
    toast(`Saved ${filename}`, "ok");
  }

  function formData(form) {
    const fd = new FormData(form);
    const out = {};
    for (const [k, v] of fd.entries()) out[k] = String(v).trim();
    return out;
  }

  function validate(form) {
    const invalid = form.querySelector(":invalid");
    if (invalid) {
      invalid.reportValidity();
      invalid.focus();
      return false;
    }
    return true;
  }

  return { $, $$, esc, toast, openModal, closeModal, isOpen, confirm, download, formData, validate, get modalSubmit() { return modalSubmit; } };
})();
