import type { OTPFieldValidationType } from './context'

interface OTPValidationConfig {
  slotPattern: string
  rootPattern: (length: number) => string
  rejected: RegExp
  inputMode: 'numeric' | 'text'
}

const VALIDATION: Record<Exclude<OTPFieldValidationType, 'none'>, OTPValidationConfig> = {
  numeric: {
    slotPattern: '\\d{1}',
    rootPattern: (length) => `\\d{${length}}`,
    rejected: /[^\d]/g,
    inputMode: 'numeric',
  },
  alpha: {
    slotPattern: '[a-zA-Z]{1}',
    rootPattern: (length) => `[a-zA-Z]{${length}}`,
    rejected: /[^a-zA-Z]/g,
    inputMode: 'text',
  },
  alphanumeric: {
    slotPattern: '[a-zA-Z0-9]{1}',
    rootPattern: (length) => `[a-zA-Z0-9]{${length}}`,
    rejected: /[^a-zA-Z0-9]/g,
    inputMode: 'text',
  },
}

export function getOTPValidationConfig(type: OTPFieldValidationType) {
  return type === 'none' ? null : VALIDATION[type]
}

function applyValidation(value: string, config: OTPValidationConfig | null) {
  return config ? value.replace(config.rejected, '') : value
}

/** Strips whitespace and rejected characters, applies `normalizeValue` and clamps to `length`. */
export function normalizeOTPValueWithDetails(
  value: string | null | undefined,
  length: number,
  type: OTPFieldValidationType,
  normalizeValue?: (value: string) => string,
): readonly [value: string, rejected: boolean] {
  const stripped = (value ?? '').replace(/\s/g, '')
  const config = getOTPValidationConfig(type)
  let normalized = applyValidation(stripped, config)
  let rejected = stripped.length > normalized.length
  if (normalizeValue) {
    const custom = normalizeValue(normalized)
    rejected ||= normalized.length > custom.length
    normalized = applyValidation(custom, config)
    rejected ||= custom.length > normalized.length
  }
  // Code points, so multi-byte characters never split across slots.
  const chars = Array.from(normalized)
  const max = Math.max(length, 0)
  return [chars.slice(0, max).join(''), rejected || chars.length > max]
}

export function normalizeOTPValue(
  value: string | null | undefined,
  length: number,
  type: OTPFieldValidationType,
  normalizeValue?: (value: string) => string,
) {
  return normalizeOTPValueWithDetails(value, length, type, normalizeValue)[0]
}

export function replaceOTPValue(
  current: string,
  index: number,
  next: string,
  length: number,
  type: OTPFieldValidationType,
  normalizeValue?: (value: string) => string,
) {
  const inserted = normalizeOTPValue(next, length, type, normalizeValue)
  const merged = current.slice(0, index) + inserted + current.slice(index + inserted.length)
  return normalizeOTPValue(merged, length, type, normalizeValue)
}

export function removeOTPCharacter(current: string, index: number) {
  if (index < 0 || index >= current.length) return current
  return current.slice(0, index) + current.slice(index + 1)
}
