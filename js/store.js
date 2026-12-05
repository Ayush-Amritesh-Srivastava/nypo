/* ============================================================
   STORE — localStorage persistence, seed & reset (ExamPilot)
   ============================================================ */
window.Store = (() => {
  const KEY = window.CONFIG.STORAGE_KEY;

  const uid = () =>
    "id" + Math.random().toString(36).slice(2, 9) + Date.now().toString(36).slice(-4);

  /** local YYYY-MM-DD for today + offset days */
  function day(offset = 0) {
    const d = new Date();
    d.setDate(d.getDate() + offset);
    const p = (n) => String(n).padStart(2, "0");
    return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`;
  }

  function mkChapter(title, targetDate, priority, duration, done) {
    return { id: uid(), title, targetDate, priority, duration, done: !!done };
  }

  function mkSubject(name, chapters) {
    return { id: uid(), name, chapters };
  }

  function mkExam(subject, date, time, category, notes, duration) {
    return {
      id: uid(),
      subject,
      date,
      time,
      duration: duration || "",
      category: category || "Board",
      notes: notes || "",
      demo: true,
    };
  }

  const DEMO_NOTE = "Demo date — replace with your official board timetable.";

  /** First-launch sample data. Clearly marked as demo. */
  function seed() {
    return {
      version: 1,
      settings: {
        dailyTarget: window.CONFIG.DAILY_TARGET_DEFAULT,
        examLabel: "CBSE Class XII",
        examTypeId: "cbse-12",
        seededAt: new Date().toISOString(),
      },
      exams: [
        mkExam("Unit Test — Physics", day(-5), "10:00", "Unit Test", "Completed sample exam.", "3 hrs"),
        mkExam("Physics", day(12), "09:30", "Board", DEMO_NOTE, "3 hrs"),
        mkExam("Chemistry", day(14), "09:30", "Board", DEMO_NOTE, "3 hrs"),
        mkExam("Mathematics", day(19), "09:30", "Board", DEMO_NOTE, "3 hrs"),
        mkExam("English", day(25), "09:30", "Board", DEMO_NOTE, "3 hrs"),
        mkExam("Computer Science", day(30), "09:30", "Board", DEMO_NOTE, "3 hrs"),
      ],
      events: [
        { id: uid(), title: "Pre-board examination series", type: "preboard", date: day(3), time: "08:00", description: "School pre-boards (sample date)." },
        { id: uid(), title: "Admit card release", type: "admit", date: day(5), time: "12:00", description: "Download and verify details (sample date)." },
        { id: uid(), title: "Computer science project submission", type: "project", date: day(7), time: "15:00", description: "Final project upload (sample date)." },
        { id: uid(), title: "Practical examinations", type: "practical", date: day(9), time: "09:00", description: "Physics & Chemistry practicals (sample date)." },
        { id: uid(), title: "Result declaration", type: "result", date: day(60), time: "10:00", description: "Board results (sample date)." },
      ],
      subjects: [
        mkSubject("Physics", [
          mkChapter("Electrostatics", day(-2), "High", 60, false),
          mkChapter("Current Electricity", day(0), "High", 45, false),
          mkChapter("Magnetic Effects of Current", day(3), "Medium", 45, false),
          mkChapter("Electromagnetic Induction", day(6), "Medium", 45, false),
          mkChapter("Optics", day(9), "High", 60, false),
          mkChapter("Modern Physics", day(12), "Low", 45, true),
        ]),
        mkSubject("Chemistry", [
          mkChapter("Solutions", day(-1), "High", 45, false),
          mkChapter("Electrochemistry", day(2), "High", 45, false),
          mkChapter("Chemical Kinetics", day(5), "Medium", 45, true),
          mkChapter("d- and f-Block Elements", day(8), "Medium", 45, false),
          mkChapter("Coordination Compounds", day(11), "High", 60, false),
          mkChapter("Haloalkanes and Haloarenes", day(14), "Low", 45, true),
        ]),
        mkSubject("Mathematics", [
          mkChapter("Relations and Functions", day(-3), "High", 60, true),
          mkChapter("Inverse Trigonometric Functions", day(1), "Medium", 45, false),
          mkChapter("Matrices", day(4), "High", 45, true),
          mkChapter("Continuity and Differentiability", day(7), "High", 60, false),
          mkChapter("Integrals", day(10), "Medium", 60, false),
          mkChapter("Probability", day(15), "Low", 45, true),
        ]),
        mkSubject("English", [
          mkChapter("Flamingo — Prose", day(6), "Medium", 60, false),
          mkChapter("Flamingo — Poetry", day(10), "Medium", 45, false),
          mkChapter("Vistas", day(16), "Low", 45, false),
          mkChapter("Writing Skills", day(20), "Low", 30, true),
        ]),
        mkSubject("Computer Science", [
          mkChapter("Python Revision", day(4), "High", 60, false),
          mkChapter("Functions and Recursion", day(8), "Medium", 45, false),
          mkChapter("File Handling", day(12), "Medium", 45, false),
          mkChapter("Networking and Cyber Safety", day(18), "Low", 30, false),
          mkChapter("Database Concepts", day(22), "Low", 45, false),
        ]),
      ],
    };
  }

  function blank() {
    return {
      version: 1,
      settings: { dailyTarget: window.CONFIG.DAILY_TARGET_DEFAULT },
      exams: [],
      events: [],
      subjects: [],
    };
  }

  /** fill any missing collections/fields without touching user data */
  function normalize(s) {
    s.version = 1;
    s.settings = s.settings || {};
    if (!(Number(s.settings.dailyTarget) > 0)) s.settings.dailyTarget = window.CONFIG.DAILY_TARGET_DEFAULT;
    if (!s.settings.examLabel) s.settings.examLabel = "CBSE Class XII";
    if (!s.settings.examTypeId) s.settings.examTypeId = "cbse-12";
    s.exams = Array.isArray(s.exams) ? s.exams : [];
    s.events = Array.isArray(s.events) ? s.events : [];
    s.subjects = Array.isArray(s.subjects) ? s.subjects : [];
    s.subjects.forEach((sub) => {
      sub.id = sub.id || uid();
      sub.chapters = Array.isArray(sub.chapters) ? sub.chapters : [];
      sub.chapters.forEach((c) => {
        c.id = c.id || uid();
        c.done = !!c.done;
        c.priority = c.priority || "Medium";
        c.duration = Number(c.duration) > 0 ? Number(c.duration) : 45;
      });
    });
    s.exams.forEach((e) => { e.id = e.id || uid(); });
    s.events.forEach((e) => { e.id = e.id || uid(); e.type = e.type || "custom"; });
    return s;
  }

  function load() {
    let raw = null;
    try { raw = localStorage.getItem(KEY); } catch (e) { /* storage blocked */ }
    if (!raw) {
      const s = seed();
      save(s);
      return s;
    }
    try {
      const parsed = JSON.parse(raw);
      if (!parsed || typeof parsed !== "object" || !Array.isArray(parsed.exams)) {
        throw new Error("corrupt shape");
      }
      return normalize(parsed);
    } catch (e) {
      console.warn("ExamPilot: storage corrupt, reseeding.", e);
      const s = seed();
      save(s);
      return s;
    }
  }

  function save(state) {
    try { localStorage.setItem(KEY, JSON.stringify(state)); return true; }
    catch (e) { console.error("ExamPilot: save failed", e); return false; }
  }

  function resetDemo() { const s = seed(); save(s); return s; }
  function clearAll() { const s = blank(); save(s); return s; }

  return { load, save, resetDemo, clearAll, uid, day };
})();
