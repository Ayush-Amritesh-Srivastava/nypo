/* ============================================================================
   dev.js — start the server without ever hitting EADDRINUSE.
   Frees the port first, then runs server/index.js.
   Used by:  npm run dev   /   npm run server
   ========================================================================== */
const { execSync, spawn } = require("child_process");
const fs = require("fs");
const path = require("path");

const ROOT = path.join(__dirname, "..");
const ENV_FILE = path.join(ROOT, ".env");

/* ---------- read PORT from .env ---------- */
function readPort() {
  if (fs.existsSync(ENV_FILE)) {
    const m = fs.readFileSync(ENV_FILE, "utf8").match(/^\s*PORT\s*=\s*(\d+)/m);
    if (m) return Number(m[1]);
  }
  return process.env.PORT ? Number(process.env.PORT) : 3001;
}

/* ---------- find PIDs listening on a port (Windows) ---------- */
function listenersOn(port) {
  let out = "";
  try {
    out = execSync("netstat -ano -p tcp", { encoding: "utf8", stdio: ["ignore", "pipe", "ignore"] });
  } catch {
    return [];
  }

  const pids = new Set();
  for (const line of out.split(/\r?\n/)) {
    if (!/LISTENING/i.test(line)) continue;
    const cols = line.trim().split(/\s+/);
    // cols: Proto, Local Address, Foreign Address, State, PID
    if (cols.length < 5) continue;
    const local = cols[1] || "";
    const pid = cols[4] || "";
    if (!new RegExp(`:${port}$`).test(local)) continue;   // exact port, not :30010
    if (/^\d+$/.test(pid)) pids.add(pid);
  }
  return [...pids];
}

/* ---------- only ever kill our own kind: node.exe ---------- */
function isNode(pid) {
  try {
    const out = execSync(`powershell -NoProfile -Command "(Get-Process -Id ${pid} -ErrorAction Stop).ProcessName"`, {
      encoding: "utf8",
      stdio: ["ignore", "pipe", "ignore"],
    }).trim();
    return out.toLowerCase() === "node";
  } catch {
    return false;
  }
}

function freePort(port) {
  const pids = listenersOn(port);
  if (!pids.length) return 0;

  let killed = 0;
  for (const pid of pids) {
    if (!isNode(pid)) {
      console.log(`⚠️  port ${port} is held by non-node PID ${pid} — leaving it alone.`);
      continue;
    }
    try {
      execSync(`taskkill /F /PID ${pid}`, { stdio: ["ignore", "ignore", "ignore"] });
      killed++;
      console.log(`♻️  freed port ${port} (killed stale node PID ${pid})`);
    } catch (e) {
      console.log(`⚠️  could not kill PID ${pid}: ${e.message}`);
    }
  }
  return killed;
}

function waitFree(port, ms = 5000) {
  const end = Date.now() + ms;
  while (Date.now() < end) {
    if (listenersOn(port).length === 0) return true;
    execSync("powershell -NoProfile -Command \"Start-Sleep -Milliseconds 200\"", { stdio: "ignore" });
  }
  return listenersOn(port).length === 0;
}

/* ---------- main ---------- */
const port = readPort();

console.log(`\n⚡ NYPO — preparing port ${port}...`);
freePort(port);

if (!waitFree(port)) {
  console.error(`❌ port ${port} is still busy. Stop that process, or change PORT in .env`);
  process.exit(1);
}

console.log(`✅ port ${port} free — starting server\n`);

const child = spawn(process.execPath, [path.join(ROOT, "server", "index.js")], {
  cwd: ROOT,
  stdio: "inherit",
  env: { ...process.env, PORT: String(port) },
});

const forward = (sig) => () => child.kill(sig);
process.on("SIGINT", forward("SIGINT"));
process.on("SIGTERM", forward("SIGTERM"));

child.on("exit", (code) => process.exit(code ?? 0));
