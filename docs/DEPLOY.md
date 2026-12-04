# 🌐 Deploy guide

You submit a **GitHub link**. Frontend goes on **GitHub Pages** (free).
Backend only if strictly needed → **Render** (free).

---

## Part 1 — Push the repo (do this NOW, before the hackathon)

```bash
cd C:\Users\ayush\Desktop\NYPO
git init -b main
git add .
git commit -m "NYPO scaffold"
git remote add origin https://github.com/Ayush-Amritesh-Srivastava/nypo.git
git push -u origin main
```

Your stored GitHub credential is already on this machine, so push should not prompt.

**Repos are already created:** https://github.com/Ayush-Amritesh-Srivastava/nypo

---

## Part 2 — GitHub Pages (frontend, free, ~1 min)

1. Open the repo on GitHub → **Settings** → **Pages**
2. Under **Build and deployment** → Source: **GitHub Actions**
3. Push to `main` again (or re-run the workflow)

The Actions tab shows a `Deploy` run. When green:

```
https://ayush-amritesh-srivastava.github.io/nypo/
```

> No workflow file yet? Create `.github/workflows/pages.yml` — or in Settings → Pages pick **"Deploy from a branch" → `main` / root** for the zero-config path.

**Zero-config alternative (fastest):** Settings → Pages → Source *"Deploy from a branch"* → `main` / `(root)` → Save. Done in 10 seconds, no Actions needed.

---

## Part 3 — Render (only if you need a server)

Use it when you need: **secret API keys**, **Python/ML**, **database**, or **CORS bypass**.

### Option A — Blueprint (easiest, config already in repo)

1. Go to https://dashboard.render.com → **New** → **Blueprint**
2. Connect/select the `nypo` repo
3. Render reads `render.yaml` automatically → **Apply**
4. Get URL: `https://nypo-api.onrender.com`

### Option B — Manual

1. **New** → **Web Service** → connect repo
2. Settings:
   | Field | Value |
   |---|---|
   | Root Directory | `server` |
   | Runtime | Node |
   | Build Command | `npm install` |
   | Start Command | `npm start` |
   | Instance Type | **Free** |
3. **Environment** → add your API keys (`LLM_API_KEY`, etc.)
4. Create → wait for `https://nypo-api.onrender.com`

### Connect frontend to backend

`js/config.js`:
```js
API_BASE: "https://nypo-api.onrender.com",
FLAGS: { USE_BACKEND: true, DEMO_MODE: false }
```

### ⚠️ Render free-tier notes
- **Cold start ~50s** after 15 min idle — ping `/api/health` before your demo
- Free web services **sleep**; they do not take payment info
- Never commit `.env` — set keys only in the Render dashboard

---

## Part 4 — Final submission checklist

- [ ] Repo is **public**
- [ ] `README.md` explains the problem + solution + how to run
- [ ] GitHub Pages link works (test in incognito)
- [ ] No API keys anywhere in committed code (`git grep -i "sk-\|api_key"` )
- [ ] Screenshots/GIF in README
- [ ] 2-minute demo flow rehearsed
