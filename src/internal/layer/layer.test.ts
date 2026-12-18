import { describe, expect, it, vi } from 'vitest'
import { page, userEvent } from 'vitest/browser'
import { render } from 'vitest-browser-vue'
import { defineComponent, h, nextTick, ref } from 'vue'
import TestPopup from '../../../tests/fixtures/TestPopup.vue'
import { openLayers } from './layerTree'
import { TOAST_VIEWPORT_ATTRIBUTE } from './exempt'
import { useLayer } from './useLayer'

const popup = (name: string) => page.getByTestId(`${name}-popup`)
const trigger = (name: string) => page.getByTestId(`${name}-trigger`)
const outside = () => page.getByTestId('outside')

async function renderTemplate(template: string, setup: () => Record<string, unknown> = () => ({})) {
  return render({ components: { TestPopup }, template, setup })
}

describe('layer: outside press', () => {
  it('dismisses on outside press, not on inside press, and the trigger toggles', async () => {
    const onChange = vi.fn()
    await renderTemplate(
      `<button data-testid="outside">outside</button>
       <TestPopup name="a" @open-change="onChange"><button>inside</button></TestPopup>`,
      () => ({ onChange }),
    )
    await userEvent.click(trigger('a'))
    await expect.element(popup('a')).toBeInTheDocument()

    await userEvent.click(page.getByRole('button', { name: 'inside' }))
    await expect.element(popup('a')).toBeInTheDocument()

    await userEvent.click(trigger('a'))
    await expect.element(popup('a')).not.toBeInTheDocument()
    expect(onChange).toHaveBeenLastCalledWith(false, 'trigger-press')

    await userEvent.click(trigger('a'))
    await userEvent.click(outside())
    await expect.element(popup('a')).not.toBeInTheDocument()
    expect(onChange).toHaveBeenLastCalledWith(false, 'outside-press')
  })

  it('respects dismissOnOutsidePress=false', async () => {
    await renderTemplate(
      `<button data-testid="outside">outside</button>
       <TestPopup name="a" default-open :dismiss-on-outside-press="false" />`,
    )
    await userEvent.click(outside())
    await expect.element(popup('a')).toBeInTheDocument()
  })

  it('pressing inside a portaled child layer never dismisses the parent', async () => {
    await renderTemplate(`
      <button data-testid="outside">outside</button>
      <TestPopup name="parent" default-open>
        <button>parent content</button>
        <TestPopup name="child" default-open><button>child content</button></TestPopup>
      </TestPopup>`)
    // The child is teleported to body, outside the parent popup's DOM subtree.
    expect(popup('parent').element().contains(popup('child').element())).toBe(false)

    await userEvent.click(page.getByRole('button', { name: 'child content' }))
    await expect.element(popup('parent')).toBeInTheDocument()
    await expect.element(popup('child')).toBeInTheDocument()

    await userEvent.click(page.getByRole('button', { name: 'parent content' }))
    await expect.element(popup('child')).not.toBeInTheDocument()
    await expect.element(popup('parent')).toBeInTheDocument()
  })

  it('outside press closes the whole non-modal chain', async () => {
    await renderTemplate(`
      <button data-testid="outside">outside</button>
      <TestPopup name="a" default-open>
        <TestPopup name="b" default-open>
          <TestPopup name="c" default-open />
        </TestPopup>
      </TestPopup>`)
    await userEvent.click(outside())
    await expect.element(popup('a')).not.toBeInTheDocument()
    expect(document.querySelector('[data-testid$="-popup"]')).toBeNull()
  })

  it('a modal layer absorbs outside presses for the layers beneath it', async () => {
    await renderTemplate(`
      <button data-testid="outside">outside</button>
      <TestPopup name="parent" default-open modal>
        <button>parent content</button>
        <TestPopup name="child" default-open modal><button>child content</button></TestPopup>
      </TestPopup>`)
    await userEvent.click(outside())
    await expect.element(popup('child')).not.toBeInTheDocument()
    await expect.element(popup('parent')).toBeInTheDocument()
    await userEvent.click(outside())
    await expect.element(popup('parent')).not.toBeInTheDocument()
  })

  it('a modal layer blocks the whole press gesture on content beneath it', async () => {
    const onUnder = vi.fn()
    await renderTemplate(
      `<button data-testid="under" @pointerdown="onUnder" @mousedown="onUnder" @click="onUnder"
         @mouseenter="onUnder">under</button>
       <TestPopup name="a" default-open modal />`,
      () => ({ onUnder }),
    )
    await userEvent.hover(page.getByTestId('under'))
    await userEvent.click(page.getByTestId('under'))
    await expect.element(popup('a')).not.toBeInTheDocument()
    expect(onUnder).not.toHaveBeenCalled()
    expect(document.activeElement).not.toBe(page.getByTestId('under').element())
    // Programmatic clicks are not user presses and are never blocked.
    await renderTemplate(`<TestPopup name="b" default-open modal />`)
    ;(page.getByTestId('under').element() as HTMLElement).click()
    expect(onUnder).toHaveBeenCalledTimes(1)
  })

  it('a press that starts inside a modal layer still releases outside it', async () => {
    const onRelease = vi.fn()
    document.addEventListener('mouseup', onRelease)
    await renderTemplate(`
      <button data-testid="under">under</button>
      <TestPopup name="a" default-open modal><button data-testid="inside">inside</button></TestPopup>`)
    await userEvent.dragAndDrop(page.getByTestId('inside'), page.getByTestId('under'))
    document.removeEventListener('mouseup', onRelease)
    expect(onRelease).toHaveBeenCalled()
    await expect.element(popup('a')).toBeInTheDocument()
  })

  it('child layers, layers opened above a modal layer and toast viewports stay interactive', async () => {
    const onChild = vi.fn()
    const onToast = vi.fn()
    await renderTemplate(
      `<div ${TOAST_VIEWPORT_ATTRIBUTE}><button data-testid="toast" @click="onToast">t</button></div>
       <TestPopup name="parent" default-open modal>
         <TestPopup name="child" default-open><button @click="onChild">child content</button></TestPopup>
       </TestPopup>`,
      () => ({ onChild, onToast }),
    )
    await userEvent.click(page.getByRole('button', { name: 'child content' }))
    await userEvent.click(page.getByTestId('toast'))
    expect(onChild).toHaveBeenCalledTimes(1)
    expect(onToast).toHaveBeenCalledTimes(1)
    await expect.element(popup('parent')).toBeInTheDocument()
  })

  it('unrelated sibling layers close independently', async () => {
    await renderTemplate(`
      <button data-testid="outside">outside</button>
      <TestPopup name="a" default-open><button>in a</button></TestPopup>
      <TestPopup name="b" default-open><button>in b</button></TestPopup>`)
    await userEvent.click(page.getByRole('button', { name: 'in a' }))
    await expect.element(popup('b')).not.toBeInTheDocument()
    await expect.element(popup('a')).toBeInTheDocument()
  })
})

