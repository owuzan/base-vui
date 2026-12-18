export function clamp(value: number, min = -Infinity, max = Infinity): number {
  return Math.min(Math.max(value, min), max)
}

/** Number of decimal places of `value`, including exponent notation (`1e-7` gives 7). */
export function getDecimalPrecision(value: number): number {
  if (!Number.isFinite(value)) return 0
  if (Math.abs(value) < 1) {
    const parts = value.toExponential().split('e-')
    const mantissa = parts[0].split('.')[1]
    return (mantissa ? mantissa.length : 0) + (parts[1] ? parseInt(parts[1], 10) : 0)
  }
  const decimals = value.toString().split('.')[1]
  return decimals ? decimals.length : 0
}

/** Moves the decimal point by `exponentDelta` places without binary arithmetic (`shiftDecimal(1.1, -2)` gives `0.011`). */
export function shiftDecimal(value: number, exponentDelta: number): number {
  if (exponentDelta === 0) return value
  const [coefficient, exponent = '0'] = String(value).split('e')
  return Number(`${coefficient}e${Number(exponent) + exponentDelta}`)
}

/** Rounds away floating point noise (`0.1 + 0.2` gives `0.3`) to `precision` decimals. */
export function roundToPrecision(value: number, precision: number): number {
  return Number(value.toFixed(Math.min(Math.max(precision, 0), 100)))
}

/** Snaps `value` to the nearest `min + k * step`. */
export function roundValueToStep(value: number, step: number, min = 0): number {
  if (!(step > 0)) return value
  const nearest = Math.round((value - min) / step) * step + min
  return roundToPrecision(nearest, Math.max(getDecimalPrecision(step), getDecimalPrecision(min)))
}
