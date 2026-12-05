/* ============================================================
   LOGIC — countdown engine, stats, Today study engine,
   readiness scores, smart warnings (ExamPilot)
   Pure functions over state — no DOM here.
   ============================================================ */
window.Logic = (() => {
  const CFG = window.CONFIG;

  /* ---------------- date helpers (browser local timezone) ---------------- */
  const pad = (n) => String(n).padStart(2, "0");

  function examDateTime(ex) {
    // "YYYY-MM-DD" + "HH:MM" -> local Date
    const [y, m, d] = String(ex.date).split("-").map(Number);
    const [hh, mm] = String(ex.time || "00:00").split(":").map(Number);
    if (!y || !m || !d) return null;
    return new Date(y, (m || 1) - 1, d, hh || 0, mm || 0, 0, 0);
  }

  function eventDateTime(ev) {
    const [y, m, d] = String(ev.date).split("-").map(Number);
    const [hh, mm] = String(ev.time || "00:00").split(":").map(Number);
    if (!y || !m || !d) return null;
    return new Date(y, (m || 1) - 1, d, hh || 0, mm || 0, 0, 0);
  }

  function startOfDay(d) {
    const x = new Date(d);
    x.setHours(0, 0, 0, 0);
    return x;
  }

  /** ms -> {days,hours,minutes,seconds,totalMs,past} ; never negative */
  function countdownParts(target, now = new Date()) {
    let diff = target - now;
    const past = diff <= 0;
    if (past) diff = 0;
    const seconds = Math.floor(diff / 1000);
    return {
      past,
      totalMs: diff,
      days: Math.floor(seconds / 86400),
      hours: Math.floor((seconds % 86400) / 3600),
      minutes: Math.floor((seconds % 3600) / 60),
      seconds: seconds % 60,
    };
  }

  function formatCountdown(p) {
    if (p.past) return "Completed";
    return `${p.days}d ${pad(p.hours)}h ${pad(p.minutes)}m`;
  }

  function daysUntil(target, now = new Date()) {
    return Math.ceil((startOfDay(target) - startOfDay(now)) / 86400000);
  }

  function fmtDate(dstr) {
    if (!dstr) return "—";
    const d = examDateTime({ date: dstr, time: "00:00" });
    if (!d) return dstr;
    return d.toLocaleDateString(undefined, { day: "numeric", month: "short", year: "numeric" });
  }

  function fmtDateShort(dstr) {
    if (!dstr) return "—";
    const d = examDateTime({ date: dstr, time: "00:00" });
    if (!d) return dstr;
    return d.toLocaleDateString(undefined, { day: "numeric", month: "short" });
  }

  /* ---------------- exams ---------------- */

  /** exams sorted soonest-first; past exams flagged */
  function sortedExams(state, now = new Date()) {
    return state.exams
      .map((e) => {
        const dt = examDateTime(e);
        return { ...e, _dt: dt, _past: !dt || dt <= now, _cd: dt ? countdownParts(dt, now) : null };
      })
      .sort((a, b) => {
        if (!a._dt) return 1;
        if (!b._dt) return -1;
        return a._dt - b._dt;
      });
  }

  function nextExam(state, now = new Date()) {
    return sortedExams(state, now).find((e) => !e._past) || null;
  }

  function sortedEvents(state, now = new Date()) {
    return state.events
      .map((e) => {
        const dt = eventDateTime(e);
        return { ...e, _dt: dt, _past: !dt || dt <= now, _cd: dt ? countdownParts(dt, now) : null };
      })
      .sort((a, b) => {
        if (!a._dt) return 1;
        if (!b._dt) return -1;
        return a._dt - b._dt;
      });
  }

  /* ---------------- stats ---------------- */

  function subjectStats(state, now = new Date()) {
    const exams = sortedExams(state, now);
    return state.subjects.map((sub) => {
      const total = sub.chapters.length;
      const done = sub.chapters.filter((c) => c.done).length;
      const pending = total - done;
      const pct = total === 0 ? 0 : Math.round((done / total) * 100);
      // exam whose subject name matches (case-insensitive), upcoming preferred
      const exam =
        exams.find((e) => !e._past && e.subject.toLowerCase() === sub.name.toLowerCase()) ||
        exams.find((e) => e.subject.toLowerCase() === sub.name.toLowerCase()) ||
        null;
      return { ...sub, total, done, pending, pct, exam, readiness: readinessScore(sub, exam, now) };
    });
  }

  function overallStats(state, now = new Date()) {
    const subs = subjectStats(state, now);
    const totalCh = subs.reduce((a, s) => a + s.total, 0);
    const doneCh = subs.reduce((a, s) => a + s.done, 0);
    const exams = sortedExams(state, now);
    const totalExams = state.exams.length;
    const completedExams = exams.filter((e) => e._past).length;
    const readinessVals = subs.filter((s) => s.total > 0).map((s) => s.readiness);
    const avgReadiness = readinessVals.length
      ? Math.round(readinessVals.reduce((a, b) => a + b, 0) / readinessVals.length)
      : 0;
    return {
      totalExams,
      completedExams,
      pendingExams: totalExams - completedExams,
      totalChapters: totalCh,
      completedChapters: doneCh,
      pendingChapters: totalCh - doneCh,
      syllabusPct: totalCh === 0 ? 0 : Math.round((doneCh / totalCh) * 100),
      avgReadiness,
      subjectRows: subs,
      nextExam: exams.find((e) => !e._past) || null,
    };
  }

  /* ---------------- readiness ----------------
     Transparent two-factor formula (no untracked revision data):
       Readiness = (Chapter Completion × 0.70) + (Target Timeliness × 0.30)
     Target Timeliness = share of chapters whose target date has not
     passed while still pending (i.e. still on schedule).
  -------------------------------------------- */
  function readinessScore(sub, exam, now = new Date()) {
    const total = sub.chapters.length;
    if (total === 0) return 0;
    const done = sub.chapters.filter((c) => c.done).length;
    const completion = done / total;
    const overdue = sub.chapters.filter((c) => !c.done && c.targetDate && startOfDay(new Date(c.targetDate + "T00:00")) < startOfDay(now)).length;
    const onSchedule = (total - overdue) / total;
    return Math.round((completion * 0.7 + onSchedule * 0.3) * 100);
  }

  /* ---------------- Today study engine ----------------
     Weighted, transparent rule-based scoring (see CONFIG.SCORE_RULES):
       overdue +40 | exam<=3d +35 | exam<=7d +25 | high +20 |
       due today +15 | medium +10 | exam<=14d +10
     Completed chapters are never recommended.
  ------------------------------------------------------- */
  function scoreChapter(ch, exam, now) {
    let score = 0;
    const reasons = [];
    const today = startOfDay(now);
    let target = null;
    if (ch.targetDate) {
      const [y, m, d] = String(ch.targetDate).split("-").map(Number);
      if (y && m && d) target = new Date(y, m - 1, d);
    }

    if (target && startOfDay(target) < today) {
      score += 40;
      reasons.push("target date passed");
    }

    let examDays = null;
    if (exam && exam._dt && !exam._past) {
      examDays = daysUntil(exam._dt, now);
      if (examDays >= 0 && examDays <= 3) { score += 35; reasons.push(`${exam.subject} exam in ${examDays} day${examDays === 1 ? "" : "s"}`); }
      else if (examDays >= 0 && examDays <= 7) { score += 25; reasons.push(`${exam.subject} exam within a week`); }
      else if (examDays >= 0 && examDays <= 14) { score += 10; reasons.push(`${exam.subject} exam approaching`); }
    }

    if (ch.priority === "High") { score += 20; reasons.push("high priority"); }
    else if (ch.priority === "Medium") { score += 10; reasons.push("medium priority"); }

    if (target && startOfDay(target) === today) {
      score += 15;
      reasons.push("due today");
    }

    if (!reasons.length) reasons.push("pending chapter");

    return { score, reasons, examDays };
  }

  /**
   * Daily recommendation list.
   * Distributes across subjects (max 3 per subject first pass),
   * sorted by score, capped at CFG.MAX_TODAY_ITEMS.
   */
  function todayPlan(state, now = new Date()) {
    const subs = subjectStats(state, now);
    const candidates = [];
    for (const sub of subs) {
      for (const ch of sub.chapters) {
        if (ch.done) continue;
        const { score, reasons, examDays } = scoreChapter(ch, sub.exam, now);
        candidates.push({
          chapterId: ch.id,
          subjectId: sub.id,
          subject: sub.name,
          title: ch.title,
          priority: ch.priority,
          duration: Number(ch.duration) || 45,
          targetDate: ch.targetDate,
          score,
          reasons,
          examDays,
        });
      }
    }
    candidates.sort((a, b) => b.score - a.score);

    const cap = CFG.MAX_TODAY_ITEMS;
    const picked = [];
    const perSubject = {};

    // pass 1: distribution — max 3 per subject
    for (const c of candidates) {
      if (picked.length >= cap) break;
      const n = perSubject[c.subject] || 0;
      if (n >= 3) continue;
      perSubject[c.subject] = n + 1;
      picked.push(c);
    }
    // pass 2: fill remaining slots by score regardless of subject
    for (const c of candidates) {
      if (picked.length >= cap) break;
      if (!picked.includes(c)) picked.push(c);
    }

    picked.forEach((c, i) => { c.rank = i + 1; });
    return picked;
  }

  function planMinutes(plan) {
    return plan.reduce((a, t) => a + t.duration, 0);
  }

  /* ---------------- smart warnings ---------------- */

  function warnings(state, now = new Date()) {
    const out = [];
    const exams = sortedExams(state, now).filter((e) => !e._past);

    // 1. exams very close together
    for (let i = 0; i < exams.length - 1; i++) {
      const a = exams[i], b = exams[i + 1];
      if (a._dt && b._dt) {
        const gap = Math.round((b._dt - a._dt) / 86400000);
        if (gap <= 2 && gap >= 0) {
          out.push({
            type: "danger",
            text: `${a.subject} and ${b.subject} are scheduled within ${gap} day${gap === 1 ? "" : "s"}. Prioritize revision.`,
          });
        }
      }
    }

    // 2. overdue chapter targets
    const subs = subjectStats(state, now);
    const overdue = [];
    for (const s of subs) {
      for (const c of s.chapters) {
        if (!c.done && c.targetDate && startOfDay(new Date(c.targetDate + "T00:00")) < startOfDay(now)) {
          overdue.push(`${s.name}: ${c.title}`);
        }
      }
    }
    if (overdue.length) {
      out.push({ type: "warn", text: `${overdue.length} chapter target${overdue.length === 1 ? " is" : "s are"} overdue (${overdue.slice(0, 3).join(", ")}${overdue.length > 3 ? ", …" : ""}).` });
    }

    // 3. exams within 7 days
    for (const e of exams) {
      const d = daysUntil(e._dt, now);
      if (d >= 0 && d <= 7) {
        out.push({ type: "info", text: `${e.subject} exam ${d === 0 ? "is today" : `in ${d} day${d === 1 ? "" : "s"}`}.` });
      }
    }

    // 4. low preparation progress for upcoming exams
    for (const s of subs) {
      if (!s.exam || !s.exam._dt || s.exam._past) continue;
      const d = daysUntil(s.exam._dt, now);
      if (d <= 14 && s.total > 0 && s.pct < 50) {
        out.push({ type: "warn", text: `${s.name} is only ${s.pct}% complete with the exam ${d <= 3 ? "very close" : `in ${d} days`}.` });
      }
    }

    // 5. important events approaching (within 7 days)
    for (const ev of sortedEvents(state, now)) {
      if (ev._past || !ev._dt) continue;
      const d = daysUntil(ev._dt, now);
      if (d >= 0 && d <= 7) {
        out.push({ type: "info", text: `${ev.title} ${d === 0 ? "is today" : `in ${d} day${d === 1 ? "" : "s"}`}.` });
      }
    }

    // 6. workload vs daily target
    const plan = todayPlan(state, now);
    const mins = planMinutes(plan);
    const target = Number(state.settings.dailyTarget) || CFG.DAILY_TARGET_DEFAULT;
    if (mins > target) {
      out.push({ type: "warn", text: `Today's plan is ${mins} min — over your ${target} min daily target. Trim or split across days.` });
    }

    return out;
  }

  /* ---------------- timeline (next 5 events) ---------------- */
  function timeline(state, now = new Date(), count = 5) {
    const items = [];
    for (const e of sortedExams(state, now)) {
      if (e._past || !e._dt) continue;
      items.push({ kind: "exam", date: e.date, time: e.time, title: `${e.subject} exam`, sub: e.category || "Exam", _dt: e._dt });
    }
    for (const ev of sortedEvents(state, now)) {
      if (ev._past || !ev._dt) continue;
      const t = (CFG.EVENT_TYPES.find((t) => t.value === ev.type) || {}).label || "Event";
      items.push({ kind: "event", date: ev.date, time: ev.time, title: ev.title, sub: t, _dt: ev._dt });
    }
    items.sort((a, b) => a._dt - b._dt);
    return items.slice(0, count);
  }

  /* ---------------- ICS export ---------------- */
  /** Parse "3 hrs", "3h", "3h 30m", "90 min", "90" etc → milliseconds. Falls back to 2h. */
  function parseDurationMs(str) {
    if (!str) return 2 * 3600 * 1000;
    const s = String(str).toLowerCase();
    // "X hr(s)" or "Xh" and optional "Y min"
    const hrMatch = s.match(/(\d+(?:\.\d+)?)\s*h/);
    const minMatch = s.match(/(\d+)\s*m(?:in)?/);
    const hrs = hrMatch ? parseFloat(hrMatch[1]) : 0;
    const mins = minMatch ? parseInt(minMatch[1]) : 0;
    if (!hrs && !mins) {
      // plain number → assume minutes if <=300 else hours
      const plain = parseFloat(s);
      if (!isNaN(plain)) return plain <= 300 ? plain * 60 * 1000 : plain * 3600 * 1000;
    }
    const total = hrs * 3600000 + mins * 60000;
    return total > 0 ? total : 2 * 3600 * 1000;
  }

  function icsEscape(s) {
    return String(s || "").replace(/\\/g, "\\\\").replace(/;/g, "\\;").replace(/,/g, "\\,").replace(/\n/g, "\\n");
  }
  function icsStamp(dt) {
    return `${dt.getFullYear()}${pad(dt.getMonth() + 1)}${pad(dt.getDate())}T${pad(dt.getHours())}${pad(dt.getMinutes())}00`;
  }
  function buildICS(items) {
    const lines = ["BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//ExamPilot//Board Countdown//EN", "CALSCALE:GREGORIAN"];
    for (const it of items) {
      const dt = it._dt;
      if (!dt) continue;
      const durMs = it.durationMs || 2 * 3600 * 1000;
      const end = new Date(dt.getTime() + durMs);
      lines.push(
        "BEGIN:VEVENT",
        `UID:${it.id || Math.random().toString(36).slice(2)}@exampilot`,
        `DTSTAMP:${icsStamp(new Date())}`,
        `DTSTART:${icsStamp(dt)}`,
        `DTEND:${icsStamp(end)}`,
        `SUMMARY:${icsEscape(it.title)}`,
        it.description ? `DESCRIPTION:${icsEscape(it.description)}` : "DESCRIPTION:",
        "END:VEVENT"
      );
    }
    lines.push("END:VCALENDAR");
    return lines.join("\r\n");
  }

  return {
    examDateTime, eventDateTime, countdownParts, formatCountdown, daysUntil,
    fmtDate, fmtDateShort, sortedExams, nextExam, sortedEvents,
    subjectStats, overallStats, readinessScore, todayPlan, planMinutes,
    warnings, timeline, buildICS, parseDurationMs, startOfDay,
  };
})();
