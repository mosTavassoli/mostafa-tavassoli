export const HIGHLIGHT_MAX_AGE_DAYS = 14;
export const NOW_MAX_AGE_DAYS = 60;
// The daily job moves the date at least weekly, so an older one means that it stopped working.
export const FACTS_MAX_AGE_DAYS = 10;

/** @param {string} date Validated YYYY-MM-DD. */
export function utcAgeDays(date, now = new Date()) {
  const today = now.toISOString().slice(0, 10);
  return (Date.parse(today) - Date.parse(date)) / 86_400_000;
}

/**
 * @param {string} date Validated YYYY-MM-DD.
 * @param {number} maxAge
 */
export function isFresh(date, maxAge, now = new Date()) {
  const age = utcAgeDays(date, now);
  return age >= 0 && age <= maxAge;
}
