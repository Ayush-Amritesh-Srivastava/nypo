/* ============================================================
   APP — ExamPilot view rendering + event wiring
   ============================================================ */
(() => {
  const CFG = window.CONFIG;
  const { $, $$, esc, toast, openModal, closeModal, confirm, download, formData, validate } = window.UI;
  const L = window.Logic;

  let state = window.Store.load();
  let view = "dashboard";
  let theme = localStorage.getItem(CFG.THEME_KEY) || "light";
  let tickHandle = null;

  const save = () => window.Store.save(state);

  /* ================= EXAM BRANDING (sidebar / topbar / title) ================= */
  function applyExamBranding() {
    const label = state.settings.examLabel || "CBSE Class XII";
    // session year: year of the next upcoming exam, else current calendar year
    const nx = L.nextExam(state, new Date());
    const year = nx ? String(nx.date).slice(0, 4) : String(new Date().getFullYear());
    const foot = $("#sidebarExamLabel");
    if (foot) foot.innerHTML = `${esc(label)}<br />Session ${esc(year)}`;
    const note = $("#topbarExamLabel");
    if (note) note.textContent = `${label} · ${year}`;
    document.title = `ExamPilot — ${label} countdown`;
  }
  function setExamLabel(label, typeId) {
    if (!label) return;
    state.settings.examLabel = label;
    if (typeId) state.settings.examTypeId = typeId;
    save();
    applyExamBranding();
  }

  /* ================= THEME ================= */
  function applyTheme(t, persist = true) {
    theme = t;
    document.documentElement.setAttribute("data-theme", t);
    if (persist) localStorage.setItem(CFG.THEME_KEY, t);
    const btn = $("#themeToggle");
    if (btn) {
      btn.innerHTML = t === "dark"
        ? `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/></svg><span>Light</span>`
        : `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z"/></svg><span>Dark</span>`;
      btn.setAttribute("aria-label", t === "dark" ? "Switch to light mode" : "Switch to dark mode");
    }
    // re-render so chart-ish bars pick up vars (they already do via CSS, but safe)
    if (persist) render();
  }

  /* ================= COUNTDOWN TICK ================= */
  function tick() {
    const now = new Date();
    // global hero countdown
    const hero = $("#heroCountdown");
    if (hero) {
      const nx = L.nextExam(state, now);
      if (nx) {
        const p = L.countdownParts(nx._dt, now);
        hero.innerHTML = `
          <div class="cd-cell"><span class="cd-num" id="cdDays">${p.days}</span><span class="cd-lab">Days</span></div>
          <div class="cd-cell"><span class="cd-num" id="cdHours">${String(p.hours).padStart(2, "0")}</span><span class="cd-lab">Hours</span></div>
          <div class="cd-cell"><span class="cd-num" id="cdMins">${String(p.minutes).padStart(2, "0")}</span><span class="cd-lab">Mins</span></div>
          <div class="cd-cell"><span class="cd-num cd-sec" id="cdSecs">${String(p.seconds).padStart(2, "0")}</span><span class="cd-lab">Secs</span></div>`;
      } else {
        hero.innerHTML = `<div class="cd-empty">No upcoming exams scheduled</div>`;
      }
    }
    // inline countdowns: elements with data-countdown="<iso-ish key>"
    $$("[data-cd-key]").forEach((el) => {
      const kind = el.dataset.cdKind || "exam";
      const id = el.dataset.cdKey;
      const list = kind === "event" ? L.sortedEvents(state, now) : L.sortedExams(state, now);
      const item = list.find((x) => x.id === id);
      if (!item || !item._dt) { el.textContent = "—"; return; }
      const p = L.countdownParts(item._dt, now);
      el.textContent = p.past ? "Completed" : L.formatCountdown(p);
      el.classList.toggle("cd-past", p.past);
    });
    // hero exam meta swap when next exam changes — cheap check
    const nx = L.nextExam(state, now);
    const heroCard = document.querySelector(".hero-card");
    const wantId = nx ? nx.id : "";
    if (heroCard && heroCard.dataset.nx !== wantId) renderDashboard();
  }

  function startTick() {
    if (tickHandle) clearInterval(tickHandle);
    tick();
    tickHandle = setInterval(tick, 1000);
  }

  /* ================= SHARED FRAGMENTS ================= */
  const ICON_PATHS = {
    dashboard: '<rect x="3" y="3" width="7" height="7" rx="1.6"/><rect x="14" y="3" width="7" height="7" rx="1.6"/><rect x="3" y="14" width="7" height="7" rx="1.6"/><rect x="14" y="14" width="7" height="7" rx="1.6"/>',
    calendar: '<rect x="3" y="4.5" width="18" height="16" rx="2"/><path d="M16 2.5v4M8 2.5v4M3 9.5h18"/>',
    calendarPlus: '<rect x="3" y="4.5" width="18" height="16" rx="2"/><path d="M16 2.5v4M8 2.5v4M3 9.5h18"/><path d="M12 13v5M9.5 15.5h5"/>',
    flag: '<path d="M5 21V3"/><path d="M5 4h13l-2.6 4L18 12H5"/>',
    book: '<rect x="4" y="3" width="16" height="18" rx="2"/><path d="M8 7.5h8M8 11.5h8M8 15.5h5"/>',
    check: '<circle cx="12" cy="12" r="9"/><path d="m8 12 2.5 2.5L16 9.5"/>',
    chart: '<path d="M3 20h18"/><path d="M6 20v-6M11 20V8M16 20v-9M21 20V5"/>',
    sliders: '<path d="M4 8h9M17 8h3M4 16h3M11 16h9"/><circle cx="15" cy="8" r="2"/><circle cx="9" cy="16" r="2"/>',
    chat: '<path d="M21 11.5a8.4 8.4 0 0 1-9 8.4 9.2 9.2 0 0 1-4-1L3 21l1.1-4.2A8.4 8.4 0 0 1 12 3a8.4 8.4 0 0 1 9 8.5Z"/>',
    edit: '<path d="M12 20h9"/><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4Z"/>',
    trash: '<path d="M3 6h18"/><path d="M8 6V4h8v2"/><path d="M19 6l-1 14H6L5 6"/><path d="M10 11v5M14 11v5"/>',
    download: '<path d="M12 3v12"/><path d="m7 10 5 5 5-5"/><path d="M4 21h16"/>',
    plus: '<path d="M12 5v14M5 12h14"/>',
    warning: '<path d="M12 9v4M12 17h.01"/><path d="M10.3 3.8 2.6 17a2 2 0 0 0 1.7 3h15.4a2 2 0 0 0 1.7-3L13.7 3.8a2 2 0 0 0-3.4 0Z"/>',
    inbox: '<path d="M4 13h4l1.5 3h5L16 13h4"/><path d="M5 5h14l1 8v5H4v-5Z"/>',
    spark: '<path d="M12 3c.4 4.5 3.7 7.8 8.2 8.2-4.5.4-7.8 3.7-8.2 8.2-.4-4.5-3.7-7.8-8.2-8.2C8.3 10.8 11.6 7.5 12 3Z"/>',
  };

  function icon(name, cls = "ico") {
    return `<svg class="${cls}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICON_PATHS[name] || ""}</svg>`;
  }

  const prioChip = (p) =>
    `<span class="chip chip-${p === "High" ? "danger" : p === "Medium" ? "warn" : "muted"}">${esc(p)}</span>`;

  function progressbar(pct, cls = "") {
    return `<div class="pbar ${cls}"><div class="pbar-fill" style="width:${Math.max(0, Math.min(100, pct))}%"></div></div>`;
  }

  function eventTypeInfo(t) {
    return CFG.EVENT_TYPES.find((x) => x.value === t) || { label: "Event", cls: "t-slate" };
  }

  function emptyState(title, sub, actionHtml = "") {
    return `<div class="empty"><div class="empty-icon">${icon("inbox")}</div><h4>${esc(title)}</h4><p>${esc(sub)}</p>${actionHtml}</div>`;
  }

  /* ================= DASHBOARD ================= */
  function renderDashboard() {
    const now = new Date();
    const stats = L.overallStats(state, now);
    const nx = stats.nextExam;
    const plan = L.todayPlan(state, now);
    const mins = L.planMinutes(plan);
    const target = Number(state.settings.dailyTarget) || CFG.DAILY_TARGET_DEFAULT;
    const warns = L.warnings(state, now);
    const tl = L.timeline(state, now, 5);
    const todayLabel = now.toLocaleDateString(undefined, { weekday: "long", day: "numeric", month: "long" });

    const hero = nx ? `
      <div class="hero-main">
        <div class="hero-top">
          <span class="hero-eyebrow"><span class="live-dot"></span> Next exam</span>
          <span class="hero-cat">${esc(nx.category || "Exam")}</span>
        </div>
        <h2 id="heroSubject" class="hero-subject">${esc(nx.subject)}</h2>
        <p class="hero-meta">${esc(L.fmtDate(nx.date))} · ${esc(nx.time || "—")}${nx.duration ? ` · ${esc(nx.duration)}` : ""}</p>
        <div class="cd-row" id="heroCountdown"></div>
        ${nx.notes ? `<p class="hero-note">${esc(nx.notes)}</p>` : ""}
        <div class="hero-actions">
          <button class="btn btn-primary" data-action="go" data-view="exams">All exams</button>
          <button class="btn btn-ghost" data-action="go" data-view="today">Today's plan</button>
        </div>
      </div>
      <div class="hero-ring">
        <div class="ring" style="--pct:${stats.syllabusPct}"><div class="ring-inner"><strong>${stats.syllabusPct}%</strong><span>Syllabus</span></div></div>
      </div>`
      : `<div class="hero-main">
          <div class="hero-top"><span class="hero-eyebrow"><span class="live-dot"></span> Next exam</span></div>
          <h2 class="hero-subject">No exams yet</h2>
          <p class="hero-meta">Add your board exams to start the countdown.</p>
          <div class="hero-actions"><button class="btn btn-primary" data-action="add-exam">Add exam</button></div>
        </div>`;

    const stat = (label, value, hint = "") =>
      `<div class="stat-card"><div class="stat-value">${esc(value)}</div><div class="stat-label">${esc(label)}</div>${hint ? `<div class="stat-hint">${esc(hint)}</div>` : ""}</div>`;

    const planHtml = plan.length ? plan.slice(0, 4).map((t) => `
      <div class="task-row">
        <button class="check" data-action="complete-chapter" data-sub="${t.subjectId}" data-ch="${t.chapterId}" aria-label="Mark done">✓</button>
        <div class="task-info">
          <div class="task-title">${esc(t.title)}</div>
          <div class="task-meta"><span class="subject-tag">${esc(t.subject)}</span> ${prioChip(t.priority)} <span class="dot">·</span> ${t.duration} min <span class="dot">·</span> ${esc(t.reasons[0])}</div>
        </div>
        <span class="score" title="priority score">${t.score}</span>
      </div>`).join("")
      : emptyState("All caught up", "No pending chapters. Add chapters in the Study Planner.", `<button class="btn btn-soft" data-action="go" data-view="planner">Open planner</button>`);

    const tlHtml = tl.length ? tl.map((it) => `
      <div class="tl-row">
        <div class="tl-date"><strong>${esc(L.fmtDateShort(it.date))}</strong><span>${esc(it.time || "")}</span></div>
        <div class="tl-dot ${it.kind === "exam" ? "dot-exam" : "dot-event"}"></div>
        <div class="tl-body"><div class="tl-title">${esc(it.title)}</div><div class="tl-sub">${esc(it.sub)}</div></div>
      </div>`).join("")
      : emptyState("Nothing scheduled", "Add exams or important dates to see your timeline.");

    const warnHtml = warns.length ? `
      <div class="card warn-card">
        <div class="card-head"><h3>${icon("warning")} Smart warnings</h3><span class="badge badge-warn">${warns.length}</span></div>
        <ul class="warn-list">${warns.slice(0, 5).map((w) => `<li class="warn-item warn-${w.type}">${esc(w.text)}</li>`).join("")}</ul>
      </div>` : "";

    $("#panel-dashboard").innerHTML = `
      <div class="page-head">
        <div>
          <span class="eyebrow">Overview</span>
          <h2>Study overview</h2>
          <p class="sub">${esc(todayLabel)} · Your next exam, daily focus and preparation at a glance.</p>
        </div>
        <div class="btn-row">
          <button class="btn btn-ghost" data-action="add-event">${icon("flag")} Add date</button>
          <button class="btn btn-primary" data-action="add-exam">${icon("calendarPlus")} Add exam</button>
        </div>
      </div>

      <div class="grid-2 grid-hero">
        <div class="card hero-card" data-nx="${nx ? nx.id : ""}">${hero}</div>
        <div class="card today-card">
          <div class="card-head">
            <h3>${icon("check")} Today's study target</h3>
            <span class="badge ${mins > target ? "badge-warn" : "badge-soft"}">${mins} / ${target} min</span>
          </div>
          ${progressbar(target ? Math.round((mins / target) * 100) : 0, mins > target ? "over" : "")}
          <div class="task-list">${planHtml}</div>
          <button class="btn btn-soft full" data-action="go" data-view="today">Open today's plan</button>
        </div>
      </div>

      <div class="stat-grid">
        ${stat("Total exams", stats.totalExams, "scheduled")}
        ${stat("Completed exams", stats.completedExams, "finished")}
        ${stat("Pending chapters", stats.pendingChapters, "left to cover")}
        ${stat("Syllabus complete", stats.syllabusPct + "%", "overall")}
        ${stat("Avg readiness", stats.avgReadiness + "%", "weighted score")}
      </div>

      ${warnHtml}

      <div class="grid-2">
        <div class="card">
          <div class="card-head"><h3>${icon("calendar")} Upcoming timeline</h3><button class="btn btn-ghost btn-sm" data-action="go" data-view="dates">All dates</button></div>
          <div class="timeline">${tlHtml}</div>
        </div>
        <div class="card">
          <div class="card-head"><h3>${icon("spark")} Quick actions</h3></div>
          <div class="qa-grid">
            <button class="qa" data-action="add-exam"><span class="qa-ico">${icon("calendarPlus")}</span><span class="qa-text"><strong>Add exam</strong><small>Board timetable</small></span></button>
            <button class="qa" data-action="add-event"><span class="qa-ico">${icon("flag")}</span><span class="qa-text"><strong>Add date</strong><small>Practicals &amp; results</small></span></button>
            <button class="qa" data-action="add-chapter"><span class="qa-ico">${icon("book")}</span><span class="qa-text"><strong>Add chapter</strong><small>Track syllabus</small></span></button>
            <button class="qa" data-action="go" data-view="today"><span class="qa-ico">${icon("check")}</span><span class="qa-text"><strong>Open today</strong><small>Your focus list</small></span></button>
          </div>
        </div>
      </div>`;
    tick();
  }

  /* ================= EXAMS ================= */
  function renderExams() {
    const now = new Date();
    const exams = L.sortedExams(state, now);
    const rows = exams.map((e) => {
      const p = e._cd;
      return `
      <div class="exam-row ${e._past ? "past" : ""}">
        <div class="exam-when">
          <strong>${esc(L.fmtDate(e.date))}</strong>
          <span>${esc(e.time || "—")}${e.duration ? ` · ${esc(e.duration)}` : ""}</span>
        </div>
        <div class="exam-main">
          <div class="exam-title">${esc(e.subject)} ${e.demo ? `<span class="chip chip-demo" title="Sample date — not an official board date">demo</span>` : ""}</div>
          <div class="exam-meta">${e.board ? `<span class="chip chip-board">${esc(e.board)}</span>` : ""}<span class="chip chip-cat">${esc(e.category || "Exam")}</span>${e.notes ? `<span class="exam-notes">${esc(e.notes)}</span>` : ""}</div>
        </div>
        <div class="exam-cd" data-cd-key="${e.id}" data-cd-kind="exam">${p && !p.past ? L.formatCountdown(p) : "Completed"}</div>
        <div class="row-actions">
          <button class="icon-btn" data-action="edit-exam" data-id="${e.id}" aria-label="Edit">${icon("edit")}</button>
          <button class="icon-btn danger" data-action="del-exam" data-id="${e.id}" aria-label="Delete">${icon("trash")}</button>
        </div>
      </div>`;
    }).join("");

    $("#panel-exams").innerHTML = `
      <div class="page-head">
        <div><span class="eyebrow">Timetable</span><h2>My Exams</h2><p class="sub">${exams.length} exam${exams.length === 1 ? "" : "s"} · sorted by date</p></div>
        <div class="btn-row">
          <button class="btn btn-ghost" data-action="board-preset">Board presets</button>
          <button class="btn btn-ghost" data-action="export-ics" data-kind="exam">${icon("download")} Export</button>
          <button class="btn btn-primary" data-action="add-exam">${icon("plus")} Add exam</button>
        </div>
      </div>
      ${exams.length ? `<div class="card list-card">${rows}</div>`
        : emptyState("No exams yet", "Add your exams manually or load a board preset — CBSE X/XII, ICSE, or your own board by name.",
          `<div class="btn-row center"><button class="btn btn-primary" data-action="board-preset">Choose board</button><button class="btn btn-soft" data-action="add-exam">Add exam</button></div>`)}
      <p class="footnote">Dates marked <span class="chip chip-demo">demo</span> are editable samples — always verify against your official board timetable.</p>`;
  }

  /* ================= IMPORTANT DATES ================= */
  function renderDates() {
    const now = new Date();
    const events = L.sortedEvents(state, now);
    const rows = events.map((ev) => {
      const info = eventTypeInfo(ev.type);
      const days = ev._dt && !ev._past ? L.daysUntil(ev._dt, now) : null;
      const soon = days !== null && days <= 7;
      return `
      <div class="exam-row ${ev._past ? "past" : ""} ${soon ? "soon" : ""}">
        <div class="exam-when">
          <strong>${esc(L.fmtDate(ev.date))}</strong>
          <span>${esc(ev.time || "All day")}</span>
        </div>
        <div class="exam-main">
          <div class="exam-title">${esc(ev.title)} ${soon ? `<span class="chip chip-soon">in ${days}d</span>` : ""}</div>
          <div class="exam-meta"><span class="chip ${info.cls}">${esc(info.label)}</span>${ev.description ? `<span class="exam-notes">${esc(ev.description)}</span>` : ""}</div>
        </div>
        <div class="exam-cd" data-cd-key="${ev.id}" data-cd-kind="event">${ev._cd && !ev._cd.past ? L.formatCountdown(ev._cd) : "—"}</div>
        <div class="row-actions">
          <button class="icon-btn" data-action="edit-event" data-id="${ev.id}" aria-label="Edit">${icon("edit")}</button>
          <button class="icon-btn danger" data-action="del-event" data-id="${ev.id}" aria-label="Delete">${icon("trash")}</button>
        </div>
      </div>`;
    }).join("");

    $("#panel-dates").innerHTML = `
      <div class="page-head">
        <div><span class="eyebrow">Milestones</span><h2>Important Dates</h2><p class="sub">Practicals, admit cards, pre-boards, projects &amp; results</p></div>
        <div class="btn-row">
          <button class="btn btn-ghost" data-action="export-ics" data-kind="event">${icon("download")} Export</button>
          <button class="btn btn-primary" data-action="add-event">${icon("plus")} Add date</button>
        </div>
      </div>
      <div class="type-legend">${CFG.EVENT_TYPES.map((t) => `<span class="chip ${t.cls}">${esc(t.label)}</span>`).join("")}</div>
      ${events.length ? `<div class="card list-card">${rows}</div>`
        : emptyState("No important dates", "Track practicals, admit cards, pre-boards and results.", `<button class="btn btn-primary" data-action="add-event">Add date</button>`)}`;
  }

  /* ================= STUDY PLANNER ================= */
  function renderPlanner() {
    const now = new Date();
    const subs = L.subjectStats(state, now);

    const cards = subs.map((s) => {
      const chapters = [...s.chapters].sort((a, b) => {
        if (a.done !== b.done) return a.done ? 1 : -1;
        return String(a.targetDate || "9999").localeCompare(String(b.targetDate || "9999"));
      });
      const chHtml = chapters.length ? chapters.map((c) => {
        const overdue = !c.done && c.targetDate && L.startOfDay(new Date(c.targetDate + "T00:00")) < L.startOfDay(now);
        return `
        <div class="ch-row ${c.done ? "done" : ""} ${overdue ? "overdue" : ""}">
          <button class="check ${c.done ? "on" : ""}" data-action="toggle-chapter" data-sub="${s.id}" data-ch="${c.id}" aria-label="Toggle">${c.done ? "✓" : ""}</button>
          <div class="ch-info">
            <div class="ch-title">${esc(c.title)}</div>
            <div class="ch-meta">${c.targetDate ? `target ${esc(L.fmtDateShort(c.targetDate))}${overdue ? " · overdue" : ""}` : "no target"} · ${c.duration} min</div>
          </div>
          ${prioChip(c.priority)}
          <div class="row-actions">
            <button class="icon-btn" data-action="edit-chapter" data-sub="${s.id}" data-ch="${c.id}" aria-label="Edit">${icon("edit")}</button>
            <button class="icon-btn danger" data-action="del-chapter" data-sub="${s.id}" data-ch="${c.id}" aria-label="Delete">${icon("trash")}</button>
          </div>
        </div>`;
      }).join("") : `<div class="ch-empty">No chapters yet — add topics to track progress.</div>`;

      return `
      <div class="card subject-card">
        <div class="subject-head">
          <div>
            <h3>${esc(s.name)}</h3>
            <p class="sub">${s.done}/${s.total} chapters${s.exam ? ` · exam ${esc(L.fmtDate(s.exam.date))}` : " · no exam linked"}</p>
          </div>
          <div class="subject-nums">
            <div class="ring ring-sm" style="--pct:${s.pct}"><div class="ring-inner"><strong>${s.pct}%</strong></div></div>
            <button class="icon-btn" data-action="edit-subject" data-sub="${s.id}" aria-label="Rename subject">${icon("edit")}</button>
            <button class="icon-btn danger" data-action="del-subject" data-sub="${s.id}" aria-label="Delete subject">${icon("trash")}</button>
          </div>
        </div>
        ${progressbar(s.pct)}
        <div class="subject-stats">
          <span>Done <strong>${s.done}</strong></span>
          <span>Pending <strong>${s.pending}</strong></span>
          <span>Readiness <strong>${s.readiness}%</strong></span>
        </div>
        <div class="ch-list">${chHtml}</div>
        <button class="btn btn-soft full" data-action="add-chapter" data-sub="${s.id}">+ Add chapter</button>
      </div>`;
    }).join("");

    $("#panel-planner").innerHTML = `
      <div class="page-head">
        <div><span class="eyebrow">Curriculum</span><h2>Study Planner</h2><p class="sub">Subject-wise chapters, targets and progress</p></div>
        <div class="btn-row">
          <button class="btn btn-ghost" data-action="add-subject">${icon("plus")} Subject</button>
          <button class="btn btn-primary" data-action="add-chapter">${icon("plus")} Chapter</button>
        </div>
      </div>
      ${subs.length ? `<div class="grid-2">${cards}</div>`
        : emptyState("No subjects yet", "Add a subject, then break it into chapters.", `<button class="btn btn-primary" data-action="add-subject">Add subject</button>`)}`;
  }

  /* ================= TODAY ================= */
  function renderToday() {
    const now = new Date();
    const plan = L.todayPlan(state, now);
    const mins = L.planMinutes(plan);
    const target = Number(state.settings.dailyTarget) || CFG.DAILY_TARGET_DEFAULT;

    const items = plan.map((t) => `
      <div class="task-row big">
        <span class="rank">${t.rank}</span>
        <button class="check" data-action="complete-chapter" data-sub="${t.subjectId}" data-ch="${t.chapterId}" aria-label="Mark done">✓</button>
        <div class="task-info">
          <div class="task-title">${esc(t.title)}</div>
          <div class="task-meta"><span class="subject-tag">${esc(t.subject)}</span> ${prioChip(t.priority)} <span class="dot">·</span> ${t.duration} min <span class="dot">·</span> target ${esc(L.fmtDateShort(t.targetDate))}</div>
          <div class="task-reason">“Study ${esc(t.title)} today — ${esc(t.reasons.join(", "))}.”</div>
        </div>
        <span class="score">${t.score}</span>
      </div>`).join("");

    $("#panel-today").innerHTML = `
      <div class="page-head">
        <div><span class="eyebrow">Focus</span><h2>Today's focus</h2><p class="sub">${now.toLocaleDateString(undefined, { weekday: "long", day: "numeric", month: "long" })} · rule-based recommendations</p></div>
        <div class="btn-row"><button class="btn btn-primary" data-action="complete-all-today">${icon("check")} Mark all done</button></div>
      </div>
      <div class="stat-grid three">
        <div class="stat-card"><div class="stat-value">${plan.length}</div><div class="stat-label">Recommended tasks</div></div>
        <div class="stat-card"><div class="stat-value">${mins}</div><div class="stat-label">Minutes planned</div></div>
        <div class="stat-card"><div class="stat-value">${target}</div><div class="stat-label">Min daily target</div></div>
      </div>
      <div class="card">
        <div class="card-head"><h3>${icon("check")} Recommended study list</h3><span class="badge badge-soft">${plan.length} task${plan.length === 1 ? "" : "s"}</span></div>
        ${plan.length ? `<div class="task-list">${items}</div>`
          : emptyState("Nothing pending", "Every tracked chapter is complete. Add more chapters in the planner.", `<button class="btn btn-primary" data-action="go" data-view="planner">Open planner</button>`)}
        <p class="footnote">Scoring rules: ${CFG.SCORE_RULES.map((r) => `+${r.points} ${esc(r.label)}`).join(" · ")} — transparent, no random picks.</p>
      </div>`;
  }

  /* ================= PROGRESS & READINESS ================= */
  function renderProgress() {
    const now = new Date();
    const stats = L.overallStats(state, now);
    const subs = stats.subjectRows;
    const attention = subs.filter((s) => s.total > 0 && s.readiness < 50);
    const bars = subs.filter((s) => s.total > 0).map((s) => `
      <div class="bar-row">
        <div class="bar-label">${esc(s.name)}<span>${s.pct}%</span></div>
        ${progressbar(s.pct)}
        <div class="bar-sub">readiness ${s.readiness}% · ${s.done}/${s.total} chapters${s.exam && !s.exam._past ? ` · exam in ${L.daysUntil(s.exam._dt, now)}d` : ""}</div>
      </div>`).join("");

    const cards = subs.map((s) => `
      <div class="card ready-card">
        <div class="ready-head">
          <h3>${esc(s.name)}</h3>
          <div class="ring ring-sm" style="--pct:${s.readiness}"><div class="ring-inner"><strong>${s.readiness}%</strong></div></div>
        </div>
        <div class="ready-factors">
          <div><span>Chapter completion</span><strong>${s.pct}%</strong></div>
          <div><span>Chapters done</span><strong>${s.done}/${s.total}</strong></div>
          <div><span>Exam</span><strong>${s.exam && !s.exam._past ? L.daysUntil(s.exam._dt, now) + "d" : "—"}</strong></div>
        </div>
        ${s.total === 0 ? `<p class="sub">No chapters tracked yet — readiness shows once you add topics.</p>` : ""}
        ${s.readiness < 50 && s.total > 0 ? `<span class="chip chip-danger">needs attention</span>` : `<span class="chip chip-ok">on track</span>`}
      </div>`).join("");

    $("#panel-progress").innerHTML = `
      <div class="page-head">
        <div><span class="eyebrow">Analytics</span><h2>Progress &amp; Readiness</h2><p class="sub">Readiness = chapter completion × 0.70 + target timeliness × 0.30</p></div>
      </div>
      <div class="stat-grid">
        <div class="stat-card"><div class="stat-value">${stats.avgReadiness}%</div><div class="stat-label">Overall preparation</div></div>
        <div class="stat-card"><div class="stat-value">${stats.syllabusPct}%</div><div class="stat-label">Syllabus complete</div></div>
        <div class="stat-card"><div class="stat-value">${stats.completedChapters}/${stats.totalChapters}</div><div class="stat-label">Chapters done</div></div>
        <div class="stat-card"><div class="stat-value">${stats.completedExams}/${stats.totalExams}</div><div class="stat-label">Exams completed</div></div>
        <div class="stat-card"><div class="stat-value">${attention.length}</div><div class="stat-label">Subjects to focus</div></div>
      </div>
      <div class="grid-2">
        <div class="card">
          <div class="card-head"><h3>${icon("chart")} Subject completion</h3></div>
          ${subs.filter((s) => s.total > 0).length ? bars : `<p class="sub">No chapters tracked yet.</p>`}
        </div>
        <div class="card">
          <div class="card-head"><h3>${icon("warning")} Needs attention</h3></div>
          ${attention.length ? `<ul class="warn-list">${attention.map((s) => `<li class="warn-item warn-warn">${esc(s.name)} — ${s.readiness}% readiness, ${s.pct}% chapters done.</li>`).join("")}</ul>`
            : `<p class="sub">No low-preparation subjects right now.</p>`}
          <p class="footnote">Scores reflect only tracked chapters and target dates — no predicted marks.</p>
        </div>
      </div>
      <div class="grid-2">${cards}</div>`;
  }

  /* ================= SETTINGS ================= */
  function renderSettings() {
    $("#panel-settings").innerHTML = `
      <div class="page-head"><div><span class="eyebrow">Preferences</span><h2>Settings</h2><p class="sub">Appearance, study preferences &amp; data</p></div></div>
      <div class="grid-2">
        <div class="card">
          <div class="card-head"><h3>${icon("spark")} Appearance</h3></div>
          <p class="sub">Light mode is the default. Your choice is saved and restored on refresh.</p>
          <div class="btn-row" style="margin-top:14px">
            <button class="btn ${theme === "light" ? "btn-primary" : "btn-soft"}" data-action="set-theme" data-theme="light">Light</button>
            <button class="btn ${theme === "dark" ? "btn-primary" : "btn-soft"}" data-action="set-theme" data-theme="dark">Dark</button>
          </div>
        </div>
        <div class="card">
          <div class="card-head"><h3>${icon("sliders")} Study preferences</h3></div>
          <form id="prefsForm" class="stack-form">
            <label class="field"><span class="field-label">Daily study target (minutes)</span>
              <input type="number" name="dailyTarget" min="15" max="720" step="15" value="${Number(state.settings.dailyTarget) || CFG.DAILY_TARGET_DEFAULT}" required>
            </label>
            <button class="btn btn-primary" type="submit">Save preferences</button>
          </form>
        </div>
        <div class="card">
          <div class="card-head"><h3>${icon("download")} Calendar export</h3></div>
          <p class="sub">Download exams or important dates as a standard .ics file — opens in Google/Apple/Outlook calendars.</p>
          <div class="btn-row" style="margin-top:14px">
            <button class="btn btn-soft" data-action="export-ics" data-kind="exam">Exams .ics</button>
            <button class="btn btn-soft" data-action="export-ics" data-kind="event">Dates .ics</button>
          </div>
        </div>
        <div class="card danger-zone">
          <div class="card-head"><h3>${icon("warning")} Data</h3></div>
          <p class="sub">Everything lives in your browser's localStorage. Resetting replaces data with the labelled demo set.</p>
          <div class="btn-row" style="margin-top:14px">
            <button class="btn btn-soft" data-action="reset-demo">Reset to demo data</button>
            <button class="btn btn-danger" data-action="clear-data">Delete all data</button>
          </div>
        </div>
      </div>`;
  }

  /* ================= RENDER / NAV ================= */
  const VIEWS = {
    dashboard: { render: renderDashboard, title: "Dashboard", icon: "dashboard" },
    exams: { render: renderExams, title: "My Exams", icon: "calendar" },
    dates: { render: renderDates, title: "Important Dates", icon: "flag" },
    planner: { render: renderPlanner, title: "Study Planner", icon: "book" },
    today: { render: renderToday, title: "Today", icon: "check" },
    progress: { render: renderProgress, title: "Progress", icon: "chart" },
    settings: { render: renderSettings, title: "Settings", icon: "sliders" },
  };

  function render() {
    const v = VIEWS[view] || VIEWS.dashboard;
    v.render();
    $$(".nav-item").forEach((b) => b.classList.toggle("active", b.dataset.view === view));
    $("#pageTitle").textContent = v.title;
    applyExamBranding();
    tick();
  }

  function go(v) {
    if (!VIEWS[v]) v = "dashboard";
    view = v;
    $$(".view-panel").forEach((p) => { p.hidden = p.dataset.panel !== v; });
    render();
    window.scrollTo({ top: 0, behavior: "smooth" });
    document.body.classList.remove("nav-open");
  }

  /* ================= FORMS / MODALS ================= */
  function examForm(ex = null) {
    const cats = CFG.EXAM_CATEGORIES.map((c) => `<option ${ex && ex.category === c ? "selected" : ""}>${esc(c)}</option>`).join("");
    const curType = ex
      ? (ex.examType || (ex.board && (CFG.EXAM_TYPES.find((t) => t.board === ex.board) || {}).id) || "other")
      : "cbse-12";
    const typeOpts = CFG.EXAM_TYPES.map((t) => `<option value="${t.id}" ${t.id === curType ? "selected" : ""}>${esc(t.label)}</option>`).join("");
    const subjectsFor = (id) => {
      const t = CFG.EXAM_TYPES.find((x) => x.id === id);
      return [...new Set([...(t ? t.subjects : []), ...state.exams.map((e) => e.subject)])];
    };
    openModal({
      title: ex ? "Edit exam" : "Add exam",
      body: `
        <label class="field"><span class="field-label">Exam *</span>
          <select name="examType" id="examTypeSelect">${typeOpts}</select>
        </label>
        <label class="field"><span class="field-label">Subject / paper *</span>
          <input name="subject" list="subjList" required value="${esc(ex ? ex.subject : "")}" placeholder="e.g. Physics, JEE Main — Session 1, NEET UG">
          <datalist id="subjList">${subjectsFor(curType).map((s) => `<option value="${esc(s)}"></option>`).join("")}</datalist>
        </label>
        <div class="field-row">
          <label class="field"><span class="field-label">Exam date *</span><input type="date" name="date" required value="${esc(ex ? ex.date : "")}"></label>
          <label class="field"><span class="field-label">Start time *</span><input type="time" name="time" required value="${esc(ex ? ex.time : "09:30")}"></label>
        </div>
        <div class="field-row">
          <label class="field"><span class="field-label">Duration</span><input name="duration" value="${esc(ex ? ex.duration || "" : "")}" placeholder="e.g. 3 hrs"></label>
          <label class="field"><span class="field-label">Category</span><select name="category">${cats}</select></label>
        </div>
        <label class="field"><span class="field-label">Board / class</span>
          <input name="board" id="boardInput" list="boardList2" value="${esc(ex ? ex.board || "" : "")}" placeholder="Auto-filled from exam — editable">
          <datalist id="boardList2">${[...new Set([...CFG.EXAM_TYPES.map((p) => p.board).filter(Boolean), ...state.exams.map((e2) => e2.board).filter(Boolean)])].map((b) => `<option value="${esc(b)}"></option>`).join("")}</datalist>
        </label>
        <label class="field"><span class="field-label">Notes</span><textarea name="notes" rows="2" placeholder="Hall ticket no., reporting time…">${esc(ex ? ex.notes || "" : "")}</textarea></label>`,
      onSubmit(form) {
        if (!validate(form)) return;
        const d = formData(form);
        const t = CFG.EXAM_TYPES.find((x) => x.id === d.examType);
        if (t && t.board && !d.board) d.board = t.board;
        if (ex) Object.assign(ex, d);
        else state.exams.push({ id: window.Store.uid(), ...d, demo: false });
        const boardNameFallback = () => state.settings.examLabel;
        const label = d.examType === "other"
          ? (d.board || boardNameFallback())
          : ((t && t.label) || d.board || state.settings.examLabel);
        setExamLabel(label, d.examType);
        save(); closeModal(); render();
        toast(ex ? "Exam updated" : "Exam added", "ok");
      },
    });

    // exam-type change → refresh subject suggestions + board label
    const sel = document.querySelector("#examTypeSelect");
    if (sel) sel.addEventListener("change", () => {
      const t = CFG.EXAM_TYPES.find((x) => x.id === sel.value) || { subjects: [] };
      const dl = document.querySelector("#subjList");
      if (dl) dl.innerHTML = subjectsFor(sel.value).map((s) => `<option value="${esc(s)}"></option>`).join("");
      const board = document.querySelector("#boardInput");
      if (board && !board.dataset.touched) board.value = t.board || "";
      const subj = document.querySelector("input[name=subject]");
      if (subj) subj.placeholder = t.subjects.length ? `e.g. ${t.subjects[0]}` : "Type your subject / paper";
    });
    const boardInput = document.querySelector("#boardInput");
    if (boardInput) boardInput.addEventListener("input", () => { boardInput.dataset.touched = "1"; });
  }

  /* ---- board presets: pick a board → review rows → add ---- */
  function boardPresetPicker() {
    const cards = CFG.BOARD_PRESETS.map((p, i) => `
      <button type="button" class="preset-card" data-action="pick-board" data-i="${i}">
        <strong>${esc(p.label)}</strong>
        <span>${esc(p.blurb || `${p.subjects.length} subjects`)}</span>
      </button>`).join("");
    const known = [...new Set([...CFG.BOARD_PRESETS.map((p) => p.label), ...state.exams.map((e) => e.board).filter(Boolean)])];
    openModal({
      title: "Add board exams",
      body: `
        <p class="sub">Pick an exam — CBSE X/XI/XII, ICSE, ISC, JEE or NEET — or type your own board/class name to add its exams manually.</p>
        <div class="preset-cards">${cards}</div>
        <label class="field"><span class="field-label">Other board / class</span>
          <input name="customBoard" list="boardNames" placeholder="e.g. UP Board Class XII, IB, NIOS, State Board Class X">
          <datalist id="boardNames">${known.map((b) => `<option value="${esc(b)}"></option>`).join("")}</datalist>
        </label>`,
      submitLabel: "Continue",
      onSubmit(form) {
        const name = formData(form).customBoard;
        if (name) customBoardForm(name);
        else toast("Pick a preset above or type your board name", "err");
      },
    });
  }

  function presetRowsModal(preset) {
    const rows = preset.subjects.map((p, i) => `
      <label class="preset-row">
        <input type="checkbox" name="sub_${i}" value="${esc(p.subject)}" checked>
        <span class="preset-name">${esc(p.subject)}</span>
        <input type="date" name="date_${i}" value="${p.date}">
        <input type="time" name="time_${i}" value="${p.time}">
      </label>`).join("");
    openModal({
      wide: true,
      title: preset.label,
      body: `
        <p class="sub">Select subjects and edit the sample dates below. <strong>These are demo dates, not official ${esc(preset.label)} dates</strong> — replace them with your board timetable.</p>
        <div class="preset-head"><span>Subject</span><span>Date</span><span>Time</span></div>
        ${rows}`,
      submitLabel: "Add selected",
      onSubmit(form) {
        if (!validate(form)) return;
        const d = formData(form);
        let added = 0;
        preset.subjects.forEach((p, i) => {
          if (d[`sub_${i}`]) {
            state.exams.push({
              id: window.Store.uid(),
              subject: p.subject,
              board: preset.label,
              examType: preset.id,
              date: d[`date_${i}`] || p.date,
              time: d[`time_${i}`] || p.time,
              duration: "3 hrs",
              category: preset.category || "Board",
              notes: "Demo date — replace with your official board timetable.",
              demo: true,
            });
            added++;
          }
        });
        if (!added) { toast("Select at least one subject", "err"); return; }
        setExamLabel(preset.label, preset.id);
        save(); closeModal(); go("exams");
        toast(`Added ${added} subject${added === 1 ? "" : "s"} to ${preset.label}`, "ok");
      },
    });
  }

  /* ---- custom board: name it, then list its exams yourself ---- */
  let presetRowSeq = 0;
  const customRowHtml = () => {
    const n = presetRowSeq++;
    return `
      <div class="preset-subj-row">
        <input name="subj_${n}" list="subjList3" placeholder="Subject name" aria-label="Subject name">
        <input type="date" name="cdate_${n}" aria-label="Exam date">
        <input type="time" name="ctime_${n}" value="09:30" aria-label="Start time">
        <button type="button" class="icon-btn danger" data-action="rm-preset-row" aria-label="Remove subject">${icon("trash")}</button>
      </div>`;
  };

  function customBoardForm(boardName) {
    const subjList = [...new Set([
      ...CFG.BOARD_PRESETS.flatMap((p) => p.subjects.map((s) => s.subject)),
      ...CFG.CBSE_SUBJECTS,
      ...state.exams.map((e) => e.subject),
    ])].map((s) => `<option value="${esc(s)}"></option>`).join("");
    presetRowSeq = 0;
    openModal({
      wide: true,
      title: `${boardName} — add exams`,
      body: `
        <p class="sub">Add the subjects and dates from your board timetable. At least one row required.</p>
        <div class="preset-head"><span>Subject</span><span>Date</span><span>Time</span></div>
        <div id="customRows">${customRowHtml()}${customRowHtml()}${customRowHtml()}</div>
        <button type="button" class="btn btn-soft add-row-btn" data-action="add-preset-row">${icon("plus")} Add subject</button>
        <datalist id="subjList3">${subjList}</datalist>`,
      submitLabel: "Add exams",
      onSubmit(form) {
        const rows = [...form.querySelectorAll(".preset-subj-row")];
        let added = 0;
        for (const row of rows) {
          const subject = row.querySelector("input[name^=subj_]").value.trim();
          const date = row.querySelector("input[type=date]").value;
          // skip untouched rows; a half-filled row is a mistake
          if (!subject && !date) continue;
          if (!subject || !date) { toast("Fill both subject and date, or clear the row", "err"); return; }
          state.exams.push({
            id: window.Store.uid(),
            subject,
            board: boardName,
            date,
            time: row.querySelector("input[type=time]").value || "09:30",
            duration: "3 hrs",
            category: "Board",
            notes: "",
            demo: false,
          });
          added++;
        }
        if (!added) { toast("Add at least one subject with a date", "err"); return; }
        setExamLabel(boardName, "other");
        save(); closeModal(); go("exams");
        toast(`Added ${added} subject${added === 1 ? "" : "s"} to ${boardName}`, "ok");
      },
    });
  }

  function eventForm(ev = null) {
    const opts = CFG.EVENT_TYPES.map((t) => `<option value="${t.value}" ${ev && ev.type === t.value ? "selected" : ""}>${esc(t.label)}</option>`).join("");
    openModal({
      title: ev ? "Edit important date" : "Add important date",
      body: `
        <label class="field"><span class="field-label">Title *</span><input name="title" required value="${esc(ev ? ev.title : "")}" placeholder="e.g. Admit card release"></label>
        <div class="field-row">
          <label class="field"><span class="field-label">Type</span><select name="type">${opts}</select></label>
          <label class="field"><span class="field-label">Date *</span><input type="date" name="date" required value="${esc(ev ? ev.date : "")}"></label>
        </div>
        <label class="field"><span class="field-label">Time</span><input type="time" name="time" value="${esc(ev ? ev.time || "" : "")}"></label>
        <label class="field"><span class="field-label">Description</span><textarea name="description" rows="2">${esc(ev ? ev.description || "" : "")}</textarea></label>`,
      onSubmit(form) {
        if (!validate(form)) return;
        const d = formData(form);
        if (ev) Object.assign(ev, d);
        else state.events.push({ id: window.Store.uid(), ...d });
        save(); closeModal(); render();
        toast(ev ? "Date updated" : "Date added", "ok");
      },
    });
  }

  function chapterForm(subjectId = null, chId = null) {
    const subs = state.subjects;
    if (!subs.length && !chId) { toast("Add a subject first", "err"); addSubjectForm(); return; }
    let ch = null, sub = null;
    if (chId) {
      sub = subs.find((s) => s.id === subjectId);
      ch = sub && sub.chapters.find((c) => c.id === chId);
      if (!ch) return;
    }
    const subOpts = subs.map((s) => `<option value="${s.id}" ${(sub ? sub.id : subjectId) === s.id ? "selected" : ""}>${esc(s.name)}</option>`).join("");
    openModal({
      title: ch ? "Edit chapter" : "Add chapter",
      body: `
        <label class="field"><span class="field-label">Subject *</span><select name="subjectId" required>${subOpts}</select></label>
        <label class="field"><span class="field-label">Chapter / topic *</span><input name="title" required value="${esc(ch ? ch.title : "")}" placeholder="e.g. Electrostatics"></label>
        <div class="field-row">
          <label class="field"><span class="field-label">Target date</span><input type="date" name="targetDate" value="${esc(ch ? ch.targetDate || "" : "")}"></label>
          <label class="field"><span class="field-label">Est. duration (min)</span><input type="number" name="duration" min="5" max="600" step="5" value="${ch ? ch.duration : 45}"></label>
        </div>
        <label class="field"><span class="field-label">Priority</span>
          <select name="priority">
            ${["High", "Medium", "Low"].map((p) => `<option ${ch && ch.priority === p ? "selected" : ""}>${p}</option>`).join("")}
          </select>
        </label>`,
      onSubmit(form) {
        if (!validate(form)) return;
        const d = formData(form);
        const target = subs.find((s) => s.id === d.subjectId);
        if (!target) { toast("Subject not found", "err"); return; }
        if (ch) {
          ch.title = d.title; ch.targetDate = d.targetDate;
          ch.duration = Number(d.duration) || 45; ch.priority = d.priority;
          // moved to another subject?
          if (target.id !== sub.id) {
            sub.chapters = sub.chapters.filter((c) => c.id !== ch.id);
            target.chapters.push(ch);
          }
        } else {
          target.chapters.push({
            id: window.Store.uid(), title: d.title, targetDate: d.targetDate,
            duration: Number(d.duration) || 45, priority: d.priority, done: false,
          });
        }
        save(); closeModal(); render();
        toast(ch ? "Chapter updated" : "Chapter added", "ok");
      },
    });
  }

  function addSubjectForm() {
    openModal({
      title: "Add subject",
      body: `<label class="field"><span class="field-label">Subject name *</span><input name="name" required placeholder="e.g. Biology" list="subjList2">
        <datalist id="subjList2">${CFG.CBSE_SUBJECTS.map((s) => `<option value="${esc(s)}"></option>`).join("")}</datalist></label>`,
      onSubmit(form) {
        if (!validate(form)) return;
        const d = formData(form);
        if (state.subjects.some((s) => s.name.toLowerCase() === d.name.toLowerCase())) {
          toast("Subject already exists", "err"); return;
        }
        state.subjects.push({ id: window.Store.uid(), name: d.name, chapters: [] });
        save(); closeModal(); render();
        toast("Subject added", "ok");
      },
    });
  }

  function editSubjectForm(subId) {
    const sub = state.subjects.find((s) => s.id === subId);
    if (!sub) return;
    openModal({
      title: "Rename subject",
      body: `<label class="field"><span class="field-label">Subject name *</span><input name="name" required value="${esc(sub.name)}"></label>`,
      submitLabel: "Save",
      onSubmit(form) {
        if (!validate(form)) return;
        const d = formData(form);
        if (state.subjects.some((s) => s.id !== sub.id && s.name.toLowerCase() === d.name.toLowerCase())) {
          toast("Subject already exists", "err"); return;
        }
        const old = sub.name;
        sub.name = d.name;
        // keep exams pointing at the renamed subject
        state.exams.forEach((e) => { if (e.subject === old) e.subject = d.name; });
        save(); closeModal(); render();
        toast("Subject renamed", "ok");
      },
    });
  }

  /* ================= ICS ================= */
  function exportICS(kind) {
    const now = new Date();
    let items;
    if (kind === "event") {
      items = L.sortedEvents(state, now).filter((e) => !e._past)
        .map((e) => ({ id: e.id, title: e.title, description: e.description, _dt: e._dt, durationMs: 0 }));
    } else {
      items = L.sortedExams(state, now).filter((e) => !e._past)
        .map((e) => ({
          id: e.id,
          title: `Exam: ${e.board ? `${e.board} — ` : ""}${e.subject}`,
          description: [e.notes, e.duration ? `Duration: ${e.duration}` : ""].filter(Boolean).join(" · "),
          _dt: e._dt,
          durationMs: L.parseDurationMs(e.duration),
        }));
    }
    if (!items.length) { toast("Nothing to export yet", "err"); return; }
    download(`exampilot-${kind === "event" ? "dates" : "exams"}.ics`, L.buildICS(items), "text/calendar");
  }

  /* ================= EVENT WIRING ================= */
  document.addEventListener("click", (e) => {
    // modal close
    if (e.target.closest("[data-close]") || e.target.classList.contains("modal-backdrop")) { closeModal(); return; }

    const btn = e.target.closest("[data-action]");
    if (!btn) return;
    const a = btn.dataset.action;
    const id = btn.dataset.id;

    switch (a) {
      case "go": go(btn.dataset.view); break;

      case "add-exam": examForm(); break;
      case "edit-exam": examForm(state.exams.find((x) => x.id === id)); break;
      case "del-exam": {
        const ex = state.exams.find((x) => x.id === id);
        if (ex && confirm(`Delete the ${ex.subject} exam?`)) {
          state.exams = state.exams.filter((x) => x.id !== id);
          save(); render(); toast("Exam deleted");
        }
        break;
      }
      case "board-preset": boardPresetPicker(); break;
      case "pick-board": {
        const p = CFG.BOARD_PRESETS[Number(btn.dataset.i)];
        if (p) presetRowsModal(p);
        break;
      }
      case "add-preset-row": {
        const box = document.querySelector("#customRows");
        if (box) box.insertAdjacentHTML("beforeend", customRowHtml());
        break;
      }
      case "rm-preset-row": {
        const row = btn.closest(".preset-subj-row");
        const box = document.querySelector("#customRows");
        if (row && box && box.querySelectorAll(".preset-subj-row").length > 1) row.remove();
        else if (row) toast("Keep at least one subject row", "err");
        break;
      }

      case "add-event": eventForm(); break;
      case "edit-event": eventForm(state.events.find((x) => x.id === id)); break;
      case "del-event": {
        const ev = state.events.find((x) => x.id === id);
        if (ev && confirm(`Delete “${ev.title}”?`)) {
          state.events = state.events.filter((x) => x.id !== id);
          save(); render(); toast("Date deleted");
        }
        break;
      }

      case "add-subject": addSubjectForm(); break;
      case "edit-subject": editSubjectForm(btn.dataset.sub); break;
      case "del-subject": {
        const sub = state.subjects.find((s) => s.id === btn.dataset.sub);
        if (sub && confirm(`Delete ${sub.name} and all its chapters?`)) {
          state.subjects = state.subjects.filter((s) => s.id !== btn.dataset.sub);
          save(); render(); toast("Subject deleted");
        }
        break;
      }
      case "add-chapter": chapterForm(btn.dataset.sub || null); break;
      case "edit-chapter": chapterForm(btn.dataset.sub, btn.dataset.ch); break;
      case "del-chapter": {
        const sub = state.subjects.find((s) => s.id === btn.dataset.sub);
        const ch = sub && sub.chapters.find((c) => c.id === btn.dataset.ch);
        if (ch && confirm(`Delete chapter “${ch.title}”?`)) {
          sub.chapters = sub.chapters.filter((c) => c.id !== ch.id);
          save(); render(); toast("Chapter deleted");
        }
        break;
      }
      case "toggle-chapter":
      case "complete-chapter": {
        const sub = state.subjects.find((s) => s.id === btn.dataset.sub);
        const ch = sub && sub.chapters.find((c) => c.id === btn.dataset.ch);
        if (ch) {
          const wasDone = ch.done;
          ch.done = a === "complete-chapter" ? true : !ch.done;
          save(); render();
          toast(ch.done ? `Done: ${ch.title}` : `Reopened: ${ch.title}`, ch.done ? "ok" : "");
          if (!wasDone && ch.done && view === "dashboard") { /* stats refresh via render */ }
        }
        break;
      }
      case "complete-all-today": {
        const plan = L.todayPlan(state);
        if (!plan.length) { toast("Nothing to complete"); break; }
        if (confirm(`Mark all ${plan.length} recommended tasks complete?`)) {
          plan.forEach((t) => {
            const sub = state.subjects.find((s) => s.id === t.subjectId);
            const ch = sub && sub.chapters.find((c) => c.id === t.chapterId);
            if (ch) ch.done = true;
          });
          save(); render(); toast("Today's plan completed 🎉", "ok");
        }
        break;
      }

      case "set-theme": applyTheme(btn.dataset.theme); toast(`${btn.dataset.theme === "dark" ? "Dark" : "Light"} mode on`); break;

      case "reset-demo":
        if (confirm("Replace ALL current data with the labelled demo set?")) {
          state = window.Store.resetDemo(); go("dashboard"); toast("Demo data restored", "ok");
        }
        break;
      case "clear-data":
        if (confirm("Delete all exams, dates and chapters? This cannot be undone.")) {
          state = window.Store.clearAll(); go("dashboard"); toast("All data deleted");
        }
        break;

      case "export-ics": exportICS(btn.dataset.kind); break;
    }
  });

  // modal form submit
  document.addEventListener("submit", (e) => {
    e.preventDefault();
    if (e.target.id === "prefsForm") {
      const d = formData(e.target);
      const v = Number(d.dailyTarget);
      if (!(v >= 15 && v <= 720)) { toast("Enter 15–720 minutes", "err"); return; }
      state.settings.dailyTarget = v;
      save(); render(); toast("Preferences saved", "ok");
      return;
    }
    if (e.target.closest("#modalRoot") && window.UI.modalSubmit) {
      window.UI.modalSubmit(e.target);
    }
  });

  // Esc closes modal
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && window.UI.isOpen()) closeModal();
  });

  // mobile nav toggle
  document.addEventListener("click", (e) => {
    if (e.target.closest("#navToggle")) document.body.classList.toggle("nav-open");
    else if (document.body.classList.contains("nav-open") &&
             !e.target.closest(".sidebar") &&
             !e.target.closest("#navToggle")) {
      document.body.classList.remove("nav-open");
    }
  });

  /* ================= BOOT ================= */
  function boot() {
    const navBtn = (key) => {
      const v = VIEWS[key];
      return `<button class="nav-item ${key === view ? "active" : ""}" data-action="go" data-view="${key}">
        <span class="nav-ico">${icon(v.icon)}</span>${esc(v.title)}
      </button>`;
    };

    $("#sideNav").innerHTML = `
      <div class="nav-group">
        <p class="nav-label">Workspace</p>
        ${["dashboard", "exams", "dates", "planner", "today", "progress"].map(navBtn).join("")}
      </div>
      <div class="nav-group">
        <p class="nav-label">Assistant</p>
        <a class="nav-item" href="chatbot.html"><span class="nav-ico">${icon("chat")}</span>Buddy Chat</a>
      </div>
      <div class="nav-group">
        <p class="nav-label">Preferences</p>
        ${navBtn("settings")}
      </div>`;

    // theme toggle lives in topbar
    $("#themeToggle").addEventListener("click", () => applyTheme(theme === "dark" ? "light" : "dark"));

    applyTheme(theme, false);
    go("dashboard");
    startTick();

    console.log(`%c${CFG.APP_NAME} v${CFG.VERSION}`, "color:#17181a;font-weight:700");
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot);
  else boot();
})();
