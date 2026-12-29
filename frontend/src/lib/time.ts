// Rooms are on campus, so times are always entered and shown in campus time (Pakistan, UTC+5,
// no daylight saving). This also keeps server-rendered and browser-rendered times identical.
const TIME_ZONE = "Asia/Karachi";
const UTC_OFFSET = "+05:00";

const dateFormat = new Intl.DateTimeFormat("en-GB", {
  timeZone: TIME_ZONE,
  weekday: "short",
  day: "numeric",
  month: "short",
  year: "numeric",
});
const timeFormat = new Intl.DateTimeFormat("en-GB", {
  timeZone: TIME_ZONE,
  hour: "2-digit",
  minute: "2-digit",
});

export function formatSlot(startTime: string, endTime: string) {
  const [start, end] = [new Date(startTime), new Date(endTime)];
  const [startDate, endDate] = [dateFormat.format(start), dateFormat.format(end)];
  const endDay = startDate === endDate ? "" : `${endDate}, `;
  return `${startDate}, ${timeFormat.format(start)} – ${endDay}${timeFormat.format(end)}`;
}

/** Converts a datetime-local input value, read as campus time, to ISO 8601. */
export function campusTimeToIso(value: string) {
  return new Date(`${value}:00${UTC_OFFSET}`).toISOString();
}
