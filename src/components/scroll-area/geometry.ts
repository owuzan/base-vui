import type { ScrollAreaOrientation } from './context'

function sum(
  style: CSSStyleDeclaration,
  a: 'paddingTop' | 'paddingLeft',
  b: 'paddingBottom' | 'paddingRight',
) {
  return (parseFloat(style[a]) || 0) + (parseFloat(style[b]) || 0)
}

/** Inner length of a scrollbar track along its orientation, plus its leading padding. */
export function getTrack(bar: HTMLElement, orientation: ScrollAreaOrientation) {
  const style = getComputedStyle(bar)
  if (orientation === 'vertical') {
    return {
      length: bar.clientHeight - sum(style, 'paddingTop', 'paddingBottom'),
      start: parseFloat(style.paddingTop) || 0,
    }
  }
  return {
    length: bar.clientWidth - sum(style, 'paddingLeft', 'paddingRight'),
    start: parseFloat(style.paddingLeft) || 0,
  }
}

export function getMaxScroll(viewport: HTMLElement, orientation: ScrollAreaOrientation) {
  return orientation === 'vertical'
    ? viewport.scrollHeight - viewport.clientHeight
    : viewport.scrollWidth - viewport.clientWidth
}
