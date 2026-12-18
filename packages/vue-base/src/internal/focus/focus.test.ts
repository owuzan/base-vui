import { describe, expect, it } from 'vitest'
import { page, userEvent } from 'vitest/browser'
import { render } from 'vitest-browser-vue'
import { defineComponent, h, nextTick, ref } from 'vue'
import TestPopup from '../../../tests/fixtures/TestPopup.vue'
import { TOAST_VIEWPORT_ATTRIBUTE } from '../layer'
import { useFocusScope } from '.'

const popup = (name: string) => page.getByTestId(`${name}-popup`)
const trigger = (name: string) => page.getByTestId(`${name}-trigger`)
const button = (name: string) => page.getByRole('button', { name, exact: true })
const active = () => document.activeElement

async function renderTemplate(template: string, setup: () => Record<string, unknown> = () => ({})) {
  return render({ components: { TestPopup }, template, setup })
}

describe('focus scope: modal trap', () => {
  it('focuses the first tabbable, cycles Tab and Shift+Tab, and restores focus to the trigger', async () => {
    await renderTemplate(`
      <button>before</button>
      <TestPopup name="a" modal>
        <button>first</button>
        <button>second</button>
        <button>last</button>
      </TestPopup>
      <button>after</button>`)
    await userEvent.click(trigger('a'))
    await expect.poll(active).toBe(button('first').element())

    await userEvent.tab()
    await userEvent.tab()
    expect(active()).toBe(button('last').element())
    await userEvent.tab()
    expect(active()).toBe(button('first').element())
    await userEvent.tab({ shift: true })
    expect(active()).toBe(button('last').element())

    await userEvent.keyboard('{Escape}')
    await expect.element(popup('a')).not.toBeInTheDocument()
    expect(active()).toBe(trigger('a').element())
  })

  it('pulls focus back when it moves outside programmatically', async () => {
    await renderTemplate(`
      <button data-testid="outside">outside</button>
      <TestPopup name="a" modal><button>inside</button></TestPopup>`)
    await userEvent.click(trigger('a'))
    await expect.poll(active).toBe(button('inside').element())
    ;(page.getByTestId('outside').element() as HTMLElement).focus()
    expect(active()).toBe(button('inside').element())
  })

  it('focuses the popup itself when it has no tabbable content and keeps Tab on it', async () => {
    await renderTemplate(`<TestPopup name="a" modal>text only</TestPopup>`)
    await userEvent.click(trigger('a'))
    await expect.poll(active).toBe(popup('a').element())
    await userEvent.tab()
    expect(active()).toBe(popup('a').element())
  })

  it('non-modal scopes move focus in but do not trap', async () => {
    await renderTemplate(`
      <TestPopup name="a" :portal="false"><button>inside</button></TestPopup>
      <button>after</button>`)
    await userEvent.click(trigger('a'))
    await expect.poll(active).toBe(button('inside').element())
    await userEvent.tab()
    expect(active()).toBe(button('after').element())
  })
})

