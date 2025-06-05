/* @param input  A Date object, an ISO‐8601 string, or a millisecond timestamp.
 * @param locale Optional BCP 47 locale (default: en-GB).
 * @returns      A formatted date like "12 June 2025".
 */
export function formatDate(input: Date | string | number, locale: string = "en-GB"): string {
  // If input is a string or number, convert to a Date instance
  const d = input instanceof Date ? input : typeof input === "number" ? new Date(input) : new Date(input)

  // If it’s invalid, return an empty string
  if (Number.isNaN(d.getTime())) {
    return ""
  }

  return new Intl.DateTimeFormat(locale, {
    day: "2-digit",
    month: "long",
    year: "numeric",
  }).format(d)
}

/* Formatted date string -> Date type (UTC) */
export function parseFormattedDate(str: string): Date | null {
  const [dayStr, monthStr, yearStr] = str.trim().split(/\s+/)
  const day = Number(dayStr)
  const year = Number(yearStr)
  const month = (() => {
    /* month name -> month index */
    const tmp = new Date(`${monthStr} 1 2000`)
    return Number.isNaN(tmp.getTime()) ? -1 : tmp.getMonth()
  })()

  if (!day || !year || month < 0 || day > 31) return null

  return new Date(Date.UTC(year, month, day))
}
