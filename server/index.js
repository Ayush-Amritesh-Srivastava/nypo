// ============================================================
// NYPO — API server (OPTIONAL)
// Only needed if the frontend needs a server: hiding API keys,
// CORS bypass, Python/ML logic, databases.
// Frontend-only? You can delete this whole folder.
// ============================================================
const express = require("express");
const cors = require("cors");
const path = require("path");
const { loadEnv } = require("./loadEnv");

// Load keys you pasted into /.env  (one place, never committed)
const loadedKeys = loadEnv();
console.log(`🔑 loaded ${loadedKeys} key(s) from .env`);

const app = express();
const PORT = process.env.PORT || 3000;

app.use(cors());
app.use(express.json({ limit: "1mb" }));

// Serve the static frontend (useful if you want ONE Render service for both)
app.use(express.static(path.join(__dirname, "..")));

// ---- health check (Render uses this) ----
app.get("/api/health", (_req, res) => {
  res.json({ ok: true, app: "NYPO", ts: Date.now() });
});

// ---- example endpoint: swap in your real logic ----
app.post("/api/analyze", (req, res) => {
  const { text = "", mode = "analyze" } = req.body || {};
  if (!text.trim()) return res.status(400).json({ error: "text is required" });

  // ⭐ Replace this block with your real server-side solution
  res.json({
    mode,
    words: text.trim().split(/\s+/).length,
    characters: text.length,
    processedAt: new Date().toISOString(),
  });
});

// ---- example: proxy a third-party API so the key stays server-side ----
// Set GROQ_API_KEY / OPENAI_API_KEY etc. in Render > Environment
app.post("/api/llm", async (req, res) => {
  const key = process.env.LLM_API_KEY;
  if (!key) return res.status(500).json({ error: "LLM_API_KEY not set on the server" });

  try {
    const r = await fetch("https://api.groq.com/openai/v1/chat/completions", {
      method: "POST",
      headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
      body: JSON.stringify({
        model: "llama-3.3-70b-versatile",
        messages: [{ role: "user", content: req.body.prompt || "hi" }],
        max_tokens: 500,
      }),
    });
    const data = await r.json();
    if (!r.ok) return res.status(r.status).json({ error: data.error?.message || "upstream error" });
    res.json({ reply: data.choices?.[0]?.message?.content || "" });
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

// SPA fallback
app.get("*", (_req, res) => res.sendFile(path.join(__dirname, "..", "index.html")));

app.listen(PORT, () => console.log(`⚡ NYPO API listening on :${PORT}`));
