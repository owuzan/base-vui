/** Scrolls `scroller` the minimum amount needed to fully show `el`, without scrolling ancestors. */
export function scrollIntoViewNearest(scroller: HTMLElement, el: HTMLElement) {
  const scrollerRect = scroller.getBoundingClientRect()
  const rect = el.getBoundingClientRect()
  if (rect.top < scrollerRect.top) {
    scroller.scrollTop -= scrollerRect.top - rect.top
  } else if (rect.bottom > scrollerRect.bottom) {
    scroller.scrollTop += rect.bottom - scrollerRect.bottom
  }
}
