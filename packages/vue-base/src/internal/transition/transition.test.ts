import { afterAll, beforeAll, describe, expect, it, vi } from 'vitest'
import { page } from 'vitest/browser'
import { render } from 'vitest-browser-vue'
import { defineComponent, h, nextTick, ref, shallowRef } from 'vue'
import { useOpenChangeComplete, useTransitionStatus } from './useTransitionStatus'

const style = document.createElement('style')
style.textContent = `
  .fade { transition: opacity 120ms linear; }
  .fade[data-starting-style], .fade[data-ending-style] { opacity: 0; }
  @keyframes enter { from { transform: scale(0.5) } to { transform: scale(1) } }
  @keyframes exit { from { opacity: 1 } to { opacity: 0 } }
  .anim[data-open] { animation: enter 120ms; }
  .anim[data-closing] { animation: exit 120ms forwards; }
`
beforeAll(() => document.head.appendChild(style))
afterAll(() => style.remove())

function setup(className: string) {
  const open = ref(false)
  const onComplete = vi.fn()
  const Comp = defineComponent({
    setup() {
      const el = shallowRef<HTMLElement | null>(null)
      const { mounted, transitionAttrs, transitionStatus } = useTransitionStatus(open, el, {
        onComplete,
      })
      return () =>
        mounted.value
          ? h('div', {
              ref: el,
              class: className,
              'data-testid': 'popup',
              'data-open': open.value ? '' : undefined,
              'data-closing': !open.value ? '' : undefined,
              'data-status': transitionStatus.value,
              ...transitionAttrs.value,
            })
          : null
    },
  })
  return { open, onComplete, Comp }
}

const popup = () => page.getByTestId('popup')

describe('useTransitionStatus', () => {
  it('CSS transitions: starting style for the first frame, ending style until finished', async () => {
    const { open, onComplete, Comp } = setup('fade')
    await render(Comp)
    expect(document.querySelector('[data-testid="popup"]')).toBeNull()

    open.value = true
    await nextTick()
    expect(popup().element().hasAttribute('data-starting-style')).toBe(true)
    await expect.element(popup()).not.toHaveAttribute('data-starting-style')
    expect(getComputedStyle(popup().element()).opacity).not.toBe('1')
    await expect.poll(() => onComplete.mock.calls).toEqual([[true]])
    expect(getComputedStyle(popup().element()).opacity).toBe('1')

    const started = performance.now()
    open.value = false
    await nextTick()
    expect(popup().element().hasAttribute('data-ending-style')).toBe(true)
    await new Promise((r) => setTimeout(r, 40))
    expect(document.querySelector('[data-testid="popup"]')).not.toBeNull()
    await expect.poll(() => document.querySelector('[data-testid="popup"]')).toBeNull()
    expect(performance.now() - started).toBeGreaterThanOrEqual(100)
    expect(onComplete).toHaveBeenLastCalledWith(false)
  })

  it('CSS animations: waits for keyframe animations before unmounting', async () => {
    const { open, onComplete, Comp } = setup('anim')
    await render(Comp)
    open.value = true
    await expect.poll(() => onComplete.mock.calls).toEqual([[true]])

    open.value = false
    await nextTick()
    await new Promise((r) => setTimeout(r, 40))
    expect(document.querySelector('[data-testid="popup"]')).not.toBeNull()
    await expect.poll(() => onComplete.mock.calls.length).toBe(2)
    expect(document.querySelector('[data-testid="popup"]')).toBeNull()
  })

  it('without animations unmounts right away', async () => {
    const { open, onComplete, Comp } = setup('')
    await render(Comp)
    open.value = true
    await expect.poll(() => onComplete.mock.calls).toEqual([[true]])
    open.value = false
    await expect.poll(() => document.querySelector('[data-testid="popup"]')).toBeNull()
    expect(onComplete).toHaveBeenLastCalledWith(false)
  })

  it('reopening during the exit cancels the unmount', async () => {
    const { open, onComplete, Comp } = setup('fade')
    await render(Comp)
    open.value = true
    await expect.poll(() => onComplete.mock.calls.length).toBe(1)
    open.value = false
    await nextTick()
    await new Promise((r) => setTimeout(r, 30))
    open.value = true
    await new Promise((r) => setTimeout(r, 200))
    expect(document.querySelector('[data-testid="popup"]')).not.toBeNull()
    expect(popup().element().hasAttribute('data-ending-style')).toBe(false)
    expect(onComplete.mock.calls.map((c) => c[0])).not.toContain(false)
  })

  it('is mounted and idle without starting style when initially open', async () => {
    const open = ref(true)
    let status: unknown
    await render({
      setup() {
        const el = shallowRef<HTMLElement | null>(null)
        const api = useTransitionStatus(open, el)
        status = api.transitionStatus.value
        return () =>
          api.mounted.value ? h('div', { ref: el, ...api.transitionAttrs.value }) : null
      },
    })
    expect(status).toBe('idle')
  })

  it('preventUnmount keeps the element mounted until unmount()', async () => {
    const open = ref(true)
    const onComplete = vi.fn()
    let api!: ReturnType<typeof useTransitionStatus>
    await render({
      setup() {
        const el = shallowRef<HTMLElement | null>(null)
        api = useTransitionStatus(open, el, { onComplete, preventUnmount: () => true })
        return () => (api.mounted.value ? h('div', { ref: el, 'data-testid': 'popup' }) : null)
      },
    })
    api.unmount()
    expect(api.mounted.value).toBe(true)
    open.value = false
    await new Promise((r) => setTimeout(r, 60))
    expect(document.querySelector('[data-testid="popup"]')).not.toBeNull()
    expect(onComplete).not.toHaveBeenCalled()
    api.unmount()
    await expect.poll(() => document.querySelector('[data-testid="popup"]')).toBeNull()
    expect(onComplete).toHaveBeenCalledExactlyOnceWith(false)
  })
})

describe('useOpenChangeComplete', () => {
  it('fires after the element finishes its transition', async () => {
    const open = ref(false)
    const onComplete = vi.fn()
    await render({
      setup() {
        const el = shallowRef<HTMLElement | null>(null)
        useOpenChangeComplete(open, el, onComplete)
        return () =>
          h('div', { ref: el, style: { transition: 'opacity 80ms', opacity: open.value ? 1 : 0 } })
      },
    })
    open.value = true
    await nextTick()
    expect(onComplete).not.toHaveBeenCalled()
    await expect.poll(() => onComplete.mock.calls).toEqual([[true]])
  })
})
