import type { ToastSwipeDirection } from './context'

const REVERSE_CANCEL_THRESHOLD = 10

export function getDisplacement(direction: ToastSwipeDirection, deltaX: number, deltaY: number) {
  if (direction === 'up') return -deltaY
  if (direction === 'down') return deltaY
  if (direction === 'left') return -deltaX
  return deltaX
}

/** Movement against a disallowed direction is damped with a square root. */
export function applyDirectionalDamping(
  deltaX: number,
  deltaY: number,
  directions: readonly ToastSwipeDirection[],
) {
  const damp = (delta: number, negative: ToastSwipeDirection, positive: ToastSwipeDirection) =>
    (delta < 0 && !directions.includes(negative)) || (delta > 0 && !directions.includes(positive))
      ? Math.sign(delta) * Math.abs(delta) ** 0.5
      : delta
  return { x: damp(deltaX, 'left', 'right'), y: damp(deltaY, 'up', 'down') }
}

export function updateSwipeCancelBaseline(
  baseline: { x: number; y: number },
  position: { x: number; y: number },
  movement: { x: number; y: number },
) {
  const axis = (pos: number, base: number, move: number) =>
    (move < 0 && pos > base) || (move > 0 && pos < base) ? pos : base
  return {
    x: axis(position.x, baseline.x, movement.x),
    y: axis(position.y, baseline.y, movement.y),
  }
}

/** Reversing a one-way swipe by 10px or more cancels the dismissal. */
export function shouldCancelReverseSwipe(
  directions: readonly ToastSwipeDirection[],
  maxDisplacement: number,
  currentDisplacement: number,
) {
  return (
    !(directions.includes('left') && directions.includes('right')) &&
    !(directions.includes('up') && directions.includes('down')) &&
    maxDisplacement - currentDisplacement >= REVERSE_CANCEL_THRESHOLD
  )
}

export function getDismissDirection(
  directions: readonly ToastSwipeDirection[],
  deltaX: number,
  deltaY: number,
  threshold: number,
) {
  return directions.find((direction) => getDisplacement(direction, deltaX, deltaY) > threshold)
}

/** Translation and scale of the element's computed `transform`. */
export function getElementTransform(element: HTMLElement) {
  const transform = getComputedStyle(element).transform
  let x = 0
  let y = 0
  let scale = 1
  const matrix = transform && transform !== 'none' && transform.match(/matrix(?:3d)?\(([^)]+)\)/)
  if (matrix) {
    const values = matrix[1].split(', ').map(parseFloat)
    if (values.length === 6) {
      x = values[4]
      y = values[5]
      scale = Math.sqrt(values[0] * values[0] + values[1] * values[1])
    } else if (values.length === 16) {
      x = values[12]
      y = values[13]
      scale = values[0]
    }
  }
  return { x, y, scale }
}
