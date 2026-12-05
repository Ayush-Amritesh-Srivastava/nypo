/* ============================================================
   CONFIG — ExamPilot app constants, board presets, event types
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

  // ---- Exam catalogue — pick one when adding an exam ----
  // subjects[] feeds the Add-Exam subject suggestions for that exam
  EXAM_TYPES: [
    { id: "cbse-12", label: "CBSE Class 12", board: "CBSE Class XII",
      subjects: ["Physics", "Chemistry", "Mathematics", "English", "Computer Science", "Biology", "Physical Education", "Economics", "Accountancy", "Business Studies"] },
    { id: "cbse-11", label: "CBSE Class 11", board: "CBSE Class XI",
      subjects: ["Physics", "Chemistry", "Mathematics", "English", "Computer Science", "Biology", "Physical Education", "Economics", "Accountancy", "Business Studies"] },
    { id: "cbse-10", label: "CBSE Class 10", board: "CBSE Class X",
      subjects: ["English (Language & Literature)", "Hindi Course B", "Mathematics (Standard)", "Science", "Social Science", "Information Technology (402)"] },
    { id: "icse-10", label: "ICSE Class 10", board: "ICSE Class X",
      subjects: ["English", "Hindi / Second Language", "Mathematics", "Science (Physics · Chemistry · Biology)", "Social Studies (History · Civics · Geography)", "Computer Applications"] },
    { id: "isc-12", label: "ISC Class 12", board: "ISC Class XII",
      subjects: ["English", "Physics", "Chemistry", "Mathematics", "Computer Science", "Biology", "Economics", "Commerce"] },
    { id: "jee", label: "JEE (Main + Advanced)", board: "JEE",
      subjects: ["JEE Main — Session 1 (Paper 1)", "JEE Main — Session 2 (Paper 1)", "JEE Main — Paper 2 (B.Arch)", "JEE Advanced — Paper 1", "JEE Advanced — Paper 2"] },
    { id: "neet", label: "NEET (UG)", board: "NEET",
      subjects: ["NEET UG"] },
    { id: "other", label: "Other / Custom", board: "",
      subjects: [] },
  ],

  // Board presets — pick one, or add your own board by name.
  // All dates are DEMO samples, never official board dates.
  BOARD_PRESETS: [
    {
      id: "cbse-12",
      label: "CBSE Class XII",
      blurb: "10 subjects · Feb–Mar 2027",
      subjects: [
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
    },
    {
      id: "cbse-10",
      label: "CBSE Class X",
      blurb: "6 subjects · Feb–Mar 2027",
      subjects: [
        { subject: "English (Language & Literature)", date: "2027-02-17", time: "09:30" },
        { subject: "Hindi Course B", date: "2027-02-19", time: "09:30" },
        { subject: "Mathematics (Standard)", date: "2027-02-23", time: "09:30" },
        { subject: "Science", date: "2027-02-26", time: "09:30" },
        { subject: "Social Science", date: "2027-03-01", time: "09:30" },
        { subject: "Information Technology (402)", date: "2027-03-03", time: "09:30" },
      ],
    },
    {
      id: "icse-10",
      label: "ICSE Class X",
      blurb: "6 subjects · Feb–Mar 2027",
      subjects: [
        { subject: "English", date: "2027-02-16", time: "09:00" },
        { subject: "Hindi / Second Language", date: "2027-02-18", time: "09:00" },
        { subject: "Mathematics", date: "2027-02-23", time: "09:00" },
        { subject: "Science (Physics · Chemistry · Biology)", date: "2027-02-26", time: "09:00" },
        { subject: "Social Studies (History · Civics · Geography)", date: "2027-03-02", time: "09:00" },
        { subject: "Computer Applications", date: "2027-03-04", time: "09:00" },
      ],
    },
    {
      id: "isc-12",
      label: "ISC Class XII",
      blurb: "6 subjects · Feb–Mar 2027",
      subjects: [
        { subject: "English", date: "2027-02-15", time: "09:00" },
        { subject: "Physics", date: "2027-02-19", time: "09:00" },
        { subject: "Chemistry", date: "2027-02-24", time: "09:00" },
        { subject: "Mathematics", date: "2027-03-01", time: "09:00" },
        { subject: "Computer Science", date: "2027-03-05", time: "09:00" },
        { subject: "Biology", date: "2027-03-09", time: "09:00" },
      ],
    },
    {
      id: "cbse-11",
      label: "CBSE Class XI",
      blurb: "5 subjects · school annual exams · Feb–Mar 2027",
      subjects: [
        { subject: "Physics", date: "2027-02-22", time: "09:30" },
        { subject: "Chemistry", date: "2027-02-25", time: "09:30" },
        { subject: "Mathematics", date: "2027-03-02", time: "09:30" },
        { subject: "English", date: "2027-03-05", time: "09:30" },
        { subject: "Computer Science", date: "2027-03-08", time: "09:30" },
      ],
    },
    {
      id: "jee",
      label: "JEE (Main + Advanced)",
      blurb: "5 papers · Jan–Jun 2027",
      category: "Entrance",
      subjects: [
        { subject: "JEE Main — Session 1 (Paper 1)", date: "2027-01-24", time: "09:00" },
        { subject: "JEE Main — Session 2 (Paper 1)", date: "2027-04-04", time: "09:00" },
        { subject: "JEE Main — Paper 2 (B.Arch)", date: "2027-01-28", time: "14:00" },
        { subject: "JEE Advanced — Paper 1", date: "2027-05-23", time: "09:00" },
        { subject: "JEE Advanced — Paper 2", date: "2027-05-23", time: "14:30" },
      ],
    },
    {
      id: "neet",
      label: "NEET (UG)",
      blurb: "1 paper · May 2027",
      category: "Entrance",
      subjects: [
        { subject: "NEET UG", date: "2027-05-07", time: "14:00" },
      ],
    },
  ],

  // Legacy alias — old code/docs expect CONFIG.CBSE_PRESET (CBSE XII subjects).
  get CBSE_PRESET() { return this.BOARD_PRESETS[0].subjects; },

  EXAM_CATEGORIES: ["Board", "Entrance", "Pre-Board", "Practical", "Unit Test", "Custom"],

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
