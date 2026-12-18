/** Formats a number with `Intl.NumberFormat`. */
export function formatNumber(
  value: number,
  locale?: Intl.LocalesArgument,
  options?: Intl.NumberFormatOptions,
): string {
  return new Intl.NumberFormat(locale as string | string[] | undefined, options).format(value)
}

/** Meter/Progress value text: a percentage without `format`, `''` for `null`. */
export function formatNumberValue(
  value: number | null | undefined,
  locale?: Intl.LocalesArgument,
  format?: Intl.NumberFormatOptions,
): string {
  if (value == null) return ''
  if (!format) return formatNumber(value / 100, locale, { style: 'percent' })
  return formatNumber(value, locale, format)
}

/** Position of `value` within `[min, max]` as a percentage clamped to 0-100. */
export function valueToPercent(value: number, min: number, max: number): number {
  if (max === min) return 0
  return Math.min(100, Math.max(0, ((value - min) * 100) / (max - min)))
}

/** Meter/Progress text for an already clamped value: its percentage of the range without `format`. */
export function formatRangeValue(
  value: number | null,
  percentage: number | null,
  locale?: Intl.LocalesArgument,
  format?: Intl.NumberFormatOptions,
): string {
  if (value == null || percentage == null) return ''
  return format
    ? formatNumber(value, locale, format)
    : formatNumber(percentage / 100, locale, { style: 'percent' })
}
