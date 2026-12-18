import { shiftDecimal } from '../../utils'

export const MINUS_SIGNS = ['-', '\u2212', '\u2012', '\u2013', '\u2014', '\uFE63', '\uFF0D']
const SPACE_LIKE = /[\s\u00A0\u202F\u2009]/

function toLocales(locale: Intl.LocalesArgument): string | string[] | undefined {
  return locale as string | string[] | undefined
}

/** Content-based key for `locale` + `format`, so new object identities with equal content match. */
export function getFormatKey(
  locale?: Intl.LocalesArgument,
  format?: Intl.NumberFormatOptions,
): string {
  const locales = locale == null ? [] : Array.isArray(locale) ? locale : [locale]
  const options = format
    ? Object.keys(format)
        .sort()
        .map((key) => [key, format[key as keyof Intl.NumberFormatOptions]])
    : null
  return JSON.stringify([locales.map(String), options])
}

/** Display formatter. Without `format`, fractions are kept instead of rounded to 3 digits. */
export function getNumberFormatter(
  locale?: Intl.LocalesArgument,
  format?: Intl.NumberFormatOptions,
): Intl.NumberFormat {
  return new Intl.NumberFormat(toLocales(locale), format ?? { maximumFractionDigits: 20 })
}

export interface NumberLocaleDetails {
  group: string
  decimal: string
  digits: string[]
  /** Every character the formatter can produce, plus ASCII digits and signs. */
  allowedChars: Set<string>
}

export function getNumberLocaleDetails(
  locale?: Intl.LocalesArgument,
  format?: Intl.NumberFormatOptions,
): NumberLocaleDetails {
  const formatter = getNumberFormatter(locale, format)
  const parts = new Intl.NumberFormat(toLocales(locale), { useGrouping: true }).formatToParts(
    1234567.5,
  )
  const group = parts.find((p) => p.type === 'group')?.value ?? ','
  const decimal = parts.find((p) => p.type === 'decimal')?.value ?? '.'
  const digitFormatter = new Intl.NumberFormat(toLocales(locale), { useGrouping: false })
  const digits = Array.from({ length: 10 }, (_, i) => digitFormatter.format(i))
  const allowedChars = new Set<string>([
    ...'0123456789+.,',
    ...MINUS_SIGNS,
    ...digits,
    group,
    decimal,
    ...formatter.format(-1234567.5),
    ...formatter.format(1234567.5),
  ])
  return { group, decimal, digits, allowedChars }
}

/** Parses text formatted with `Intl.NumberFormat` back to a number, or `null`. */
export function parseNumber(
  text: string,
  locale?: Intl.LocalesArgument,
  format?: Intl.NumberFormatOptions,
): number | null {
  const { group, decimal, digits } = getNumberLocaleDetails(locale, format)
  let s = text.trim()
  if (!s) return null

  digits.forEach((digit, i) => {
    if (digit !== String(i)) s = s.split(digit).join(String(i))
  })

  const negative = MINUS_SIGNS.some((sign) => s.includes(sign)) || /^\(.*\)$/.test(s)
  if (SPACE_LIKE.test(group)) s = s.replace(/[\s\u00A0\u202F\u2009]/g, '')
  else s = s.split(group).join('')
  if (decimal !== '.') s = s.split(decimal).join('.')
  s = s.replace(/[^\d.]/g, '')
  if (!/^\d*\.?\d*$/.test(s) || !/\d/.test(s)) return null

  let value = parseFloat(s)
  if (negative) value = -value
  if (format?.style === 'percent') value = shiftDecimal(value, -2)
  return Number.isFinite(value) ? value : null
}