describe('focus scope: initialFocus / finalFocus', () => {
  it('accepts an element ref for initialFocus and finalFocus', async () => {
    const initial = ref<HTMLElement | null>(null)
    const final = ref<HTMLElement | null>(null)
    await renderTemplate(
      `<button ref="final">final target</button>
       <TestPopup name="a" modal :initial-focus="initial" :final-focus="final">
         <button>first</button>
         <button ref="initial">second</button>
       </TestPopup>`,
      () => ({ initial, final }),
    )
    await userEvent.click(trigger('a'))
    await expect.poll(active).toBe(button('second').element())
    await userEvent.keyboard('{Escape}')
    await expect.poll(active).toBe(page.getByText('final target').element())
  })

  it('initialFocus=false leaves focus where it was; finalFocus=false does not move focus', async () => {
    await renderTemplate(
      `<TestPopup name="a" :initial-focus="false" :final-focus="false"><button>inside</button></TestPopup>`,
    )
    await userEvent.click(trigger('a'))
    await nextTick()
    expect(active()).toBe(trigger('a').element())
    ;(button('inside').element() as HTMLElement).focus()
    await userEvent.keyboard('{Escape}')
    await expect.element(popup('a')).not.toBeInTheDocument()
    expect(active()).toBe(document.body)
  })

  it('calls an initialFocus function with the interaction type', async () => {
    const types: unknown[] = []
    const target = ref<HTMLElement | null>(null)
    await renderTemplate(
      `<TestPopup name="a" :initial-focus="pick"><button>one</button><button ref="target">two</button></TestPopup>`,
      () => ({
        target,
        pick: (type: unknown) => {
          types.push(type)
          return target.value
        },
      }),
    )
    await userEvent.click(trigger('a'))
    await expect.poll(active).toBe(button('two').element())
    expect(types).toEqual(['mouse'])
  })
  it('reads a reactive defaultInitialFocus when the scope activates', async () => {
    const active = ref(false)
    const mode = ref<'first-tabbable' | 'container'>('container')
    const container = ref<HTMLElement | null>(null)
    const Scope = defineComponent(() => {
      useFocusScope({ active, container, defaultInitialFocus: () => mode.value })
      return () =>
        active.value
          ? h('div', { ref: container, tabindex: -1, 'data-testid': 'scope' }, [h('button', 'in')])
          : null
    })
    await render(Scope)
    active.value = true
    await expect.element(page.getByTestId('scope')).toHaveFocus()
    active.value = false
    await nextTick()
    mode.value = 'first-tabbable'
    active.value = true
    await expect.element(button('in')).toHaveFocus()
  })
})

describe('focus scope: layers', () => {
  it('yields to a descendant layer portaled outside the trapped container', async () => {
    await renderTemplate(`
      <TestPopup name="dialog" modal>
        <button>dialog button</button>
        <TestPopup name="menu"><button>menu item</button><button>menu item 2</button></TestPopup>
      </TestPopup>`)
    await userEvent.click(trigger('dialog'))
    await userEvent.click(trigger('menu'))
    await expect.poll(active).toBe(button('menu item').element())
    expect(popup('dialog').element().contains(popup('menu').element())).toBe(false)

    await userEvent.tab()
    expect(active()).toBe(button('menu item 2').element())

    await userEvent.keyboard('{Escape}')
    await expect.element(popup('menu')).not.toBeInTheDocument()
    expect(active()).toBe(trigger('menu').element())
    await expect.element(popup('dialog')).toBeInTheDocument()
  })

  it('stacks nested modals and returns focus inside the parent when the child closes', async () => {
    await renderTemplate(`
      <button data-testid="outside">outside</button>
      <TestPopup name="outer" modal>
        <button>outer button</button>
        <TestPopup name="inner" modal><button>inner button</button></TestPopup>
      </TestPopup>`)
    await userEvent.click(trigger('outer'))
    await expect.poll(active).toBe(button('outer button').element())
    await userEvent.click(trigger('inner'))
    await expect.poll(active).toBe(button('inner button').element())

    // Focus may not escape the inner modal, not even into the outer one.
    ;(page.getByText('outer button').element() as HTMLElement).focus()
    expect(active()).toBe(button('inner button').element())
    await userEvent.tab()
    expect(active()).toBe(button('inner button').element())

    await userEvent.keyboard('{Escape}')
    await expect.element(popup('inner')).not.toBeInTheDocument()
    await expect.poll(active).toBe(trigger('inner').element())

    ;(page.getByTestId('outside').element() as HTMLElement).focus()
    expect(popup('outer').element().contains(active())).toBe(true)

    await userEvent.keyboard('{Escape}')
    await expect.element(popup('outer')).not.toBeInTheDocument()
    expect(active()).toBe(trigger('outer').element())
  })

  it('allows focus to move into the toast viewport while trapped', async () => {
    await renderTemplate(`
      <div ${TOAST_VIEWPORT_ATTRIBUTE}><button data-testid="toast">toast</button></div>
      <TestPopup name="a" modal><button>inside</button></TestPopup>`)
    await userEvent.click(trigger('a'))
    await expect.poll(active).toBe(button('inside').element())
    ;(page.getByTestId('toast').element() as HTMLElement).focus()
    expect(active()).toBe(page.getByTestId('toast').element())
  })
})
