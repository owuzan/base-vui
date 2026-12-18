import { describe, expect, it, vi } from 'vitest'
import { page, userEvent } from 'vitest/browser'
import { render } from 'vitest-browser-vue'
import { defineComponent, h, ref, shallowRef } from 'vue'
import { isLeavingTowardPopup, isPointInSafeArea, useHoverInteraction } from './useHoverInteraction'

const sleep = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms))

describe('safe area geometry', () => {
  const trigger = new DOMRect(100, 100, 100, 40)
  const popup = new DOMRect(50, 200, 200, 100)

  it('accepts points in the gap and the triangle towards the popup', () => {
    const apex = { x: 150, y: 140 }
    expect(isPointInSafeArea({ x: 150, y: 170 }, apex, trigger, popup)).toBe(true)
    expect(isPointInSafeArea({ x: 70, y: 195 }, apex, trigger, popup)).toBe(true)
    expect(isPointInSafeArea({ x: 20, y: 160 }, apex, trigger, popup)).toBe(false)
    expect(isPointInSafeArea({ x: 300, y: 150 }, apex, trigger, popup)).toBe(false)
  })

  it('handles popups on every side and overlapping rects', () => {
    const right = new DOMRect(250, 80, 100, 80)
    expect(isPointInSafeArea({ x: 225, y: 120 }, { x: 200, y: 120 }, trigger, right)).toBe(true)
    expect(isPointInSafeArea({ x: 225, y: 60 }, { x: 200, y: 120 }, trigger, right)).toBe(false)
    const overlapping = new DOMRect(120, 110, 50, 50)
    expect(isPointInSafeArea({ x: 150, y: 150 }, { x: 150, y: 140 }, trigger, overlapping)).toBe(
      false,
    )
  })

  it('detects whether the pointer left through the edge facing the popup', () => {
    expect(isLeavingTowardPopup({ x: 150, y: 141 }, trigger, popup)).toBe(true)
    expect(isLeavingTowardPopup({ x: 150, y: 99 }, trigger, popup)).toBe(false)
    const top = new DOMRect(100, 0, 100, 50)
    expect(isLeavingTowardPopup({ x: 150, y: 99 }, trigger, top)).toBe(true)
  })
})

function renderHover(options: { delay?: number; closeDelay?: number; hoverable?: boolean } = {}) {
  const open = ref(false)
  const onOpenChange = vi.fn((value: boolean) => (open.value = value))
  const Comp = defineComponent({
    setup() {
      const popup = shallowRef<HTMLElement | null>(null)
      const trigger = shallowRef<HTMLElement | null>(null)
      const hover = useHoverInteraction({
        open: () => open.value,
        onOpenChange,
        popupElements: () => (popup.value ? [popup.value] : []),
        activeTrigger: () => trigger.value,
        hoverable: () => options.hoverable ?? true,
      })
      const triggerProps = hover.triggerProps(() => ({
        delay: options.delay ?? 0,
        closeDelay: options.closeDelay ?? 0,
      }))
      const focusProps = hover.focusProps(() => ({}))
      return () => [
        h(
          'button',
          {
            ref: trigger,
            'data-testid': 'trigger',
            style: 'position:fixed; left:100px; top:100px; width:100px; height:40px',
            ...triggerProps,
            ...focusProps,
          },
          'trigger',
        ),
        open.value
          ? h('div', {
              ref: popup,
              'data-testid': 'popup',
              style: 'position:fixed; left:50px; top:200px; width:200px; height:100px',
            })
          : null,
        h('button', {
          'data-testid': 'far',
          style: 'position:fixed; left:300px; top:20px; width:20px; height:20px',
        }),
      ]
    },
  })
  return { open, onOpenChange, screen: render(Comp) }
}

function pointer(type: string, target: Element, x: number, y: number, related?: Element | null) {
  target.dispatchEvent(
    new PointerEvent(type, {
      bubbles: type === 'pointermove',
      clientX: x,
      clientY: y,
      pointerType: 'mouse',
      relatedTarget: related ?? null,
    }),
  )
}

