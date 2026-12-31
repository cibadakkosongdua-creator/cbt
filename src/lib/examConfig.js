export const DEFAULT_EXAM_CONFIG = {
  title: "Ujian",
  duration: 90,
  token: "",
  isActive: true,
  examType: "MAPEL",       // "MAPEL" | "TKA"
  activeMapel: "IPAS",     // Mata pelajaran aktif (untuk mode MAPEL)
  startAt: "",
  endAt: "",
  minScore: 70,
  passingGrade: "C",
  showResults: true,
  randomizeQuestions: true,
  partialScoringPGK: false,
  antiCheatEnabled: true,  // Anti-cheat tab switch detection
};

/** Standard list of Mapel (mata pelajaran) available in the system */
export const MAPEL_LIST = [
  "IPAS",
  "Matematika",
  "Pendidikan Agama",
  "Pendidikan Pancasila",
  "Bahasa Indonesia",
  "PJOK",
  "Seni Budaya",
  "Bahasa Inggris",
  "Muatan Lokal",
];

/** Helper: determine subtes label for display */
export function getSubtesLabel(subtes) {
  if (subtes === "literasi") return "🔵 Literasi";
  if (subtes === "numerasi") return "🟠 Numerasi";
  return `📚 ${subtes}`;
}

/** Helper: determine if subtes belongs to TKA */
export function isTKA(subtes) {
  return subtes === "literasi" || subtes === "numerasi";
}

/** Helper: get badge color classes for a subtes */
export function getSubtesBadgeClass(subtes) {
  if (subtes === "literasi") return "bg-blue-50 text-blue-700 border-blue-200";
  if (subtes === "numerasi") return "bg-orange-50 text-orange-700 border-orange-200";
  return "bg-purple-50 text-purple-700 border-purple-200";
}

export function getPassScore(config) {
  const raw = config?.minScore ?? config?.min_score;
  const n = Number(raw);
  if (raw === undefined || raw === null || Number.isNaN(n)) return DEFAULT_EXAM_CONFIG.minScore;
  return Math.max(0, Math.min(100, n));
}

/** Normalize a raw Supabase `settings` row into consistent camelCase (+ keep original keys) */
export function normalizeSettings(data) {
  if (!data) return { ...DEFAULT_EXAM_CONFIG };
  return {
    ...DEFAULT_EXAM_CONFIG,
    ...data,
    title: data.title ?? DEFAULT_EXAM_CONFIG.title,
    duration: data.duration ?? DEFAULT_EXAM_CONFIG.duration,
    token: data.token ?? DEFAULT_EXAM_CONFIG.token,
    isActive: data.is_active ?? data.isActive ?? DEFAULT_EXAM_CONFIG.isActive,
    examType: data.exam_type ?? data.examType ?? DEFAULT_EXAM_CONFIG.examType,
    activeMapel: data.active_mapel ?? data.activeMapel ?? DEFAULT_EXAM_CONFIG.activeMapel,
    startAt: data.start_at ?? data.startAt ?? DEFAULT_EXAM_CONFIG.startAt,
    endAt: data.end_at ?? data.endAt ?? DEFAULT_EXAM_CONFIG.endAt,
    minScore: data.min_score ?? data.minScore ?? DEFAULT_EXAM_CONFIG.minScore,
    passingGrade: data.passing_grade ?? data.passingGrade ?? DEFAULT_EXAM_CONFIG.passingGrade,
    showResults: data.show_results ?? data.showResults ?? DEFAULT_EXAM_CONFIG.showResults,
    randomizeQuestions: data.randomize_questions ?? data.randomizeQuestions ?? DEFAULT_EXAM_CONFIG.randomizeQuestions,
    partialScoringPGK: data.partial_scoring_pgk ?? data.partialScoringPGK ?? DEFAULT_EXAM_CONFIG.partialScoringPGK,
    antiCheatEnabled: data.anti_cheat_enabled ?? data.antiCheatEnabled ?? DEFAULT_EXAM_CONFIG.antiCheatEnabled,
  };
}

/** Normalize a raw Supabase `results` row into consistent camelCase (+ keep original keys) */
export function normalizeResult(r) {
  if (!r) return null;
  const rawDate = r.submitted_at ?? r.submittedAt ?? r.created_at;
  const parsedDate = rawDate?.toDate
    ? rawDate.toDate()
    : rawDate
      ? new Date(rawDate)
      : null;

  return {
    ...r,
    studentId: r.student_id ?? r.studentId ?? "",
    studentName: r.student_name ?? r.studentName ?? "Siswa",
    examName: r.exam_name ?? r.examName ?? "Ujian",
    examType: r.exam_type ?? r.examType ?? "MAPEL",
    passScore: r.pass_score ?? r.passScore,
    durationLimit: r.duration_limit ?? r.durationLimit ?? 60,
    questionIds: r.question_ids ?? r.questionIds ?? [],
    submittedAt: parsedDate && !Number.isNaN(parsedDate.getTime()) ? parsedDate : null,
  };
}

/** Safe HTML escaping for print windows / string templates */
export function escapeHtml(str) {
  return String(str ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}
