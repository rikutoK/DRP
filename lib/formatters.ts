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
