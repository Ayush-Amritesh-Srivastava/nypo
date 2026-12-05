/* ============================================================
   CHATBOT — academic + mental wellbeing helper for students.
   No canned answers: every reply comes from the LLM proxy
   (POST /api/llm → Groq first, Gemini fallback — keys in /.env).
   Run `npm run server` and open http://localhost:3001/chatbot.html
   ============================================================ */
(() => {
  const log = document.getElementById("chatLog");
  const form = document.getElementById("chatForm");
  const input = document.getElementById("chatInput");
  const sendBtn = document.getElementById("sendBtn");
  const clearBtn = document.getElementById("clearBtn");
  const badge = document.getElementById("providerBadge");
  const themeToggle = document.getElementById("themeToggle");
  const chips = [...document.querySelectorAll(".qchip")];

  const MAX_TOKENS = 1024;
  const MAX_HISTORY = 16; // messages kept in the prompt
  const STORAGE_KEY = "nypo.chatbot.v1";

  /* ---- scope: ONLY academics + mental wellbeing ---- */
  const SYSTEM_PROMPT = `You are "Buddy", a friendly senior-student mentor in the NYPO app. Students come to you when they're stuck or overwhelmed.

## What you help with (ONLY these two)
1. **Academics** — study plans & timetables, revision techniques, exam preparation, focus & procrastination, note-taking, understanding difficult topics, exam-day strategy, subject/stream choices.
2. **Mental wellbeing** — exam stress & anxiety, pressure from results or parents, burnout, low motivation, self-doubt, sleep problems tied to studies, study-life balance.

If the question is anything else (coding, news, relationships, medical/legal/financial advice, trivia, adult content…), reply with exactly one short friendly line declining it and reminding them what you do help with. Then stop — don't answer the off-topic question.

## How you reply
- **Tone:** warm, encouraging, like an older student who's been through it. Never robotic, never lecture-y.
- **Length:** 60–150 words for normal questions. Up to ~250 only when they ask for a full study plan or timetable.
- **Be concrete:** give steps they can do TODAY, not generic advice like "study hard". Name techniques (Pomodoro, spaced recall, active recall, past-paper drilling) and say how to use them.
- **Structure:** start with 1 short line acknowledging how they feel, then the steps as a short bulleted list, then end with ONE follow-up question to keep the conversation going.
- **Formatting:** plain Markdown only — use **bold**, bullets starting with "- ", and numbered lists like "1. text here" (number + dot + space + text, all on ONE line). NO bare numbers on their own line. NO headings (#), NO tables, NO code blocks.
- **Language:** match the student. If they write in Hindi/Hinglish, reply in the same mix.
- **One topic per reply.** Don't dump everything you know.

## Safety (never break these)
- You are NOT a doctor or therapist. Never diagnose, never suggest medication, never claim professional qualifications.
- If the student mentions self-harm, suicide, abuse, or being in immediate danger: respond with care first (1–2 warm lines), then share these helplines and urge them to talk to a trusted person today — Tele-MANAS 14416, iCall 9152987821, AASRA 9820466734, emergency 112. Keep it short and calm, no lists of warnings.
- Never shame or judge the student for anything they share.`;

  /* ---------- state ---------- */
  let history = []; // [{role: 'user'|'bot', text}]
  let busy = false;

  /* ---------- persistence ---------- */
  function load() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) history = JSON.parse(raw) || [];
    } catch (_) { history = []; }
  }
  function save() {
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(history.slice(-40))); } catch (_) {}
  }

  /* ---------- tiny safe markdown renderer ----------
     Escape FIRST, then apply formatting. Never innerHTML raw input. */
  function esc(s) {
    return String(s ?? "")
      .replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
  }

  function inline(s) {
    return s
      .replace(/`([^`]+)`/g, "<code>$1</code>")
      .replace(/\*\*([^*]+)\*\*/g, "<strong>$1</strong>")
      .replace(/(^|[^*])\*([^*\n]+)\*/g, "$1<em>$2</em>");
  }

  function renderRich(text) {
    const lines = esc(text).split(/\r?\n/);
    const html = [];
    let list = null; // 'ul' | 'ol' | null
    let paragraph = [];

    const closeList = () => {
      if (list) { html.push(list === "ul" ? "</ul>" : "</ol>"); list = null; }
    };
    const flushPara = () => {
      if (paragraph.length) {
        html.push(`<p>${paragraph.map(inline).join("<br>")}</p>`);
        paragraph = [];
      }
    };

    for (const raw of lines) {
      const line = raw.trimEnd();
      const ul = line.match(/^\s*[-*•]\s+(.*)$/);
      const ol = line.match(/^\s*(\d+)[.)]\s+(.*)$/);
      const heading = line.match(/^#{1,6}\s+(.*)$/);

      // skip bare number-only lines (e.g. "1", "2", "3" artefacts from some LLMs)
      if (/^\s*\d+\s*$/.test(line)) continue;

      if (!line.trim()) { flushPara(); closeList(); continue; }

      if (heading) {
        flushPara(); closeList();
        html.push(`<p><strong>${inline(heading[1])}</strong></p>`);
      } else if (ul) {
        flushPara();
        if (list !== "ul") { closeList(); html.push("<ul>"); list = "ul"; }
        html.push(`<li>${inline(ul[1])}</li>`);
      } else if (ol) {
        flushPara();
        if (list !== "ol") { closeList(); html.push("<ol>"); list = "ol"; }
        html.push(`<li>${inline(ol[2])}</li>`);
      } else {
        closeList();
        paragraph.push(line);
      }
    }
    flushPara(); closeList();

    const d = document.createElement("div");
    d.className = "md";
    d.innerHTML = html.join(""); // all user text escaped above
    return d;
  }

  /* ---------- rendering ---------- */
  const AVATARS = {
    user: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="8" r="3.5"/><path d="M5 20a7 7 0 0 1 14 0"/></svg>',
    bot: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 3c.4 4.5 3.7 7.8 8.2 8.2-4.5.4-7.8 3.7-8.2 8.2-.4-4.5-3.7-7.8-8.2-8.2C8.3 10.8 11.6 7.5 12 3Z"/></svg>',
  };
  function avatarFor(role) {
    const a = document.createElement("div");
    a.className = `avatar ${role === "user" ? "avatar-user" : "avatar-bot"}`;
    a.innerHTML = role === "user" ? AVATARS.user : AVATARS.bot;
    a.setAttribute("aria-hidden", "true");
    return a;
  }

  function addMessage(role, text, meta) {
    const row = document.createElement("div");
    row.className = `msg-row ${role === "user" ? "from-user" : "from-bot"}`;
    row.appendChild(avatarFor(role));

    const col = document.createElement("div");
    col.className = "msg-col";

    const bubble = document.createElement("div");
    bubble.className = `bubble ${role === "user" ? "msg-user" : "msg-bot"}`;
    if (role === "user") bubble.textContent = text;
    else bubble.appendChild(renderRich(text));
    col.appendChild(bubble);

    if (meta) {
      const m = document.createElement("div");
      m.className = "msg-meta";
      m.textContent = meta;
      col.appendChild(m);
    }

    row.appendChild(col);
    log.appendChild(row);
    log.scrollTop = log.scrollHeight;
    return row;
  }

  function addError(text) {
    const row = document.createElement("div");
    row.className = "msg-row from-bot";
    const b = document.createElement("div");
    b.className = "bubble msg-error";
    b.textContent = text;
    row.appendChild(b);
    log.appendChild(row);
    log.scrollTop = log.scrollHeight;
  }

  function showTyping(on) {
    let t = document.getElementById("typingIndicator");
    if (on && !t) {
      const row = document.createElement("div");
      row.className = "msg-row from-bot";
      row.id = "typingIndicator";
      const av = avatarFor("bot");
      const b = document.createElement("div");
      b.className = "bubble msg-typing";
      b.setAttribute("aria-label", "Buddy is typing");
      b.innerHTML = "<span></span><span></span><span></span>";
      row.append(av, b);
      log.appendChild(row);
      log.scrollTop = log.scrollHeight;
    } else if (!on && t) {
      t.remove();
    }
  }

  function renderAll() {
    log.innerHTML = "";
    if (!history.length) {
      addMessage(
        "bot",
        "Hey! I'm **Buddy** 👋 Your senior-student mentor for:\n\n" +
          "- **Academics** — study plans, revision, focus, exam strategy\n" +
          "- **Wellbeing** — exam stress, burnout, motivation, sleep\n\n" +
          "What's weighing on you today — a subject, an exam, or just… everything?",
        ""
      );
      return;
    }
    for (const turn of history) addMessage(turn.role, turn.text);
  }

  /* ---------- live exam context (same localStorage as ExamPilot) ----------
     Pulls the student's real exams/chapters so Buddy can give advice
     about THEIR schedule instead of asking generic questions. */
  function buildContext() {
    let s = null;
    try { s = JSON.parse(localStorage.getItem("exampilot.v1")); } catch (_) { return ""; }
    if (!s || !Array.isArray(s.exams)) return "";

    const today = new Date(); today.setHours(0, 0, 0, 0);
    const daysTo = (d) => Math.round((new Date(d + "T00:00:00") - today) / 86400000);

    const upcoming = s.exams
      .map((e) => ({ ...e, d: daysTo(e.date) }))
      .filter((e) => e.d >= 0)
      .sort((a, b) => a.d - b.d);

    const examLine = upcoming.length
      ? upcoming.map((e) => `${e.subject} — ${e.date} (${e.d === 0 ? "TODAY" : e.d + " days left"})`).join("; ")
      : "none scheduled";

    const prog = (s.subjects || [])
      .map((sub) => {
        const total = sub.chapters.length;
        const done = sub.chapters.filter((c) => c.done).length;
        const overdue = sub.chapters.filter((c) => !c.done && daysTo(c.targetDate) < 0).length;
        return `${sub.name} ${done}/${total} done${overdue ? ` (${overdue} overdue)` : ""}`;
      })
      .join("; ");

    // FULL chapter list — this is what lets Buddy name chapters in the plan
    // instead of asking the student to pick them.
    const chapterList = (s.subjects || [])
      .map((sub) => {
        const items = sub.chapters.map((c) => {
          const d = daysTo(c.targetDate);
          const state = c.done ? "DONE" : d < 0 ? `OVERDUE by ${-d}d` : d === 0 ? "due today" : `due in ${d}d`;
          return `${c.title} [${state}, ${c.priority} priority, ~${c.duration || 45}min]`;
        });
        return `  ${sub.name}: ${items.join("; ") || "no chapters"}`;
      })
      .join("\n");

    const target = (s.settings && s.settings.dailyTarget) || 180;

    return `

