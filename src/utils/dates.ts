// Dates in the YAML files have no time of day, so they are parsed as UTC
// midnight. Format them in UTC so they never shift by a day.

const format = (options: Intl.DateTimeFormatOptions) =>
	new Intl.DateTimeFormat('en-GB', { ...options, timeZone: 'UTC' });

const longDate = format({ weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });
const mediumDate = format({ day: 'numeric', month: 'short', year: 'numeric' });
const dayMonth = format({ weekday: 'long', day: 'numeric', month: 'long' });
const weekday = format({ weekday: 'long' });
const shortWeekday = format({ weekday: 'short' });
const day = format({ day: 'numeric' });
const monthYear = format({ month: 'long', year: 'numeric' });
const shortMonthYear = format({ month: 'short', year: 'numeric' });
const shortMonth = format({ month: 'short' });

export const formatLongDate = (date?: Date | null) => (date ? longDate.format(date) : 'Date TBC');

export const formatDate = (date?: Date | null) => (date ? mediumDate.format(date) : 'TBC');

/** "Tuesday 24 November" */
export const formatDayMonth = (date: Date) => dayMonth.format(date);

const DAY_MS = 86_400_000;
const sameMonth = (dates: Date[]) =>
	dates.every((date) => date.getUTCMonth() === dates[0]!.getUTCMonth() && date.getUTCFullYear() === dates[0]!.getUTCFullYear());
const consecutive = (dates: Date[]) =>
	dates.every((date, index) => index === 0 || date.valueOf() - dates[index - 1]!.valueOf() === DAY_MS);

/** "a, b and c", or with `short`, "a, b & c" */
const joinList = (items: string[], short = false) =>
	items.length <= 1 ? (items[0] ?? '') : `${items.slice(0, -1).join(', ')} ${short ? '&' : 'and'} ${items[items.length - 1]}`;

/**
 * "19, 24 and 26 November 2026" for days in one month, "24–26 November 2026"
 * for consecutive days, otherwise each date in full. `short` gives
 * "19, 24 & 26 Nov 2026".
 */
export function formatDateRange(dates: Date[], { short = false } = {}) {
	if (dates.length === 0) return 'Dates TBC';
	const first = dates[0]!;
	const last = dates[dates.length - 1]!;
	const tail = short ? shortMonthYear : monthYear;
	if (dates.length === 1) return `${day.format(first)} ${tail.format(first)}`;
	if (!sameMonth(dates)) return joinList(dates.map((date) => mediumDate.format(date)), short);
	if (consecutive(dates) && dates.length > 2) return `${day.format(first)}–${day.format(last)} ${tail.format(first)}`;
	return `${joinList(dates.map((date) => day.format(date)), short)} ${tail.format(last)}`;
}

/**
 * Each conference day with its weekday: "Thursday 19, Tuesday 24 and
 * Thursday 26 November 2026". `short` gives "Thu 19, Tue 24 & Thu 26 Nov".
 */
export function formatConferenceDays(dates: Date[], { short = false } = {}) {
	if (dates.length === 0) return 'Dates TBC';
	const style = short ? shortWeekday : weekday;
	const days = dates.map((date) => `${style.format(date)} ${day.format(date)}`);
	if (!sameMonth(dates)) return joinList(dates.map((date) => `${style.format(date)} ${mediumDate.format(date)}`), short);
	const last = dates[dates.length - 1]!;
	return `${joinList(days, short)} ${short ? shortMonth.format(last) : monthYear.format(last)}`;
}

export const toIsoDate = (date: Date) => date.toISOString().slice(0, 10);

/** A moment in Hong Kong time (UTC+8, no daylight saving), e.g. a deadline. */
export const hkMoment = (date: Date, time = '23:59') => `${toIsoDate(date)}T${time}:00+08:00`;

/**
 * Whether a moment from hkMoment() has passed. Used for the first render;
 * the TimeStates script in the page layout updates it in the browser, so
 * pages stay right between rebuilds.
 */
export const isPast = (moment: string) => Date.parse(moment) < Date.now();

export const formatTimeRange = (startsAt: string, endsAt?: string) =>
	endsAt ? `${startsAt}–${endsAt}` : startsAt;
