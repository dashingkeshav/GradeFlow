const DEFAULT_SCALE = [
  { min_percent: 90, letter: "A", gpa: 4.0 },
  { min_percent: 80, letter: "B", gpa: 3.0 },
  { min_percent: 70, letter: "C", gpa: 2.0 },
  { min_percent: 60, letter: "D", gpa: 1.0 },
  { min_percent: 0, letter: "F", gpa: 0.0 },
];

export function gradeFromMarks(marks, total, settings) {
  const scale = settings?.grading_scale || DEFAULT_SCALE;
  const threshold = Number(settings?.pass_threshold_percent ?? 60);
  const m = Number(marks) || 0;
  const tot = Number(total) || 100;
  const pct = tot <= 0 ? 0 : (m / tot) * 100;
  const sorted = [...scale].sort((a, b) => b.min_percent - a.min_percent);
  let letter = "F";
  let gpa = 0;
  for (const t of sorted) {
    if (pct >= t.min_percent) {
      letter = t.letter;
      gpa = Number(t.gpa);
      break;
    }
  }
  const status = letter === "F" || pct < threshold ? "Fail" : "Pass";
  return { letter, gpa, status, pct: Math.round(pct * 100) / 100 };
}
