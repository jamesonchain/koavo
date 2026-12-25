import type { Plan } from "./plan.js";

/**
 * A calendar file for the 30 days, so the reminder lives in the learner's own
 * calendar rather than in an inbox we would have to mail.
 *
 * One repeating event, not thirty, because thirty entries is spam and one is a
 * habit. RFC 5545, which wants CRLF line endings and lines folded at 75
 * octets, and both of those are easy to get wrong.
 */

function escapeText(value: string): string {
  // Backslash first, or it escapes the escapes.
  return value
    .replace(/\\/g, "\\\\")
    .replace(/;/g, "\\;")
    .replace(/,/g, "\\,")
    .replace(/\r?\n/g, "\\n");
}

/** Folds a line at 75 octets, continuing with a single leading space. */
function fold(line: string): string {
  if (line.length <= 75) return line;
  const parts: string[] = [line.slice(0, 75)];
  let rest = line.slice(75);
  while (rest.length > 74) {
    parts.push(` ${rest.slice(0, 74)}`);
    rest = rest.slice(74);
  }
  if (rest.length > 0) parts.push(` ${rest}`);
  return parts.join("\r\n");
}

function stamp(date: Date): string {
  return `${date.toISOString().replace(/[-:]/g, "").slice(0, 15)}Z`;
}

/** yyyy-mm-dd and a 24 hour time to the local form iCalendar wants. */
function localTime(day: string, hour: number, minute: number): string {
  const hh = String(hour).padStart(2, "0");
  const mm = String(minute).padStart(2, "0");
  return `${day.replace(/-/g, "")}T${hh}${mm}00`;
}

export interface ReminderOptions {
  readonly plan: Plan;
  /** When to be reminded, in the learner's own day. */
  readonly hour: number;
  readonly minute?: number;
  readonly url?: string;
  /** Fixed in tests, so the same plan always gives the same file. */
  readonly now?: Date;
  readonly uid?: string;
}

export function reminderCalendar(options: ReminderOptions): string {
  const { plan } = options;
  const days = plan.days.length;
  if (days === 0) throw new Error("A plan with no days has nothing to remind anyone about.");

  const first = plan.days[0]?.day ?? plan.startedOn;
  const minute = options.minute ?? 0;
  const now = options.now ?? new Date();
  const uid = options.uid ?? `koavo-${plan.startedOn}-${plan.minutesADay}@koavo.app`;

  const summary = `Koavo: ${plan.minutesADay} minutes`;
  const description = [
    plan.goal,
    "",
    `One thing to do each day for ${days} days. Miss a day a week and your streak is fine.`,
    options.url ?? "",
  ]
    .join("\n")
    .trim();

  const lines = [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//Koavo//30 day resolution//EN",
    "CALSCALE:GREGORIAN",
    "METHOD:PUBLISH",
    "BEGIN:VEVENT",
    `UID:${uid}`,
    `DTSTAMP:${stamp(now)}`,
    // Floating local time on purpose: a reminder at 7pm should be 7pm wherever
    // the learner is, not 7pm in a timezone we guessed for them.
    `DTSTART:${localTime(first, options.hour, minute)}`,
    `DURATION:PT${plan.minutesADay}M`,
    `RRULE:FREQ=DAILY;COUNT=${days}`,
    fold(`SUMMARY:${escapeText(summary)}`),
    fold(`DESCRIPTION:${escapeText(description)}`),
    ...(options.url === undefined ? [] : [fold(`URL:${escapeText(options.url)}`)]),
    "BEGIN:VALARM",
    "ACTION:DISPLAY",
    "TRIGGER:PT0M",
    fold(`DESCRIPTION:${escapeText(summary)}`),
    "END:VALARM",
    "END:VEVENT",
    "END:VCALENDAR",
  ];

  // CRLF, which the spec requires and some calendars genuinely insist on.
  return `${lines.join("\r\n")}\r\n`;
}

export const calendarFileName = "koavo-30-days.ics";