describe('useHoverInteraction', () => {
  it('opens after the delay and cancels when the pointer leaves first', async () => {
    const { onOpenChange, screen } = renderHover({ delay: 250 })
    await screen
    await userEvent.hover(page.getByTestId('trigger'))
    await userEvent.hover(page.getByTestId('far'))
    await sleep(300)
    expect(onOpenChange).not.toHaveBeenCalled()
    await userEvent.hover(page.getByTestId('trigger'))
    await expect.element(page.getByTestId('popup')).toBeInTheDocument()
    expect(onOpenChange).toHaveBeenCalledWith(
      true,
      'trigger-hover',
      expect.any(PointerEvent),
      page.getByTestId('trigger').element(),
    )
  })

  it('keeps the popup open while the pointer travels through the safe area', async () => {
    const { open, screen } = renderHover()
    await screen
    await userEvent.hover(page.getByTestId('trigger'))
    await expect.poll(() => open.value).toBe(true)
    const trigger = page.getByTestId('trigger').element()
    pointer('pointerleave', trigger, 150, 141, document.body)
    for (const y of [150, 165, 180, 195]) {
      pointer('pointermove', document.body, 150, y)
      await sleep(20)
    }
    expect(open.value).toBe(true)
    pointer('pointermove', document.body, 10, 150)
    expect(open.value).toBe(false)
  })

  it('closes after a grace period when the pointer rests in the safe area', async () => {
    const { open, screen } = renderHover()
    await screen
    await userEvent.hover(page.getByTestId('trigger'))
    await expect.poll(() => open.value).toBe(true)
    pointer('pointerleave', page.getByTestId('trigger').element(), 150, 141, document.body)
    pointer('pointermove', document.body, 150, 160)
    expect(open.value).toBe(true)
    await expect.poll(() => open.value).toBe(false)
  })

  it('closes immediately when leaving away from the popup, or when not hoverable', async () => {
    const { open, screen } = renderHover({ hoverable: false })
    await screen
    await userEvent.hover(page.getByTestId('trigger'))
    await expect.poll(() => open.value).toBe(true)
    pointer('pointerleave', page.getByTestId('trigger').element(), 150, 141, document.body)
    expect(open.value).toBe(false)
  })

  it('respects closeDelay and re-entering cancels the close', async () => {
    const { open, screen } = renderHover({ closeDelay: 250 })
    await screen
    await userEvent.hover(page.getByTestId('trigger'))
    await expect.poll(() => open.value).toBe(true)
    await userEvent.hover(page.getByTestId('far'))
    await sleep(30)
    expect(open.value).toBe(true)
    await userEvent.hover(page.getByTestId('trigger'))
    await sleep(300)
    expect(open.value).toBe(true)
    await userEvent.hover(page.getByTestId('far'))
    await expect.poll(() => open.value).toBe(false)
  })

  it('opens on keyboard focus and closes on blur', async () => {
    const { open, onOpenChange, screen } = renderHover()
    await screen
    await userEvent.click(page.getByTestId('far'))
    await userEvent.click(page.getByTestId('trigger'))
    expect(onOpenChange).not.toHaveBeenCalledWith(
      true,
      'trigger-focus',
      expect.anything(),
      expect.anything(),
    )
    ;(page.getByTestId('far').element() as HTMLElement).focus()
    await userEvent.hover(page.getByTestId('far'))
    await expect.poll(() => open.value).toBe(false)
    await userEvent.keyboard('{Shift>}{Tab}{/Shift}')
    await expect.poll(() => open.value).toBe(true)
    expect(onOpenChange).toHaveBeenLastCalledWith(
      true,
      'trigger-focus',
      expect.any(FocusEvent),
      page.getByTestId('trigger').element(),
    )
    ;(page.getByTestId('far').element() as HTMLElement).focus()
    await expect.poll(() => open.value).toBe(false)
  })
})
