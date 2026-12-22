// Rolls problem schedules up by pattern and orders patterns by how much they need practice.
//
// Where this fits: above the replay. It depends only on the `Scheduler` shape (types.mjs), so any object with a
// `replay` works, including a test stub.

/** Locale-free string order, so no locale can change a sort. */
function compareText(a, b) {
  if (a === b) return 0;
  return a < b ? -1 : 1;
}

/** Order rule: more due problems first, then lower clean rate (no attempts is lowest), then pattern id. */
function byPracticeNeed(a, b) {
  if (a.due !== b.due) return b.due - a.due;
  const rateA = a.cleanRate ?? -1;
  const rateB = b.cleanRate ?? -1;
  if (rateA !== rateB) return rateA - rateB;
  return compareText(a.pattern, b.pattern);
}

/**
 * Replays every problem and marks it due when its next day is today or earlier (string compare is safe for YYYY-MM-DD).
 * @param {import("./types.mjs").Problem[]} problems
 * @param {import("./types.mjs").Scheduler} scheduler
 * @param {string} today
 * @returns {import("./types.mjs").ProblemSchedule[]} sorted by id
 */
export function scheduleProblems(problems, scheduler, today) {
  return problems
    .map((problem) => {
      const { box, nextDay } = scheduler.replay(problem.attempts, today);
      return {
        id: problem.id,
        pattern: problem.pattern,
        box,
        nextDay,
        due: nextDay <= today,
        attempts: problem.attempts.length,
        clean: problem.attempts.filter((a) => a.outcome === "solved-clean").length,
      };
    })
    .sort((a, b) => compareText(a.id, b.id));
}

/**
 * One row per pattern, most worth practising first.
 * @param {import("./types.mjs").ProblemSchedule[]} schedules
 * @returns {import("./types.mjs").PatternRow[]}
 */
export function patternRows(schedules) {
  const byPattern = new Map();
  for (const s of schedules) {
    const row = byPattern.get(s.pattern) ?? { pattern: s.pattern, problems: 0, due: 0, attempts: 0, clean: 0 };
    row.problems += 1;
    row.due += s.due ? 1 : 0;
    row.attempts += s.attempts;
    row.clean += s.clean;
    byPattern.set(s.pattern, row);
  }
  return [...byPattern.values()]
    .map(({ clean, ...row }) => ({ ...row, cleanRate: row.attempts === 0 ? null : clean / row.attempts }))
    .sort(byPracticeNeed);
}
