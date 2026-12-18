import { describe, expect, it } from 'vitest'
import { formatNumber, formatNumberValue, formatRangeValue, valueToPercent } from './formatNumber'

describe('formatNumber', () => {
  it('formats with locale and options', () => {
    expect(formatNumber(1234.5, 'en-US')).toBe('1,234.5')
    expect(formatNumber(0.25, 'en-US', { style: 'percent' })).toBe('25%')
  })

  it('formatNumberValue defaults to percent and handles null', () => {
    expect(formatNumberValue(50, 'en-US')).toBe('50%')
    expect(formatNumberValue(null)).toBe('')
    expect(formatNumberValue(3, 'en-US', { style: 'unit', unit: 'gigabyte' })).toBe('3 GB')
  })

  it('valueToPercent maps and clamps', () => {
    expect(valueToPercent(5, 0, 10)).toBe(50)
    expect(valueToPercent(150, 100, 200)).toBe(50)
    expect(valueToPercent(-5, 0, 10)).toBe(0)
    expect(valueToPercent(50, 0, 10)).toBe(100)
    expect(valueToPercent(1, 1, 1)).toBe(0)
  })

  it('formatRangeValue formats the percentage of the range without format', () => {
    expect(formatRangeValue(100, 50, 'en-US')).toBe('50%')
    expect(formatRangeValue(100, 50, 'en-US', { style: 'decimal' })).toBe('100')
    expect(formatRangeValue(null, null)).toBe('')
  })
})
