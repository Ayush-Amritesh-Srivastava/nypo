/* ============================================================
   CONFIG — single place to change everything
   ============================================================ */
window.CONFIG = {
  APP_NAME: "NYPO",
  VERSION: "1.0.0",

  // Backend base URL. Leave "" for pure static / GitHub Pages.
  // Set to your Render URL when you deploy the server (e.g. "https://nypo-api.onrender.com")
  API_BASE: "",

  // Timeout for any fetch (ms)
  TIMEOUT: 15000,

  // Feature flags — flip these during the hackathon
  FLAGS: {
    USE_BACKEND: false,   // true = call API_BASE, false = run fully client-side
    DEMO_MODE: true,      // true = use sample data, no network needed
    SHOW_TIMING: true,
    USE_LLM: false,       // true = send input to /api/llm (Groq → Gemini fallback)
  },

  // Prompt template for the LLM. {input} and {mode} get replaced.
  LLM_PROMPT:
    "You are a helpful assistant. Mode: {mode}.\n\n" +
    "Input:\n{input}\n\n" +
    "Give a clear, structured answer.",

  // Sample data used when DEMO_MODE is on
  SAMPLE: {
    items: [
      { id: 1, label: "Records processed", value: 1284 },
      { id: 2, label: "Accuracy", value: "94.2%" },
      { id: 3, label: "Avg latency", value: "38 ms" },
      { id: 4, label: "Issues found", value: 7 },
    ],
    text:
      "NYPO is a prototype built in 60 minutes. It takes raw input, runs it " +
      "through a swappable logic module, and renders structured results. " +
      "Everything runs in the browser, so there is no server bill and no cold start.",
  },
};
