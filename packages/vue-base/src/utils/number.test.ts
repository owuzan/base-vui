import { describe, expect, it } from 'vitest'
import { createChangeDetails } from './changeEventDetails'
import {
  clamp,
  getDecimalPrecision,
  roundToPrecision,
  roundValueToStep,
  shiftDecimal,
} from './number'

describe('number helpers', () => {
  it('clamp', () => {
    expect(clamp(5, 0, 3)).toBe(3)
    expect(clamp(-1, 0, 3)).toBe(0)
    expect(clamp(2)).toBe(2)
  })

  it('getDecimalPrecision', () => {
    expect(getDecimalPrecision(1)).toBe(0)
    expect(getDecimalPrecision(0.1)).toBe(1)
    expect(getDecimalPrecision(2.25)).toBe(2)
    expect(getDecimalPrecision(1e-7)).toBe(7)
    expect(getDecimalPrecision(Infinity)).toBe(0)
  })

  it('shiftDecimal', () => {
    expect(shiftDecimal(1.1, -2)).toBe(0.011)
    expect(shiftDecimal(0.7, 1)).toBe(7)
    expect(shiftDecimal(1e-7, 7)).toBe(1)
    expect(shiftDecimal(5, 0)).toBe(5)
  })

  it('roundToPrecision and roundValueToStep', () => {
    expect(roundToPrecision(0.1 + 0.2, 1)).toBe(0.3)
    expect(roundValueToStep(7, 5)).toBe(5)
    expect(roundValueToStep(8, 5)).toBe(10)
    expect(roundValueToStep(0.31, 0.1)).toBe(0.3)
    expect(roundValueToStep(4, 3, 1)).toBe(4)
    expect(roundValueToStep(5.4, 3, 1)).toBe(4)
    expect(roundValueToStep(3, 0)).toBe(3)
  })
})

describe('createChangeDetails', () => {
  it('creates cancelable details with reason, trigger and extra fields', () => {
    const button = document.createElement('button')
    const event = new Event('click')
    const details = createChangeDetails('keyboard', event, { activeThumbIndex: 1 }, button)
    expect(details.reason).toBe('keyboard')
    expect(details.event).toBe(event)
    expect(details.trigger).toBe(button)
    expect(details.activeThumbIndex).toBe(1)
    expect(details.isCanceled).toBe(false)
    details.cancel()
    expect(details.isCanceled).toBe(true)
    details.allowPropagation()
    expect(details.isPropagationAllowed).toBe(true)
  })
})
