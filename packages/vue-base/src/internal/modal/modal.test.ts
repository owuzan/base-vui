import { describe, expect, it } from 'vitest'
import { page } from 'vitest/browser'
import { render } from 'vitest-browser-vue'
import { defineComponent, h, nextTick, ref } from 'vue'
import TestPopup from '../../../tests/fixtures/TestPopup.vue'
import { useHideOthers } from './useHideOthers'
import { isScrollLocked, useScrollLock } from './useScrollLock'

const html = document.documentElement
const isHidden = (testId: string) =>
  !!page.getByTestId(testId).element().closest('[aria-hidden="true"]')

describe('useScrollLock', () => {
  it('is reference counted and nested-safe', async () => {
    const a = ref(false)
    const b = ref(false)
    const Lock = defineComponent({
      props: { active: Boolean },
      setup(props) {
        useScrollLock(() => props.active)
        return () => null
      },
    })
    const screen = await render({
      setup: () => () => [h(Lock, { active: a.value }), h(Lock, { active: b.value })],
    })
    html.style.overflow = 'auto'

    a.value = true
    await nextTick()
    expect(html.style.overflow).toBe('hidden')
    expect(html.hasAttribute('data-base-ui-scroll-locked')).toBe(true)
    b.value = true
    await nextTick()
    a.value = false
    await nextTick()
    expect(html.style.overflow).toBe('hidden')
    b.value = false
    await nextTick()
    expect(html.style.overflow).toBe('auto')
    expect(isScrollLocked()).toBe(false)

    a.value = true
    await nextTick()
    await screen.unmount()
    expect(html.style.overflow).toBe('auto')
    html.style.overflow = ''
  })

  it('compensates the scrollbar width on body', async () => {
    const tall = document.createElement('div')
    tall.style.height = '5000px'
    document.body.appendChild(tall)
    html.style.overflowY = 'scroll'
    const scrollbar = window.innerWidth - html.clientWidth
    const active = ref(false)
    await render({
      setup() {
        useScrollLock(active)
        return () => null
      },
    })
    active.value = true
    await nextTick()
    expect(document.body.style.paddingRight).toBe(scrollbar > 0 ? `${scrollbar}px` : '')
    active.value = false
    await nextTick()
    expect(document.body.style.paddingRight).toBe('')
    tall.remove()
    html.style.overflowY = ''
  })
})

describe('useHideOthers', () => {
  it('hides siblings of kept elements and restores previous values', async () => {
    const active = ref(false)
    const keep = ref<HTMLElement | null>(null)
    await render({
      setup() {
        useHideOthers(active, () => (keep.value ? [keep.value] : []))
        return { keep }
      },
      template: `
        <div data-testid="a">a</div>
        <div data-testid="pre" aria-hidden="false">pre</div>
        <section data-testid="wrapper"><div data-testid="sibling">s</div><div ref="keep" data-testid="keep">keep</div></section>`,
    })
    active.value = true
    await nextTick()
    const attr = (id: string) => page.getByTestId(id).element().getAttribute('aria-hidden')
    expect(attr('a')).toBe('true')
    expect(attr('pre')).toBe('true')
    expect(attr('sibling')).toBe('true')
    expect(attr('wrapper')).toBeNull()
    expect(attr('keep')).toBeNull()

    active.value = false
    await nextTick()
    expect(attr('a')).toBeNull()
    expect(attr('pre')).toBe('false')
    expect(attr('sibling')).toBeNull()
  })

  it('nested modals: only the topmost applies and the parent is restored after', async () => {
    const outerOpen = ref(false)
    const innerOpen = ref(false)
    await render({
      components: { TestPopup },
      setup: () => ({ outerOpen, innerOpen }),
      template: `
        <button data-testid="outside">outside</button>
        <TestPopup name="outer" v-model:open="outerOpen" modal>
          <TestPopup name="inner" v-model:open="innerOpen" modal />
        </TestPopup>`,
    })
    outerOpen.value = true
    await expect.poll(() => isHidden('outside')).toBe(true)
    expect(isHidden('outer-popup')).toBe(false)

    innerOpen.value = true
    await expect.poll(() => isHidden('outer-popup')).toBe(true)
    expect(isHidden('inner-popup')).toBe(false)
    expect(isHidden('outside')).toBe(true)

    innerOpen.value = false
    await expect.element(page.getByTestId('inner-popup')).not.toBeInTheDocument()
    await expect.poll(() => isHidden('outer-popup')).toBe(false)
    expect(isHidden('outside')).toBe(true)

    outerOpen.value = false
    await expect.poll(() => isHidden('outside')).toBe(false)
  })

  it('keeps portals of non-modal child layers visible', async () => {
    await render({
      components: { TestPopup },
      template: `
        <button data-testid="outside">outside</button>
        <TestPopup name="dialog" modal default-open>
          <TestPopup name="select" default-open />
        </TestPopup>`,
    })
    await expect.poll(() => isHidden('outside')).toBe(true)
    expect(isHidden('select-popup')).toBe(false)
    expect(isHidden('dialog-popup')).toBe(false)
  })

  it('supports inert mode', async () => {
    const keep = ref<HTMLElement | null>(null)
    await render({
      setup() {
        useHideOthers(true, () => (keep.value ? [keep.value] : []), { mode: 'inert' })
        return { keep }
      },
      template: `<div data-testid="other">x</div><div ref="keep">keep</div>`,
    })
    await expect.element(page.getByTestId('other')).toHaveAttribute('inert', '')
  })
})
