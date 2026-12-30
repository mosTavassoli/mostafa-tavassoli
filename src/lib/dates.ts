const longDate = new Intl.DateTimeFormat("en-US", { month: "short", day: "numeric", year: "numeric", timeZone: "UTC" });
const shortDate = new Intl.DateTimeFormat("en-US", { month: "short", day: "numeric", timeZone: "UTC" });

/** The one date style for the site: "Dec 20, 2026". */
export const formatDate = (date: string) => longDate.format(new Date(date));
/** "Dec 20", where the year is clear. */
export const formatShortDate = (date: string) => shortDate.format(new Date(date));
