import { describe, expect, it, vi } from 'vitest'
import { userEvent } from 'vitest/browser'
import { render } from 'vitest-browser-vue'
import { defineComponent, h, nextTick, ref } from 'vue'
import { dataAttr, dataAttrs } from './dataAttrs'
import { getTabbables } from './dom'
import { mergeProps } from './mergeProps'
import { useControllableState } from './useControllableState'
import { useEventListener } from './useEventListener'
import { useId } from './useId'
import { useTimeout } from './useTimeout'

describe('mergeProps', () => {
  it('merges class and style, later plain props win, undefined does not override', () => {
    const merged = mergeProps(
      { class: 'a', style: { color: 'red' }, id: 'one', title: 'keep' },
      { class: ['b', { c: true }], style: 'margin: 0', id: 'two', title: undefined },
    )
    expect(merged.class).toBe('a b c')
    expect(merged.style).toEqual({ color: 'red', margin: '0' })
    expect(merged.id).toBe('two')
    expect(merged.title).toBe('keep')
  })

  it('chains event handlers in argument order', () => {
    const calls: string[] = []
    const merged = mergeProps(
      { onClick: () => calls.push('first') },
      { onClick: () => calls.push('second') },
      { onClick: [() => calls.push('third')] },
    )
    for (const fn of ([] as Array<() => void>).concat(merged.onClick as never)) fn()
    expect(calls).toEqual(['first', 'second', 'third'])
  })
})

describe('dataAttrs', () => {
  it('renders booleans as empty string or omits them', () => {
    expect(dataAttr(true)).toBe('')
    expect(dataAttr(false)).toBeUndefined()
    expect(dataAttrs({ open: true, disabled: false, side: 'top', nestedDialogOpen: true })).toEqual(
      {
        'data-open': '',
        'data-disabled': undefined,
        'data-side': 'top',
        'data-nested-dialog-open': '',
      },
    )
  })

  it('omits false attributes in the DOM', async () => {
    const screen = await render({
      setup: () => () =>
        h('div', { 'data-testid': 'el', ...dataAttrs({ open: true, closed: false }) }),
    })
    const el = screen.getByTestId('el').element()
    expect(el.getAttribute('data-open')).toBe('')
    expect(el.hasAttribute('data-closed')).toBe(false)
  })
})

describe('useControllableState', () => {
  it('is uncontrolled when the prop is undefined and emits changes', () => {
    const onChange = vi.fn()
    const state = useControllableState({ prop: () => undefined, defaultProp: false, onChange })
    expect(state.value).toBe(false)
    state.value = true
    expect(state.value).toBe(true)
    expect(onChange).toHaveBeenCalledWith(true)
    state.value = true
    expect(onChange).toHaveBeenCalledTimes(1)
  })

  it('keeps object values by identity when uncontrolled', () => {
    const initial = { id: 1 }
    const next = { id: 2 }
    const state = useControllableState({ prop: () => undefined, defaultProp: initial })
    expect(state.value).toBe(initial)
    state.value = next
    expect(state.value).toBe(next)
  })

  it('follows the prop when controlled and only requests changes', () => {
    const prop = ref<boolean | undefined>(false)
    const onChange = vi.fn()
    const state = useControllableState({ prop: () => prop.value, defaultProp: true, onChange })
    expect(state.value).toBe(false)
    state.value = true
    expect(onChange).toHaveBeenCalledWith(true)
    expect(state.value).toBe(false)
    prop.value = true
    expect(state.value).toBe(true)
  })

  it('works with v-model in a component', async () => {
    const Toggle = defineComponent({
      props: { open: { type: Boolean, default: undefined } },
      emits: ['update:open'],
      setup(props, { emit }) {
        const open = useControllableState({
          prop: () => props.open,
          defaultProp: false,
          onChange: (v) => emit('update:open', v),
        })
        return () => h('button', { onClick: () => (open.value = !open.value) }, String(open.value))
      },
    })
    const Parent = defineComponent({
      setup() {
        const open = ref(false)
        return () =>
          h('div', [
            h(Toggle, { open: open.value, 'onUpdate:open': (v: boolean) => (open.value = v) }),
            h('span', { 'data-testid': 'parent' }, String(open.value)),
          ])
      },
    })
    const screen = await render(Parent)
    await userEvent.click(screen.getByRole('button'))
    await expect.element(screen.getByTestId('parent')).toHaveTextContent('true')
    await expect.element(screen.getByRole('button')).toHaveTextContent('true')
  })
})

describe('useId', () => {
  it('generates unique prefixed ids and respects an explicit id', async () => {
    const ids: string[] = []
    const Comp = defineComponent({
      props: { id: String },
      setup(props) {
        const id = useId(() => props.id, 'menu')
        ids.push(id.value)
        return () => h('div', { id: id.value })
      },
    })
    await render({ setup: () => () => [h(Comp), h(Comp), h(Comp, { id: 'custom' })] })
    expect(ids[0]).toMatch(/^menu-/)
    expect(ids[0]).not.toBe(ids[1])
    expect(ids[2]).toBe('custom')
  })
})

describe('useEventListener', () => {
  it('follows the target and removes the listener on unmount', async () => {
    const handler = vi.fn()
    const target = ref<HTMLElement | null>(null)
    const Comp = defineComponent({
      setup() {
        useEventListener(target, 'click', handler)
        return () => h('button', { ref: target }, 'btn')
      },
    })
    const screen = await render(Comp)
    await userEvent.click(screen.getByRole('button'))
    expect(handler).toHaveBeenCalledTimes(1)
    const el = target.value!
    await screen.unmount()
    el.dispatchEvent(new MouseEvent('click'))
    expect(handler).toHaveBeenCalledTimes(1)
  })
})

describe('useTimeout', () => {
  it('restarts and clears on unmount', async () => {
    const fn = vi.fn()
    let timeout!: ReturnType<typeof useTimeout>
    const screen = await render({
      setup() {
        timeout = useTimeout()
        return () => h('div')
      },
    })
    timeout.start(10, fn)
    timeout.start(10, fn)
    expect(timeout.isStarted()).toBe(true)
    await new Promise((r) => setTimeout(r, 30))
    expect(fn).toHaveBeenCalledTimes(1)
    timeout.start(10, fn)
    await screen.unmount()
    await new Promise((r) => setTimeout(r, 30))
    expect(fn).toHaveBeenCalledTimes(1)
  })
})

describe('getTabbables', () => {
  it('returns visible, enabled, tabbable elements in tab order', async () => {
    const screen = await render({
      template: `
        <div data-testid="root">
          <button id="a">a</button>
          <button id="disabled" disabled>x</button>
          <span id="neg" tabindex="-1">x</span>
          <input id="b" />
          <button id="hidden" style="display:none">x</button>
          <div inert><button id="inert">x</button></div>
          <a id="pos" href="#" tabindex="2">pos</a>
        </div>`,
    })
    await nextTick()
    const ids = getTabbables(screen.getByTestId('root').element()).map((el) => el.id)
    expect(ids).toEqual(['pos', 'a', 'b'])
  })
})
