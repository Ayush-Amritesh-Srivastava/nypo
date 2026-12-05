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

// ---- LLM proxy: key stays server-side, never reaches the browser ----
// Tested models (2026-12): Groq `qwen/qwen3.8-27b`, Gemini `gemini-3.5-flash`
const GROQ_MODEL = "qwen/qwen3.8-27b";
const GEMINI_MODEL = "gemini-3.5-flash";

// Accepts EITHER { messages: [{role, content}] } (preferred — keeps the
// system prompt as a real system message) OR { prompt } (legacy single string).
function normalizeMessages(body) {
  const { prompt, messages } = body || {};
  let msgs = Array.isArray(messages) ? messages : null;
  if (!msgs && typeof prompt === "string" && prompt.trim()) {
    msgs = [{ role: "user", content: prompt }];
  }
  if (!msgs) return null;
  const roles = new Set(["system", "user", "assistant"]);
  const clean = msgs
    .filter((m) => m && roles.has(m.role) && typeof m.content === "string" && m.content.trim())
    .map((m) => ({ role: m.role, content: m.content }));
  return clean.length ? clean : null;
}

async function viaGroq(messages, maxTokens) {
  const key = process.env.GROQ_API_KEY;
  if (!key) throw new Error("no GROQ key");
  const r = await fetch("https://api.groq.com/openai/v1/chat/completions", {
    method: "POST",
    headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
    body: JSON.stringify({
      model: GROQ_MODEL,
      messages,
      max_tokens: maxTokens,
    }),
  });
  const data = await r.json();
  if (!r.ok) throw new Error(data.error?.message || `groq ${r.status}`);
  return { reply: data.choices?.[0]?.message?.content || "", model: GROQ_MODEL, provider: "groq" };
}

async function viaGemini(messages, maxTokens) {
  const key = process.env.GEMINI_API_KEY;
  if (!key) throw new Error("no GEMINI key");

  // Gemini wants system instructions separate from the turn-taking contents.
  const systemText = messages
    .filter((m) => m.role === "system")
    .map((m) => m.content)
    .join("\n\n");
  const contents = messages
    .filter((m) => m.role !== "system")
    .map((m) => ({
      role: m.role === "assistant" ? "model" : "user",
      parts: [{ text: m.content }],
    }));

  const url = `https://generativelanguage.googleapis.com/v1beta/models/${GEMINI_MODEL}:generateContent?key=${key}`;
  const r = await fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      contents,
      ...(systemText ? { systemInstruction: { parts: [{ text: systemText }] } } : {}),
      generationConfig: { maxOutputTokens: maxTokens },
    }),
  });
  const data = await r.json();
  if (!r.ok) throw new Error(data.error?.message || `gemini ${r.status}`);
  return {
    reply: data.candidates?.[0]?.content?.parts?.[0]?.text || "",
    model: GEMINI_MODEL,
    provider: "gemini",
  };
}

// Auto-fallback: Groq first (faster), Gemini if Groq fails.
app.post("/api/llm", async (req, res) => {
  const messages = normalizeMessages(req.body);
  const maxTokens = Number(req.body && req.body.max_tokens) || 1024;
  if (!messages) return res.status(400).json({ error: "messages[] or prompt is required" });

  const errors = [];
  for (const fn of [viaGroq, viaGemini]) {
    try {
      const out = await fn(messages, maxTokens);
      if (out.reply) return res.json(out);
      errors.push(`${out.provider}: empty reply`);
    } catch (e) {
      errors.push(e.message);
    }
  }
  res.status(502).json({ error: "all providers failed", detail: errors });
});

// SPA fallback
app.get("*", (_req, res) => res.sendFile(path.join(__dirname, "..", "index.html")));

app.listen(PORT, () => console.log(`⚡ NYPO API listening on :${PORT}`));