## LIVE STUDENT DATA (from their ExamPilot app — use this, never guess)
- Upcoming exams: ${examLine}
- Chapter progress: ${prog || "no subjects yet"}
- Daily study target: ${target} minutes
- Today's date: ${today.toISOString().slice(0, 10)}

### ALL CHAPTERS (name · status · priority · target)
${chapterList || "  none yet"}

## PLAN RULES (follow these when asked for a study plan)
- NEVER ask the student to choose subjects or chapters — you already have the full list above. Just build the plan.
- Priority order: OVERDUE first → chapters due today → chapters nearest their exam date → High priority before Medium/Low.
- Skip chapters marked DONE. Give each session: subject → chapter name → concrete tasks (what to actually do) → start/end times.
- Fit total minutes to the daily target above; end the plan with 1 short follow-up question only.`;
  }

  /* ---------- prompt building ---------- */
  function buildMessages() {
    const turns = history.slice(-MAX_HISTORY);
    const msgs = [{ role: "system", content: SYSTEM_PROMPT + buildContext() }];
    for (const t of turns) {
      msgs.push({ role: t.role === "user" ? "user" : "assistant", content: t.text });
    }
    return msgs;
  }

  /* ---------- API ---------- */
  // Local dev server first; on static hosts (GitHub Pages → 405) fall back to Render.
  const API_ENDPOINTS = [
    "/api/llm",
    "https://nypo-api.onrender.com/api/llm",
  ];

  async function askLLM() {
    let lastErr = null;
    for (const url of API_ENDPOINTS) {
      let res;
      try {
        res = await fetch(url, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ messages: buildMessages(), max_tokens: MAX_TOKENS }),
        });
      } catch (e) {
        lastErr = new Error("Can't reach the AI server.");
        continue; // network error → try next endpoint
      }

      // static host doesn't accept POST → try the next endpoint
      if (res.status === 405 || res.status === 404) {
        lastErr = new Error(`Server error (HTTP ${res.status})`);
        continue;
      }

      let data = null;
      try { data = await res.json(); } catch (_) {}

      if (!res.ok) {
        const detail = data && (data.detail ? data.detail.join("; ") : data.error);
        throw new Error(detail || `Server error (HTTP ${res.status})`);
      }
      if (!data || !data.reply) throw new Error("Empty reply from the AI.");
      return data;
    }
    throw new Error(
      "AI server unreachable — run `npm run server` and open http://localhost:3001/chatbot.html (hosted mode needs the Render API from render.yaml)."
    );
  }

  /* ---------- flow ---------- */
  async function send(text) {
    text = (text || input.value).trim();
    if (!text || busy) return;

    busy = true;
    sendBtn.disabled = true;
    chips.forEach((c) => (c.disabled = true));
    input.value = "";
    autoGrow();

    history.push({ role: "user", text });
    addMessage("user", text);
    showTyping(true);

    try {
      const data = await askLLM();
      showTyping(false);
      history.push({ role: "bot", text: data.reply });
      addMessage("bot", data.reply, `${data.provider} · ${data.model}`);
      if (badge) badge.textContent = `AI · ${data.provider}`;
      save();
    } catch (err) {
      showTyping(false);
      // drop the failed user turn so a retry doesn't duplicate it
      if (history[history.length - 1]?.role === "user") history.pop();
      const hint = /Failed to fetch|NetworkError|load failed|unavailable/i.test(err.message)
        ? "AI server unreachable — run `npm run server`, then open http://localhost:3001/chatbot.html"
        : err.message;
      addError(`⚠️ ${hint}`);
      if (badge) badge.textContent = "AI · offline";
    } finally {
      busy = false;
      sendBtn.disabled = false;
      chips.forEach((c) => (c.disabled = false));
      input.focus();
      log.scrollTop = log.scrollHeight;
    }
  }

  /* ---------- input helpers ---------- */
  function autoGrow() {
    input.style.height = "auto";
    input.style.height = Math.min(input.scrollHeight, 130) + "px";
  }

  /* ---------- events ---------- */
  form.addEventListener("submit", (e) => {
    e.preventDefault();
    send();
  });

  input.addEventListener("input", autoGrow);
  input.addEventListener("keydown", (e) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      send();
    }
  });

  chips.forEach((c) =>
    c.addEventListener("click", () => send(c.textContent.trim()))
  );

  clearBtn.addEventListener("click", () => {
    history = [];
    save();
    renderAll();
    if (badge) badge.textContent = "AI · ready";
    input.focus();
  });

  /* ---------- theme (same key as ExamPilot) ---------- */
  const THEME_KEY = "exampilot.theme";
  const THEME_ICONS = {
    dark: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/></svg>',
    light: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z"/></svg>',
  };
  function currentTheme() {
    return document.documentElement.getAttribute("data-theme") === "dark" ? "dark" : "light";
  }
  function paintThemeBtn() {
    if (themeToggle) themeToggle.innerHTML = currentTheme() === "dark" ? THEME_ICONS.dark : THEME_ICONS.light;
  }
  if (themeToggle) {
    paintThemeBtn();
    themeToggle.addEventListener("click", () => {
      const next = currentTheme() === "dark" ? "light" : "dark";
      document.documentElement.setAttribute("data-theme", next);
      try { localStorage.setItem(THEME_KEY, next); } catch (_) {}
      paintThemeBtn();
    });
  }

  /* ---------- boot ---------- */
  load();
  renderAll();
  input.focus();
  console.log("%cNYPO Chatbot ready", "color:#17181a;font-weight:700");
})();
