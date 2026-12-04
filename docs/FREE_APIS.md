# 🆓 Free APIs for hackathons

No credit card. No billing surprises. All verified as free-tier friendly as of late 2026.
**Rule of thumb: use a key only on the Render server, never in front-end code.**

---

## 🤖 LLM / AI

| Service | Free allowance | Notes |
|---|---|---|
| **Groq** | Generous RPM on Llama 3.3 70B | ⭐ Fastest free option. `api.groq.com` |
| **Google Gemini** | Free tier on `gemini-2.0-flash` | `aistudio.google.com` → API key |
| **Cerebras** | Fast free inference | Great for low-latency demos |
| **OpenRouter** | Some models are `:free` | One key, many models |
| **Hugging Face Inference** | Free tier w/ HF token | Good for open models |
| **Together AI** | $1 free credit on signup | |
| **Mistral** | Free tier (La Plateforme) | |
| **Ollama (local)** | 100% free | No key, runs offline — zero rate limits |

---

## 🖼️ Images & Vision

| Service | Free allowance | Notes |
|---|---|---|
| **Pollinations.ai** | Free, **no key** | `image.pollinations.ai/prompt/{prompt}` — instant AI images |
| **Lorem Picsum** | Free, no key | Random placeholder photos |
| **placehold.co** | Free, no key | Colored placeholder boxes |
| **Unsplash** | 50 req/hr | Real photography, needs dev key |
| **Cloudinary** | 25 GB bandwidth/mo | Image transform + host |
| **ImgBB** | Free image hosting | Needs key |
| **OCR.space** | 25,000 calls/mo | Free OCR, no card |

---

## 🔊 Speech (browser-native = 100% free)

| Need | How |
|---|---|
| **Text → Speech** | `window.speechSynthesis` — no key, works offline |
| **Speech → Text** | `webkitSpeechRecognition` (Chrome/Edge) — no key |
| **Whisper (accurate STT)** | Hugging Face Inference API or `whisper.cpp` locally |

---

## 🗺️ Maps & Location

| Service | Free allowance | Notes |
|---|---|---|
| **Leaflet + OpenStreetMap** | Completely free | ⭐ Best free map, no key |
| **Nominatim (OSM geocoding)** | Free, no key | `nominatim.openstreetmap.org` |
| **Open-Meteo** | Free, **no key** | Weather — best free option |
| **ipapi.co** | 1000/day no key | IP → location |
| **ip-api.com** | 45/min free | IP geolocation, no key |
| **REST Countries** | Free, no key | Country data |

---

## 📰 Data & Content

| Service | Free allowance | Notes |
|---|---|---|
| **Wikipedia API** | Free, no key | Search + summaries |
| **REST Countries** | Free, no key | |
| **JSONPlaceholder** | Free, no key | Fake REST API for prototyping |
| **DummyJSON** | Free, no key | Products, users, todos, images |
| **Frankfurter** | Free, no key | Currency exchange rates |
| **CoinGecko** | 30 calls/min no key | Crypto prices |
| **OpenFDA** | Free, no key | Drug/food recall data |
| **Spoonacular** | 150 pts/day | Recipes |
| **TheMealDB** | Free, no key | `themealdb.com/api/json/v1/1/` |
| **PokéAPI** | Free, no key | Fun demo data |
| **NewsAPI.org** | 100 calls/day | News headlines |
| **GNews** | 100 calls/day | News |
| **The Guardian** | 500 calls/day | News, good quality |

---

## 🔍 Search

| Service | Free allowance | Notes |
|---|---|---|
| **DuckDuckGo Instant Answer** | Free, no key | `api.duckduckgo.com/?q=...&format=json` |
| **Wikipedia Search** | Free, no key | |
| **SerpApi** | 100 searches/mo | Google results |
| **Brave Search API** | 2,000/mo free | Needs key |

---

## 🛠️ Utilities

| Need | Service | Free |
|---|---|---|
| **CORS proxy** | `allorigins.win`, `corsproxy.io` | ✅ no key (prototype only) |
| **Charts** | Chart.js / D3 via CDN | ✅ free |
| **QR codes** | `api.qrserver.com` | ✅ no key |
| **PDF export** | jsPDF (client-side) | ✅ free |
| **Date/Time** | `worldtimeapi.org` | ✅ free |
| **Shorten URLs** | `is.gd` | ✅ free |
| **Email sending** | Web3Forms / Formspree / EmailJS | ✅ free tier |
| **Auth** | Firebase Auth / Supabase | ✅ free tier |
| **Database** | Supabase / Firebase / Turso | ✅ free tier |
| **Scheduled tasks** | cron-job.org | ✅ free |

---

## ⚡ Top picks for a 60-min build

1. **LLM** → Groq (speed) or Gemini (generous quota)
2. **AI images** → Pollinations.ai (no key at all)
3. **Maps** → Leaflet + OpenStreetMap
4. **Weather** → Open-Meteo
5. **Fake data** → DummyJSON / JSONPlaceholder
6. **Charts** → Chart.js CDN
7. **TTS/STT** → Web Speech API (browser built-in)

---

## 🔐 Key-handling rules

```js
// ❌ NEVER do this in front-end code
const KEY = "sk-..." // anyone can read it in DevTools

// ✅ DO this — key lives only on Render
// front-end:  API.proxy("/llm", { prompt })
// server:     process.env.LLM_API_KEY   (set in Render dashboard)
```
