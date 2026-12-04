# 🏃 60-minute battle plan

Problem statement drops on the spot. This is how you don't panic.

---

## Before the clock starts (tonight)

- [ ] Push the repo, enable GitHub Pages, confirm the link loads
- [ ] Run `npm run server` once locally → open http://localhost:3001 → click **Run**
- [ ] Confirm the port line does NOT say "picked because 3001 is in use"
- [ ] Read `js/logic.js` so you know exactly what to replace
- [ ] Skim [FREE_APIS.md](FREE_APIS.md) so you know what's available offline
- [ ] Install nothing new — no new frameworks tomorrow

---

## Minute-by-minute

| Min | You | Me (AI) |
|-----|-----|---------|
| **0–5** | Read the problem. Write **one message**: problem + required features + what to fake | Ask clarifying questions, then start |
| **5–20** | Handle assets: sample data, copy, images, pitch notes | Replace `js/logic.js` + wire real API |
| **20–35** | Test every path. Click everything. Write the bug list | Fix bugs you report |
| **35–45** | Write README (problem → approach → demo) | Push + enable Pages |
| **45–52** | Rehearse the 2-min demo out loud | Final polish |
| **52–58** | Stop coding. Verify live link in incognito. | Only critical fixes |
| **58–60** | Submit | — |

---

## The one-message prompt (copy this at minute 0)

```
PROBLEM: <paste full statement>
STACK: vanilla HTML/CSS/JS, repo already scaffolded at C:\Users\ayush\Desktop\NYPO
FILES TO TOUCH: js/logic.js, js/config.js, index.html (only if layout changes)

BUILD:
1. <feature 1>
2. <feature 2>
3. <feature 3>

FAKE IF NEEDED: <whatever you can mock with sample data>
ASK ME QUESTIONS FIRST, THEN BUILD IN ONE GO. Do not explain, just build.
```

Fewer round-trips = less waiting = more minutes for you.

---

## Rules that win hackathons

1. **Working > complete.** A demo that runs beats a feature that's 90% done.
2. **Mock the hard part.** If the ML model takes an hour, ship a fake endpoint and say "planned integration" in the slides.
3. **Commit every 10 min.** `git add -A && git commit -m "wip"` — you can always roll back.
4. **Deploy early, not late.** Get a live URL by minute 35.
5. **One file per concern.** Don't paste code into chat — tell me the file and I'll edit it.
6. **Stop at 58.** Code written at 59 is never tested.

---

## If time runs out

- README with screenshots > broken demo
- A clear "what we'd build next" slide > silence
- Push whatever exists — an empty repo is an automatic zero
