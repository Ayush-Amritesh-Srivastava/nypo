// ============================================================
//  NYPO — API key loader (server only, never shipped to browser)
//  Reads .env so you can paste keys in ONE place.
// ============================================================
const fs = require("fs");
const path = require("path");

function loadEnv(file = path.join(__dirname, "..", ".env")) {
  if (!fs.existsSync(file)) return 0;

  let count = 0;
  const lines = fs.readFileSync(file, "utf8").split(/\r?\n/);

  for (const line of lines) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith("#")) continue;

    const eq = trimmed.indexOf("=");
    if (eq === -1) continue;

    const key = trimmed.slice(0, eq).trim();
    let value = trimmed.slice(eq + 1).trim();

    // strip surrounding quotes
    if ((value.startsWith('"') && value.endsWith('"')) ||
        (value.startsWith("'") && value.endsWith("'"))) {
      value = value.slice(1, -1);
    }

    // never overwrite a real environment variable
    if (process.env[key] === undefined) {
      process.env[key] = value;
      if (value) count++;      // only count keys you actually pasted
    }
  }
  return count;
}

module.exports = { loadEnv };

// allow `node loadEnv.js` to see what's set (values stay hidden)
if (require.main === module) {
  const n = loadEnv();
  const filled = Object.keys(process.env).filter((k) => k.includes("KEY") || k.includes("TOKEN") || k.includes("URI"));
  console.log(`Loaded ${n} pasted key(s) from .env`);
  filled.forEach((k) => console.log(`  ${k} = ${process.env[k] ? "✅ set" : "⬜ blank"}`));
}
