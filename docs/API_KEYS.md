# 🔑 API KEYS — where to get them & what to paste

**Paste here → `.env`** (gitignored, never uploaded).
Template → `.env.example`.

> ⚠️ Keys pasted into `js/*.js` are public. Only `.env` + Render dashboard are safe.

---

## ✅ APIs that need NO key (use these first)

| What | Endpoint | Notes |
|---|---|---|
| **AI images** | `image.pollinations.ai/prompt/{prompt}` | No key, no quota |
| **Charts** | Chart.js / D3 via CDN | Free forever |
| **Text → Speech** | `window.speechSynthesis` | Browser built-in |
| **Speech → Text** | `webkitSpeechRecognition` | Chrome/Edge |
| **Maps** | Leaflet + OpenStreetMap tiles | Free |
| **Geocoding** | `nominatim.openstreetmap.org` | 1 req/sec |
| **Weather** | `api.open-meteo.com` | No key, unlimited |
| **IP location** | `ipapi.co` / `ip-api.com` | 1000/day, 45/min |
| **Fake data** | `jsonplaceholder.typicode.com`, `dummyjson.com` | Unlimited |
| **Currency** | `api.frankfurter.app` | No key |
| **Crypto** | `api.coingecko.com` | 30/min |
| **Countries** | `restcountries.com` | No key |
| **Recipes** | `themealdb.com/api/json/v1/1/` | No key |
| **Wikipedia** | `en.wikipedia.org/api` | No key |
| **DuckDuckGo search** | `api.duckduckgo.com/?format=json` | No key |
| **QR codes** | `api.qrserver.com` | No key |
| **CORS proxy** | `allorigins.win` | Prototype only |
| **PDF export** | jsPDF | Client-side |

---

## 🔑 APIs that NEED a key — get them here

### 1. LLM / Chat — paste into `.env`

| Key variable | Get it at | Free tier | Speed |
|---|---|---|---|
| `GROQ_API_KEY` ⭐ | https://console.groq.com/keys | Very generous RPM | ⚡ fastest |
| `GEMINI_API_KEY` ⭐ | https://aistudio.google.com/apikey | Generous daily | Fast |
| `CEREBRAS_API_KEY` | https://cloud.cerebras.ai/ | Free inference | ⚡ very fast |
| `OPENROUTER_API_KEY` | https://openrouter.ai/keys | Some `:free` models | Varies |
| `TOGETHER_API_KEY` | https://api.together.ai/ | $1 credit | Good |
| `MISTRAL_API_KEY` | https://console.mistral.ai/api-keys | Free tier | Good |
| `HUGGINGFACE_API_KEY` | https://huggingface.co/settings/tokens | Free tier | Slower |

**Recommended: `GROQ_API_KEY`** — fastest free option, models: `llama-3.3-70b-versatile`

---

### 2. Images

| Key variable | Get it at | Free tier |
|---|---|---|
| *(none needed)* | Pollinations.ai | Unlimited, no key |
| `UNSPLASH_ACCESS_KEY` | https://unsplash.com/developers | 50 req/hr |
| `HF_TOKEN` | https://huggingface.co/settings/tokens | Free inference |
| `REPLICATE_API_TOKEN` | https://replicate.com/account/api-tokens | $1 credit |
| `STABILITY_API_KEY` | https://platform.stability.ai/ | Free credits |
| `OPENAI_API_KEY` | https://platform.openai.com/api-keys | Paid (no free tier) |

---

### 3. Speech

| Key variable | Get it at | Free tier |
|---|---|---|
| *(none needed)* | Web Speech API (browser) | Unlimited |
| `ELEVENLABS_API_KEY` | https://elevenlabs.io/ | 10k chars/mo |
| `DEEPGRAM_API_KEY` | https://console.deepgram.com/ | $200 credit |

---

### 4. Search / News

| Key variable | Get it at | Free tier |
|---|---|---|
| `NEWSAPI_KEY` | https://newsapi.org/register | 100 calls/day |
| `BRAVE_SEARCH_API_KEY` | https://brave.com/search/api/ | 2,000/mo |
| `SERPAPI_KEY` | https://serpapi.com/manage-api-key | 100/mo |
| `GOOGLE_CSE_KEY` + `GOOGLE_CSE_ID` | https://programmablesearchengine.google.com/ | 100/day |

---

### 5. Maps / Weather

| Key variable | Get it at | Free tier |
|---|---|---|
| *(none needed)* | Leaflet + OpenStreetMap | Unlimited |
| *(none needed)* | Open-Meteo | Unlimited |
| `MAPBOX_TOKEN` | https://account.mapbox.com/access-tokens/ | 50k map loads |
| `OPENWEATHER_API_KEY` | https://openweathermap.org/api | 1,000 calls/day |
| `WEATHERAPI_KEY` | https://www.weatherapi.com/ | 1M/mo |

---

### 6. Data / Utilities

| Key variable | Get it at | Free tier |
|---|---|---|
| `SPOONACULAR_API_KEY` | https://spoonacular.com/food-api | 150 pts/day |
| `WEB3FORMS_ACCESS_KEY` | https://web3forms.com/ | 250 sub/mo (contact forms) |
| `SENDGRID_API_KEY` | https://app.sendgrid.com/settings/api_keys | 100 emails/day |
| `TWILIO_ACCOUNT_SID` + `TWILIO_AUTH_TOKEN` | https://console.twilio.com/ | Trial credit |

---

### 7. Database / Auth (backend only)

| Key variable | Get it at | Free tier |
|---|---|---|
| `SUPABASE_URL` + `SUPABASE_ANON_KEY` | https://supabase.com/dashboard → Project → Settings → API | 500 MB DB, 50k MAU |
| `SUPABASE_SERVICE_ROLE_KEY` | same page | keep secret, server only |
| `FIREBASE_API_KEY` | https://console.firebase.google.com → Project settings | Spark free plan |
| `MONGODB_URI` | https://cloud.mongodb.com | 512 MB free cluster |

---

## 🎯 Minimum set for a 60-min hackathon

Honestly? **Zero keys.** Everything above the "needs a key" line works free.

If you want an LLM, get **one**:

```
GROQ_API_KEY=        ← console.groq.com/keys
```

That's it. Add more only if the problem demands it.

---

## 🔐 Where each key is used

| File | Safe? | Use for |
|---|---|---|
| `.env` | ✅ gitignored | **All keys go here** |
| `server/index.js` | ✅ server-only | Reads `process.env.X` — proxy calls |
| `render.yaml` | ✅ | Marks which env vars to set |
| `js/config.js` | ❌ public | Only `API_BASE` URL, never keys |
| `js/*.js` | ❌ public | Never put keys here |

**Pattern:**
```
Browser  →  API.proxy("/llm", {prompt})  →  Render server  →  .env key  →  Groq
```

---

## ✅ Pre-submission key check

```powershell
# should return NOTHING (means no leaked keys)
git grep -iE "sk-[a-z0-9]{20,}|gsk_[a-z0-9]{20,}|AIza[a-zA-Z0-9_-]{35,}"
```