describe('layer: escape', () => {
  it('closes only the topmost layer per key press and stops propagation', async () => {
    const windowListener = vi.fn()
    window.addEventListener('keydown', windowListener)
    await renderTemplate(`
      <TestPopup name="a" default-open>
        <TestPopup name="b" default-open>
          <button>deep</button>
        </TestPopup>
      </TestPopup>`)
    ;(page.getByRole('button', { name: 'deep' }).element() as HTMLElement).focus()

    await userEvent.keyboard('{Escape}')
    await expect.element(popup('b')).not.toBeInTheDocument()
    await expect.element(popup('a')).toBeInTheDocument()
    expect(windowListener).not.toHaveBeenCalled()

    await userEvent.keyboard('{Escape}')
    await expect.element(popup('a')).not.toBeInTheDocument()
    window.removeEventListener('keydown', windowListener)
  })

  it('uses opening order, not tree order, for the topmost layer', async () => {
    const bOpen = ref(false)
    await renderTemplate(
      `<TestPopup name="a" default-open />
       <TestPopup name="b" v-model:open="bOpen" />`,
      () => ({ bOpen }),
    )
    bOpen.value = true
    await expect.element(popup('b')).toHaveAttribute('data-topmost', '')
    await expect.element(popup('a')).not.toHaveAttribute('data-topmost')
    await userEvent.keyboard('{Escape}')
    await expect.element(popup('b')).not.toBeInTheDocument()
    await expect.element(popup('a')).toHaveAttribute('data-topmost', '')
  })

  it('does nothing when the topmost layer disables escape', async () => {
    await renderTemplate(`
      <TestPopup name="a" default-open>
        <TestPopup name="b" default-open :dismiss-on-escape="false" />
      </TestPopup>`)
    await userEvent.keyboard('{Escape}')
    await expect.element(popup('b')).toBeInTheDocument()
    await expect.element(popup('a')).toBeInTheDocument()
  })

  it('ignores Escape that a component already handled (defaultPrevented)', async () => {
    await renderTemplate(`
      <TestPopup name="a" default-open>
        <input aria-label="field" @keydown.esc.prevent />
      </TestPopup>`)
    await userEvent.click(page.getByRole('textbox', { name: 'field' }))
    await userEvent.keyboard('{Escape}')
    await expect.element(popup('a')).toBeInTheDocument()
  })
})

