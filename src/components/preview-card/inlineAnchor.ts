import type { VirtualElement } from '@floating-ui/vue'

interface LineRect {
  left: number
  top: number
  right: number
  bottom: number
}

function getLineRects(element: Element): LineRect[] {
  const lines: LineRect[] = []
  let previous: DOMRect | undefined
  for (const rect of Array.from(element.getClientRects()).sort((a, b) => a.top - b.top)) {
    if (!previous || rect.top - previous.top > previous.height / 2) {
      lines.push({ left: rect.left, top: rect.top, right: rect.right, bottom: rect.bottom })
    } else {
      const line = lines[lines.length - 1]
      line.left = Math.min(line.left, rect.left)
      line.right = Math.max(line.right, rect.right)
      line.bottom = Math.max(line.bottom, rect.bottom)
    }
    previous = rect
  }
  return lines
}

/**
 * For a link that wraps over several lines, anchors to the line that was hovered (like Base UI's
 * inline-rect positioning) instead of the bounding box of all lines.
 */
export function createInlineAnchor(trigger: HTMLElement, x: number, y: number): VirtualElement {
  const lineIndex = getLineRects(trigger).findIndex(
    (line) => x > line.left - 2 && x < line.right + 2 && y > line.top - 2 && y < line.bottom + 2,
  )
  return {
    contextElement: trigger,
    getBoundingClientRect: () => {
      const lines = getLineRects(trigger)
      const line = lines.length > 1 ? lines[lineIndex] : undefined
      if (!line) return trigger.getBoundingClientRect()
      return new DOMRect(line.left, line.top, line.right - line.left, line.bottom - line.top)
    },
  }
}
