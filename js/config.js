/* ============================================================
   CONFIG — ExamPilot app constants, CBSE preset, event types
   ============================================================ */
window.CONFIG = {
  APP_NAME: "ExamPilot",
  VERSION: "1.0.0",

  STORAGE_KEY: "exampilot.v1",
  THEME_KEY: "exampilot.theme",

  DAILY_TARGET_DEFAULT: 180, // minutes / day
  MAX_TODAY_ITEMS: 8,

  // ---- CBSE Class XII subject templates ----
  CBSE_SUBJECTS: [
    "Physics",
    "Chemistry",
    "Mathematics",
    "English",
    "Computer Science",
    "Biology",
    "Physical Education",
    "Economics",
    "Accountancy",
    "Business Studies",
  ],

  // DEMO dates — clearly editable, NOT official CBSE dates.
  CBSE_PRESET: [
    { subject: "Physics", date: "2027-02-18", time: "09:30" },
    { subject: "Chemistry", date: "2027-02-20", time: "09:30" },
    { subject: "Mathematics", date: "2027-02-25", time: "09:30" },
    { subject: "English", date: "2027-03-02", time: "09:30" },
    { subject: "Computer Science", date: "2027-03-06", time: "09:30" },
    { subject: "Biology", date: "2027-03-09", time: "09:30" },
    { subject: "Economics", date: "2027-03-12", time: "09:30" },
    { subject: "Accountancy", date: "2027-03-16", time: "09:30" },
    { subject: "Business Studies", date: "2027-03-19", time: "09:30" },
    { subject: "Physical Education", date: "2027-03-23", time: "09:30" },
  ],

  EXAM_CATEGORIES: ["Board", "Pre-Board", "Practical", "Unit Test", "Custom"],

  EVENT_TYPES: [
    { value: "practical", label: "Practical Exam", cls: "t-green" },
    { value: "admit", label: "Admit Card", cls: "t-amber" },
    { value: "preboard", label: "Pre-Board", cls: "t-indigo" },
    { value: "internal", label: "Internal Assessment", cls: "t-sky" },
    { value: "project", label: "Project Submission", cls: "t-pink" },
    { value: "result", label: "Result Declaration", cls: "t-purple" },
    { value: "custom", label: "Custom Event", cls: "t-slate" },
  ],

  // Transparent priority-score weights used by the Today engine
  SCORE_RULES: [
    { key: "overdue", points: 40, label: "Overdue target" },
    { key: "exam3", points: 35, label: "Exam within 3 days" },
    { key: "exam7", points: 25, label: "Exam within 7 days" },
    { key: "high", points: 20, label: "High priority chapter" },
    { key: "dueToday", points: 15, label: "Target due today" },
    { key: "medium", points: 10, label: "Medium priority chapter" },
    { key: "exam14", points: 10, label: "Exam within 14 days" },
  ],
};
