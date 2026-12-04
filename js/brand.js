/* ============================================================================
   BRAND — one file controls the ENTIRE look + copy of the site.
   ----------------------------------------------------------------------------
   TOMORROW: edit only this file (or call setBrand from the DevTools console).
   Everything else — colors, headline, features, footer — updates instantly.

   Safe by design: if an element is missing, that bit is skipped. The original
   HTML still renders even if this file fails.
   ========================================================================== */

window.BRAND = {

  /* 1️⃣  THEME — pick ONE word to re-skin the whole site  */
  preset: "tech",   // tech | ai | health | finance | edu | eco | alert | custom

  /* 2️⃣  COPY — your topic's words go here  */
  content: {
    siteName:   "NYPO",
    badge:      "Hackathon Prototype",

    heroLine1:  "Describe the problem.",
    heroLine2:  "Get a working demo.",
    heroSub:
      "Drop your inputs below and hit Run. Everything is client-side, " +
      "so it works offline and deploys free.",

    inputLabel: "Input / Query",
    placeholder: "Paste text, a URL, a question, or your problem input…",

    runLabel:   "▶ Run",
    resetLabel: "Reset",
    clearLabel: "Clear",
    resultsTitle: "Results",

    footer: "NYPO · Built in 60 minutes",
    pageTitle: "NYPO",
  },

  /* 3️⃣  FEATURES — 3 cards under the results. Swap freely. */
  features: [
    { icon: "⚡", title: "Zero build",
      text: "Plain HTML/CSS/JS. No npm install, no bundler, no waiting." },
    { icon: "🌐", title: "Runs anywhere",
      text: "GitHub Pages for the frontend. Render only if you need a backend." },
    { icon: "🧩", title: "Swappable logic",
      text: "Replace js/logic.js with your real solution. UI stays untouched." },
  ],
};

/* ---------- palettes: mapped to CSS variables in styles.css ---------- */
window.PALETTES = {
  tech:   { brand: "#7c5cff", brand2: "#00e0c6", brand3: "#ff5c93" },
  ai:     { brand: "#3b82f6", brand2: "#22d3ee", brand3: "#a855f7" },
  health: { brand: "#10b981", brand2: "#34d399", brand3: "#0ea5e9" },
  finance:{ brand: "#f59e0b", brand2: "#22c55e", brand3: "#f43f5e" },
  edu:    { brand: "#6366f1", brand2: "#fb923c", brand3: "#ec4899" },
  eco:    { brand: "#22c55e", brand2: "#a3e635", brand3: "#14b8a6" },
  alert:  { brand: "#ef4444", brand2: "#f59e0b", brand3: "#f97316" },
};

/* ---------- helpers ---------- */
const esc = (s) =>
  String(s).replace(/[&<>"']/g, (c) =>
    ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);

const set = (sel, html) => {
  const el = document.querySelector(sel);
  if (el) el.innerHTML = html;
};
const setText = (sel, txt) => {
  const el = document.querySelector(sel);
  if (el) el.textContent = txt;
};

/* ---------- apply ---------- */
function applyBrand() {
  const B = window.BRAND;
  if (!B) return;
  const c = B.content || {};

  try {
    // palette
    const p = window.PALETTES[B.preset] || window.PALETTES.custom;
    if (p) {
      const root = document.documentElement.style;
      root.setProperty("--brand", p.brand);
      root.setProperty("--brand-2", p.brand2);
      root.setProperty("--brand-3", p.brand3);
    }

    // head
    if (c.pageTitle) document.title = c.pageTitle;

    // header + nav
    setText(".brand-name", c.siteName || "NYPO");
    const navBtns = document.querySelectorAll(".nav .btn");
    if (navBtns[0] && c.resetLabel) navBtns[0].textContent = c.resetLabel;
    if (navBtns[1] && c.runLabel) navBtns[1].textContent = c.runLabel;

    // hero
    const badge = document.querySelector(".hero .badge");
    if (badge && c.badge) badge.textContent = c.badge;

    if (c.heroLine1 || c.heroLine2) {
      set(".hero-title",
        `${esc(c.heroLine1 || "")}<br /><span class="gradient-text">${esc(c.heroLine2 || "")}</span>`);
    }
    setText(".hero-sub", c.heroSub || "");

    // form
    const labels = document.querySelectorAll(".input-card .field-label");
    if (labels[0] && c.inputLabel) labels[0].textContent = c.inputLabel;
    const ta = document.getElementById("userInput");
    if (ta && c.placeholder) ta.placeholder = c.placeholder;
    const runBtn = document.getElementById("runBtn");
    if (runBtn && c.runLabel) runBtn.textContent = c.runLabel;
    const clearBtn = document.getElementById("clearBtn");
    if (clearBtn && c.clearLabel) clearBtn.textContent = c.clearLabel;

    // results heading
    const rh = document.querySelector(".results-head h2");
    if (rh && c.resultsTitle) rh.textContent = c.resultsTitle;

    // features
    const grid = document.getElementById("featureGrid");
    if (grid && Array.isArray(B.features) && B.features.length) {
      grid.innerHTML = B.features
        .slice(0, 6)
        .map((f) => `
          <div class="card feature">
            <div class="feature-icon">${esc(f.icon || "✨")}</div>
            <h3>${esc(f.title || "")}</h3>
            <p>${esc(f.text || "")}</p>
          </div>`)
        .join("");
    }

    // footer
    const fp = document.querySelector(".app-footer p");
    if (fp && c.footer) fp.textContent = c.footer;

    console.log(`%c🎨 brand applied: ${B.preset} · ${c.siteName || ""}`, "color:#22c55e;font-weight:bold");
  } catch (e) {
    console.warn("brand.js skipped:", e);
  }
}

/* ---------- public helper: run in DevTools console ---------- */
window.setBrand = function (patch = {}) {
  Object.assign(window.BRAND, patch);
  if (patch.content) Object.assign(window.BRAND.content, patch.content);
  if (patch.preset) window.BRAND.preset = patch.preset;
  applyBrand();
  return window.BRAND;
};

/* ---------- boot ---------- */
if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", applyBrand);
} else {
  applyBrand();
}
