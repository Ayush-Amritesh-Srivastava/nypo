# 🎨 BRANDING CHEAT SHEET

One file controls the whole site: **`js/brand.js`**

---

## Change the palette

```js
preset: "tech"     // purple + cyan  (default)
preset: "ai"       // blue + violet
preset: "health"   // green + teal
preset: "finance"  // amber + green
preset: "edu"      // indigo + orange
preset: "eco"      // green + lime
preset: "alert"    // red + orange
```

Add your own in `window.PALETTES`:
```js
custom: { brand: "#8b5cf6", brand2: "#22d3ee", brand3: "#f472b6" }
```
then `preset: "custom"`.

---

## Change the words

Everything lives in `BRAND.content`:

| Key | Where it shows |
|---|---|
| `siteName` | header logo text |
| `pageTitle` | browser tab |
| `badge` | pill above headline |
| `heroLine1` | headline line 1 (white) |
| `heroLine2` | headline line 2 (gradient) |
| `heroSub` | paragraph under headline |
| `inputLabel` | label above textarea |
| `placeholder` | grey text in textarea |
| `runLabel` | primary buttons (header + form) |
| `resetLabel` | header Reset button |
| `clearLabel` | Clear button |
| `resultsTitle` | "Results" heading |
| `footer` | bottom of page |

---

## Change the 3 feature cards

```js
features: [
  { icon: "🩺", title: "Symptom triage", text: "Ranked causes with confidence." },
  { icon: "⏱️", title: "Instant",        text: "Answers in under a second." },
  { icon: "🔒", title: "Private",        text: "Nothing leaves the device." },
],
```
- 1–6 cards supported; 3 = one clean row
- Icons: any emoji
- Plain text only (HTML is escaped — safe)

---

## Try it live without editing anything

Open the site → press **F12** → Console → paste:

```js
setBrand({
  preset: "finance",
  content: {
    siteName: "PayLens",
    badge: "Fintech",
    heroLine1: "See where money goes.",
    heroLine2: "Before it's gone.",
    footer: "PayLens · 60 min build"
  },
  features: [
    {icon:"💸", title:"Spend map", text:"Every category, ranked."},
    {icon:"📊", title:"Forecast",  text:"Project your balance 30 days."},
    {icon:"🚨", title:"Alerts",    text:"Warns before you overspend."}
  ]
})
```

To keep it, paste the same object into `js/brand.js`.

---

## Safety

`brand.js` wraps everything in try/catch and skips missing elements —
if it breaks, the original HTML still renders. Your demo can't go blank.
