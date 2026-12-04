# ⚡ NYPO

Hackathon prototype — **zero build, deploy-free frontend** with an optional Node backend.

> Built to be finished in 60 minutes: the UI, styling, API wrapper and deploy config are already done. You only write the actual solution.

---

## 🚀 Run it (30 seconds)

```bash
# ✅ RECOMMENDED — one command, serves site + API
npm run server
# then open http://localhost:3001

# Same thing, with auto-reload on file changes
npm run dev

# Static only (no API, no keys needed) — port 3000
npm run serve
# then open http://localhost:3000

# Or just open the file directly (no server)
start index.html
```

No `npm install` for the frontend. Ever.

> ⚠️ `npm run server` / `npm run dev` **auto-free 3001 first** — if a stale
> server is already running, it kills it and restarts. Run it as many times
> as you like, you'll never see `EADDRINUSE`.

---

## 🗂 Project structure

```
nypo/
├── index.html          ← page structure
├── css/styles.css      ← design system (edit :root vars to rebrand)
├── js/
│   ├── config.js       ← app name, flags, sample data  ← EDIT THIS
│   ├── api.js          ← fetch wrapper (timeout/JSON/errors)
│   ├── logic.js        ← ⭐ YOUR SOLUTION GOES HERE ⭐
│   ├── ui.js           ← DOM helpers, toasts, rendering
│   └── app.js          ← event wiring (usually untouched)
├── server/             ← optional backend (delete if unused)
│   ├── index.js
│   └── package.json
├── render.yaml         ← Render deploy blueprint
└── docs/
    ├── DEPLOY.md       ← GitHub Pages + Render steps
    ├── FREE_APIS.md    ← free APIs by category
    └── PLAYBOOK.md     ← 60-minute battle plan
```

---

## ⭐ Where to write your code

**90% of the time you only touch two files:**

| File | What to change |
|------|----------------|
| `js/logic.js` | The `run(input, mode)` function — your real algorithm |
| `js/config.js` | App name, sample data, feature flags |

The contract:

```js
// returns { stats: [{label, value}], output: string, ms?: number }
async function run(input, mode) {
  return {
    stats: [{ label: "Words", value: 42 }],
    output: "whatever you want in the code block",
  };
}
```

If you need a backend (secret API key, Python, database), flip in `js/config.js`:

```js
API_BASE: "https://nypo-api.onrender.com",
FLAGS: { USE_BACKEND: true, DEMO_MODE: false }
```

and call `API.proxy("/analyze", { text })`.

---

## 🌐 Deploy

Full steps → **[docs/DEPLOY.md](docs/DEPLOY.md)**

**GitHub Pages (frontend, free, ~1 min):**
```
Repo → Settings → Pages → Source: "GitHub Actions" → push to main
```
Live at `https://ayush-amritesh-srivastava.github.io/nypo/`

**Render (only if you need the backend):**
```
render.yaml is already in the repo → Render → New → Blueprint → select repo
```

---

## 📚 Resources

- [Free APIs](docs/FREE_APIS.md) — 60+ no-cost APIs by category
- [60-min playbook](docs/PLAYBOOK.md) — minute-by-minute plan
- [Deploy guide](docs/DEPLOY.md)

---

## License

MIT — use it, ship it.
