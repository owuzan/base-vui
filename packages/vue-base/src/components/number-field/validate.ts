import { clamp, getDecimalPrecision, shiftDecimal } from '../../utils'
import { parseNumber } from './parse'

const STEP_EPSILON_FACTOR = 1e-10
const MAX_FLOATING_POINT_CLEANUP_DELTA = 1e-10

type NumberFormatOptionsWithRounding = Intl.NumberFormatOptions & {
  roundingIncrement?: number
  roundingMode?: string
  roundingPriority?: string
}

const ROUNDING_OPTIONS = [
  'maximumFractionDigits',
  'minimumFractionDigits',
  'maximumSignificantDigits',
  'minimumSignificantDigits',
  'roundingIncrement',
  'roundingMode',
  'roundingPriority',
] as const

/** Whether `format` explicitly opts into rounding, rather than relying on Intl's defaults. */
export function hasNumberFormatRoundingOptions(
  format?: Intl.NumberFormatOptions,
): format is NumberFormatOptionsWithRounding {
  return (
    format != null &&
    ROUNDING_OPTIONS.some((option) => (format as NumberFormatOptionsWithRounding)[option] != null)
  )
}

function cleanWithinTolerance(
  value: number,
  tolerance: number,
  rounded = Number(value.toPrecision(15)),
) {
  return Math.abs(rounded - value) <= Math.min(tolerance, MAX_FLOATING_POINT_CLEANUP_DELTA)
    ? rounded
    : value
}

/** Cleans binary noise, or applies the explicit rounding options of `format`. */
export function removeFloatingPointErrors(value: number, format?: Intl.NumberFormatOptions) {
  if (!Number.isFinite(value)) return value
  if (!hasNumberFormatRoundingOptions(format)) {
    return cleanWithinTolerance(value, Number.EPSILON * Math.max(1, Math.abs(value)))
  }
  const formatter = new Intl.NumberFormat('en-US', {
    ...format,
    signDisplay: 'auto',
    currencySign: 'standard',
    notation: format.notation === 'compact' ? 'standard' : format.notation,
    useGrouping: false,
  })
  const roundedText = formatter.format(value)
  const roundedValue = parseNumber(roundedText, 'en-US', format)
  return roundedValue !== null && formatter.format(roundedValue) === roundedText
    ? roundedValue
    : value
}

function modulo(value: number, size: number) {
  const remainder = value % size
  return remainder < 0 ? remainder + size : remainder
}

// Recovers the short decimal of a noisy operand (7 * 0.1 is 0.7000000000000001) when the
// difference is negligible next to the step.
function stepOperand(value: number, step: number, places: number, snap = false) {
  if (getDecimalPrecision(value) <= places) return value
  const tolerance = Math.abs(step) * STEP_EPSILON_FACTOR
  if (snap) {
    const rounded = shiftDecimal(Math.round(shiftDecimal(value, places)), -places)
    return cleanWithinTolerance(value, tolerance, rounded)
  }
  return cleanWithinTolerance(value, Math.min(Number.EPSILON * Math.abs(value), tolerance))
}

function snapDistance(distance: number, step: number, nearest: boolean) {
  return (nearest ? Math.round : Math.floor)(distance / step) * step
}

// Steps in shifted integer space so decimal steps stay exact. Returns `undefined` when the
// integers are unsafe, so the caller falls back to floating-point arithmetic.
function stepExactly(
  previousValue: number,
  steps: number,
  step: number,
  base: number | undefined,
  nearest: boolean,
) {
  const stepPlaces = getDecimalPrecision(step)
  const gridBase = stepOperand(base ?? 0, step, stepPlaces)
  const gridPlaces = Math.max(stepPlaces, getDecimalPrecision(gridBase))
  const previous = stepOperand(previousValue, step, gridPlaces, base !== undefined && !nearest)
  const places = Math.max(getDecimalPrecision(previous), gridPlaces)

  const start = shiftDecimal(previous, places)
  const stride = shiftDecimal(step, places)
  const origin = shiftDecimal(gridBase, places)
  const delta = steps * stride
  let result = start + delta
  if (![start, stride, origin, delta, result].every(Number.isSafeInteger)) return undefined

  if (base !== undefined) {
    const size = Math.abs(stride)
    const offset = modulo(result, size) - modulo(origin, size)
    result += snapDistance(offset, stride, nearest) - offset
  }
  return Number.isSafeInteger(result) ? shiftDecimal(result, -places) : undefined
}

/**
 * Base UI's value validation. A `step` (signed) with `steps` moves the value; `base` enables
 * snapping (nearest tick for `small` alt-key steps, otherwise in the step direction). Explicit
 * rounding options of `format` always apply.
 */
export function toValidatedNumber(
  value: number | null,
  options: {
    step?: number
    steps?: number
    min: number
    max: number
    base?: number
    format?: Intl.NumberFormatOptions
    small: boolean
    clamp: boolean
  },
): number | null {
  if (value === null) return value
  const { step, steps, min, max, base, format, small } = options

  const target = step !== undefined && steps !== undefined ? value + step * steps : value
  const wholeMove = steps !== undefined && Number.isInteger(steps)
  const exactValue = step && wholeMove ? stepExactly(value, steps, step, base, small) : undefined

  let next =
    exactValue ??
    (step && base !== undefined
      ? base + snapDistance(target - base + step * STEP_EPSILON_FACTOR, step, small)
      : target)

  if (options.clamp) next = clamp(next, min, max)

  const explicitRounding = hasNumberFormatRoundingOptions(format)
  if ((step == null || exactValue !== undefined) && !explicitRounding) return next

  next = removeFloatingPointErrors(next, format)
  // Beyond the safe integer scale, cleanup can erase or reverse a whole step.
  if (wholeMove && !explicitRounding && Math.sign(next - value) !== Math.sign(target - value)) {
    next = target
  }
  return options.clamp ? clamp(next, min, max) : next
}
