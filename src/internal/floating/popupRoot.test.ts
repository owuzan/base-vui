import { describe, expect, it, vi } from 'vitest'
import { page } from 'vitest/browser'
import { render } from 'vitest-browser-vue'
import { defineComponent, h, nextTick, ref, shallowRef } from 'vue'
import { createPopupHandle } from './handle'
import PopupViewport from './PopupViewport.vue'
import { usePopupActionsRef, usePopupOpenChange, type PopupRootActions } from './popupRoot'
import { getActivationDirection, type PopupViewportSource } from './usePopupViewport'

function box(left: number, top: number) {
  const el = document.createElement('div')
  el.style.cssText = `position: fixed; left: ${left}px; top: ${top}px; width: 20px; height: 20px`
  document.body.appendChild(el)
  return el
}

describe('getActivationDirection', () => {
  it('reports horizontal and vertical tokens with a 5px tolerance', () => {
    const a = box(100, 100)
    expect(getActivationDirection(a, box(200, 100))).toBe('right ')
    expect(getActivationDirection(a, box(0, 100))).toBe('left ')
    expect(getActivationDirection(a, box(100, 200))).toBe(' down')
    expect(getActivationDirection(a, box(0, 0))).toBe('left up')
    expect(getActivationDirection(a, box(104, 96))).toBe(' ')
  })
})

describe('PopupViewport', () => {
  it('without a source renders a static current container', async () => {
    await render(PopupViewport, {
      props: { instant: 'click' },
      attrs: { 'data-testid': 'vp' },
      slots: { default: () => 'Body' },
    })
    const vp = page.getByTestId('vp').element()
    expect(vp.getAttribute('data-instant')).toBe('click')
    expect(vp.querySelector('[data-current]')?.textContent).toBe('Body')
    expect(vp.hasAttribute('data-transitioning')).toBe(false)
  })

  it('snapshots the outgoing content when the active trigger changes while open', async () => {
    const a = box(10, 10)
    const b = box(10, 200)
    const trigger = shallowRef<HTMLElement | null>(a)
    const label = ref('A')
    const popup = shallowRef<HTMLElement | null>(null)
    const source: PopupViewportSource = {
      open: () => true,
      mounted: () => true,
      activeTrigger: () => trigger.value,
      popupEl: () => popup.value,
      positionerEl: () => popup.value?.parentElement ?? null,
    }
    await render(
      defineComponent({
        setup: () => () =>
          h('div', [
            h('div', { ref: popup }, [
              h(PopupViewport, { source, 'data-testid': 'vp' }, () => `Content ${label.value}`),
            ]),
          ]),
      }),
    )
    const vp = page.getByTestId('vp')
    await expect.poll(() => popup.value?.style.getPropertyValue('--popup-width')).toBe('auto')
    trigger.value = b
    label.value = 'B'
    await nextTick()
    expect(vp.element().getAttribute('data-activation-direction')).toBe(' down')
    expect(vp.element().hasAttribute('data-transitioning')).toBe(true)
    expect(vp.element().querySelector('[data-previous]')?.textContent).toBe('Content A')
    expect(vp.element().querySelector('[data-current]')?.textContent).toBe('Content B')
    await expect.element(vp).not.toHaveAttribute('data-transitioning')
    expect(vp.element().querySelector('[data-previous]')).toBeNull()
  })
})

describe('usePopupOpenChange', () => {
  it('builds cancelable details and falls back to the anchor trigger on close', () => {
    const anchor = box(0, 0)
    const emit = vi.fn()
    const { request, preventUnmount } = usePopupOpenChange<'a' | 'b'>({
      anchorTrigger: () => anchor,
      emit,
    })
    const details = request(false, 'a', undefined, undefined)!
    expect(details.trigger).toBe(anchor)
    details.preventUnmountOnClose()
    expect(preventUnmount()).toBe(true)
    request(true, 'b', undefined, undefined)
    expect(preventUnmount()).toBe(false)
    emit.mockImplementationOnce((_open, d) => d.cancel())
    expect(request(true, 'b', undefined, anchor)).toBeNull()
  })
})

describe('usePopupActionsRef', () => {
  it('assigns actions to a ref or a callback and clears them on dispose', async () => {
    const target = ref<PopupRootActions | null>(null)
    const callback = vi.fn()
    const actions: PopupRootActions = { close: vi.fn(), unmount: vi.fn() }
    const { unmount } = await render(
      defineComponent({
        setup() {
          usePopupActionsRef(() => target, actions)
          usePopupActionsRef(() => callback, actions)
          return () => null
        },
      }),
    )
    expect(target.value?.close).toBe(actions.close)
    expect(callback).toHaveBeenLastCalledWith(actions)
    unmount()
    expect(target.value).toBeNull()
    expect(callback).toHaveBeenLastCalledWith(null)
  })
})

describe('createPopupHandle', () => {
  it('throws for an unknown trigger id only when anchored and a root is attached', () => {
    const anchored = createPopupHandle('Thing')
    expect(() => anchored.open('missing')).not.toThrow()
    const open = vi.fn()
    anchored.store.actions.value = { open, close: vi.fn(), isOpen: () => false }
    expect(() => anchored.open('missing')).toThrow(/ThingHandle.open\(\).*"missing"/)
    anchored.open(null)
    expect(open).toHaveBeenCalledWith(undefined)

    const plain = createPopupHandle()
    plain.store.actions.value = { open, close: vi.fn(), isOpen: () => false }
    expect(() => plain.open('missing')).not.toThrow()
  })
})
