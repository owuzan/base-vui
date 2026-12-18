import { clamp } from '../../utils'
import type { SliderThumbCollisionBehavior } from './context'

export interface ResolveThumbValueOptions {
  min: number
  max: number
  minDistance: number
  behavior: SliderThumbCollisionBehavior
}

/** Applies `value` to thumb `index` of a sorted list, honouring the collision behaviour. */
export function resolveThumbValues(
  values: readonly number[],
  index: number,
  value: number,
  { min, max, minDistance, behavior }: ResolveThumbValueOptions,
): { values: number[]; index: number } {
  const next = values.slice()
  const count = next.length
  if (count <= 1) return { values: [clamp(value, min, max)], index: 0 }

  if (behavior === 'push') {
    next[index] = clamp(value, min + index * minDistance, max - (count - 1 - index) * minDistance)
    for (let i = index + 1; i < count; i++) next[i] = Math.max(next[i], next[i - 1] + minDistance)
    for (let i = index - 1; i >= 0; i--) next[i] = Math.min(next[i], next[i + 1] - minDistance)
    return { values: next, index }
  }

  let active = index
  if (behavior === 'swap') {
    const movingUp = value > values[index]
    const order = next.map((v, i) => ({ v: i === index ? value : v, i }))
    order.sort((a, b) => {
      if (a.v !== b.v) return a.v - b.v
      if (a.i === index) return movingUp ? 1 : -1
      if (b.i === index) return movingUp ? -1 : 1
      return a.i - b.i
    })
    active = order.findIndex((entry) => entry.i === index)
    order.forEach((entry, i) => (next[i] = i === active ? values[index] : entry.v))
  }

  const lower = active > 0 ? next[active - 1] + minDistance : min
  const upper = active < count - 1 ? next[active + 1] - minDistance : max
  next[active] = clamp(value, Math.max(lower, min), Math.min(upper, max))
  return { values: next, index: active }
}

export function closestThumbIndex(values: readonly number[], value: number, enabled: boolean[]) {
  let closest = -1
  let distance = Infinity
  values.forEach((v, i) => {
    if (enabled[i] === false) return
    const d = Math.abs(v - value)
    if (d < distance || (d === distance && value > v)) {
      closest = i
      distance = d
    }
  })
  return closest
}
