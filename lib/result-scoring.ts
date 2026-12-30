export function getAbilityRankByOverallScore(overallScore: string | number | null | undefined) {
  if (overallScore === null || overallScore === undefined || overallScore === "") return null;
  const score = Number(overallScore);
  if (!Number.isFinite(score)) return null;

  const clampedScore = Math.min(99, Math.max(97, score));
  return Math.round(10 - ((clampedScore - 97) / 2) * 8);
}

export function normalizeOverallScore(value?: string | null) {
  const text = value?.trim();
  if (!text || !/^\d{1,3}(?:\.\d{1,2})?$/.test(text) || Number(text) > 100) return null;
  return text;
}

export function isCampGrade(grade: string) {
  return grade.normalize("NFKC").trim().toUpperCase() === "A+";
}

function seed(id: string) {
  let hash = 2166136261;
  for (const char of id) hash = Math.imul(hash ^ char.charCodeAt(0), 16777619);
  return hash >>> 0;
}

export function fixedCampScore(id: string, previous?: string | null) {
  const score = Number(previous);
  if (score >= 97 && score <= 99) return score.toFixed(2);
  return ((9700 + seed(id) % 201) / 100).toFixed(2);
}

export function buildCampProfile(id: string, overall: string) {
  const cents = Math.round(Number(overall) * 100);
  const base = Math.floor(cents / 10);
  const offset = seed(id + ":thinking") % 21 - 10;
  const spread = seed(id + ":expression") % 11 - 5;
  // In hundredths: 3*logic + space + 2*expression + 3*innovation + potential = total cents.
  const logic = base + offset;
  const innovation = base - offset;
  const rest = cents % 10;
  const scores = [
    logic, base - spread + Math.floor(rest / 2), base + spread,
    innovation, base - spread + Math.ceil(rest / 2)
  ].map(value => ({ value: value / 100 }));
  const ratings = [
    { label: "上课表现", value: cents >= 9800 ? 5 : 4 },
    { label: "思维能力", value: logic >= 980 ? 4.5 : 4 },
    { label: "创新能力", value: innovation >= 980 ? 4.5 : 4 }
  ];
  return { scores, ratings };
}

export function encodeOverallScore(value: string | null) {
  return value === null ? null : `reported:${value}`;
}

export function decodeOverallScore(value: unknown) {
  return typeof value === "string" && value.startsWith("reported:")
    ? normalizeOverallScore(value.slice("reported:".length))
    : null;
}

export function getResultSummary(grade: string, overallScore?: string | null) {
  const reported = normalizeOverallScore(overallScore);
  const numericGrade = normalizeOverallScore(grade);
  const score = reported ?? numericGrade;
  const level = grade.trim().toUpperCase();
  const stars = score !== null
    ? 1 + [60, 70, 80, 90].filter(threshold => Number(score) >= threshold).length
    : gradeStars.get(level) ?? null;
  return { score, grade: numericGrade === null ? grade : null, stars };
}

const gradeStars = new Map([["S", 5], ["A+", 5], ["A", 4], ["B", 3], ["C", 2], ["D", 1]]);
