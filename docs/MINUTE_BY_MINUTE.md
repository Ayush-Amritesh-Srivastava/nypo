# ⏱️ THE 20-MINUTE BUILD

Problem drops → working, on-topic, good-UI prototype in 20 minutes.
Everything else is already done. This is your only document tomorrow.

---

## BEFORE THE CLOCK (tonight — 5 min)

```bash
cd C:\Users\ayush\Desktop\NYPO
npm run server          # auto-frees port 3001, safe to re-run anytime
```
Open http://localhost:3001 → click **Run** → confirm results appear.

> 💡 `npm run dev` does the same plus auto-reload on file changes.
> If you ever see `EADDRINUSE`, just run it again — it kills the stale process.

Done? You're ready.

---

## MINUTE 0 — send me ONE message

Copy, fill the blanks, send. **Do not send ten small messages.**

```
PROBLEM: <paste the full statement>

TOPIC/BRAND:
- name: <e.g. MediSense>
- 1-line pitch: <e.g. Spot symptoms early>
- 2 headline lines: <line 1> / <line 2>
- colors: <health | finance | edu | eco | ai | tech | alert>
- 3 feature cards: <icon+title+text, 3 of them>

BUILD (in this order):
1. <core feature — the thing judges must see work>
2. <second feature>
3. <third feature>

FAKE IF NEEDED: <what to mock with sample data>
SKIP: <anything explicitly not required>

Build it in one go. Ask questions first, then don't explain, just build.
```

**Why one message:** every round-trip costs 1-3 min. Five round-trips = half your budget gone.

---

## MINUTE 1–10 — I build

You do these in parallel (don't watch me work):

| Min | Your job |
|-----|----------|
| 1–3 | Find sample data / images / dataset you'll need |
| 3–6 | Write the pitch: problem → approach → demo line |
| 6–10 | Read `docs/API_KEYS.md`, decide if you need any extra API |

---

## MINUTE 10 — the rebrand happens

I edit **`js/brand.js`** only. One file → the entire site re-skins:

```
siteName, badge, headline, sub, input label, placeholder,
button labels, footer, page title, 3 feature cards, color palette
```

**Instant preview:** paste into the browser console (F12) to try variants live:

```js
setBrand({ preset: "finance", content: { siteName: "PayLens", heroLine1: "See where money goes.", heroLine2: "Before it's gone." } })
```

Presets: `tech` `ai` `health` `finance` `edu` `eco` `alert`

---

## MINUTE 10–15 — TEST (this is where you win)

Click every single thing. Write bugs as a list, send them in ONE message:

```
BUGS:
1. <what you did> → <what happened> → <what should happen>
2. ...
3. ...
```

Also verify:
- [ ] Run works with empty input (sample data path)
- [ ] Run works with real input
- [ ] All 3 modes work
- [ ] Copy / Export JSON work
- [ ] No JS errors in console (F12 → Console)
- [ ] Looks right at phone width (F12 → device toolbar)

---

## MINUTE 15–18 — SHIP

```bash
git add -A
git commit -m "hackathon submission"
git push
```

Live link updates in ~60 seconds:
**https://ayush-amritesh-srivastava.github.io/nypo/**

- [ ] Test in **incognito** (no cached junk)
- [ ] README has: problem, approach, how to run, screenshot

---

## MINUTE 18–20 — STOP CODING

Rehearse out loud, exactly:

> **Problem** → 1 sentence
> **Solution** → 1 sentence
> **Demo** → click Run, point at the result
> **Why it works** → 1 sentence

Code written at minute 19 is never tested. Stop.

---

## If you're behind at minute 15

1. Push whatever exists **right now**
2. Screenshots in README > broken demo
3. Working core feature > three half-features
4. Clear "what's next" slide > silence

---

## Emergency console tricks

```js
// re-skin instantly
setBrand({ preset: "ai" })

// fake results if the backend dies
Logic.run = async () => ({ stats: [{label:"Score",value:"94%"}], output: "looks great", ms: 12 })

// hide a broken section
document.querySelector('.features').style.display = 'none'
```