describe('layer: tree state', () => {
  it('exposes isTopmost and hasOpenChildLayers', async () => {
    const childOpen = ref(false)
    await renderTemplate(
      `<TestPopup name="parent" default-open>
        <TestPopup name="child" v-model:open="childOpen" />
      </TestPopup>`,
      () => ({ childOpen }),
    )
    await expect.element(popup('parent')).toHaveAttribute('data-topmost', '')
    await expect.element(popup('parent')).not.toHaveAttribute('data-nested-open')
    childOpen.value = true
    await expect.element(popup('parent')).toHaveAttribute('data-nested-open', '')
    await expect.element(popup('parent')).not.toHaveAttribute('data-topmost')
    await expect.element(popup('child')).toHaveAttribute('data-topmost', '')
  })

  it('tracks open direct children by kind', async () => {
    let api!: ReturnType<typeof useLayer>
    const childOpen = ref(true)
    const Child = defineComponent({
      setup() {
        useLayer({ open: childOpen, elements: [], kind: 'dialog' })
        return () => null
      },
    })
    await render({
      setup() {
        api = useLayer({ open: true, elements: [] })
        return () => h(Child)
      },
    })
    expect(api.openChildren.value.map((l) => l.kind)).toEqual(['dialog'])
    childOpen.value = false
    await nextTick()
    expect(api.openChildren.value).toEqual([])
  })

  it('removes layers from the open stack on unmount', async () => {
    const before = openLayers.length
    const screen = await renderTemplate(`<TestPopup name="a" default-open />`)
    expect(openLayers.length).toBe(before + 1)
    await screen.unmount()
    expect(openLayers.length).toBe(before)
  })
})

describe('layer: toast viewport exemption', () => {
  it('pressing inside a toast viewport never dismisses any layer', async () => {
    await renderTemplate(`
      <div ${TOAST_VIEWPORT_ATTRIBUTE}><button data-testid="toast-action">toast</button></div>
      <button data-testid="outside">outside</button>
      <TestPopup name="a" default-open>
        <TestPopup name="b" default-open modal />
      </TestPopup>`)
    await userEvent.click(page.getByTestId('toast-action'))
    await expect.element(popup('a')).toBeInTheDocument()
    await expect.element(popup('b')).toBeInTheDocument()
  })

  it('is never hidden by a modal layer and stays focusable', async () => {
    await renderTemplate(`
      <div data-testid="viewport" ${TOAST_VIEWPORT_ATTRIBUTE}><button data-testid="toast-action">toast</button></div>
      <button data-testid="outside">outside</button>
      <TestPopup name="a" default-open modal><button>in a</button></TestPopup>`)
    await expect.element(outside()).toHaveAttribute('aria-hidden', 'true')
    const viewport = page.getByTestId('viewport').element()
    expect(viewport.closest('[aria-hidden="true"]')).toBeNull()

    ;(page.getByTestId('toast-action').element() as HTMLElement).focus()
    await nextTick()
    expect(document.activeElement).toBe(page.getByTestId('toast-action').element())
  })
})
