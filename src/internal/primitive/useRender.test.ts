import { describe, expect, it, vi } from 'vitest'
import { userEvent } from 'vitest/browser'
import { render } from 'vitest-browser-vue'
import { defineComponent, h, nextTick, ref, shallowRef, type PropType } from 'vue'
import { mergeBaseUIProps as mergeProps } from '../../utils/mergeProps'
import type { BaseUIEvent } from '../../utils/mergeProps'
import type { StateAttributesMapping } from '../../utils/stateAttributes'
import type { AsTag } from './Primitive'
import { useRender, type UseRenderRenderProp } from './useRender'

interface CounterState {
  odd: boolean
  count: number
  isActive: boolean
}

const mapping: StateAttributesMapping<CounterState> = {
  isActive: (value) => (value ? { 'data-is-active': '' } : null),
}

const internalRef = shallowRef<Element | null>(null)

const Counter = defineComponent({
  inheritAttrs: false,
  props: {
    render: { type: [Object, Function] as PropType<UseRenderRenderProp<CounterState>> },
    as: { type: [String, Object, Function] as PropType<AsTag> },
    asChild: Boolean,
    enabled: { type: Boolean, default: true },
  },
  setup(props, { attrs, slots }) {
    const count = ref(0)
    return useRender<CounterState>(() => ({
      defaultTagName: 'button',
      render: props.render,
      as: props.as,
      asChild: props.asChild,
      enabled: props.enabled,
      ref: internalRef,
      state: { odd: count.value % 2 === 1, count: count.value, isActive: count.value > 0 },
      stateAttributesMapping: mapping,
      slots,
      props: mergeProps(
        {
          type: 'button',
          class: 'counter',
          onClick: () => count.value++,
        },
        attrs,
      ),
    }))
  },
})

describe('useRender', () => {
  it('renders the default tag with props, state data attributes, slot state and refs', async () => {
    const screen = await render({
      components: { Counter },
      template: `<Counter class="user" data-testid="c" #default="{ count }">Count {{ count }}</Counter>`,
    })
    const el = screen.getByTestId('c')
    expect(el.element().tagName).toBe('BUTTON')
    expect(el.element().className).toBe('user counter')
    expect(el.element().getAttribute('type')).toBe('button')
    expect(el.element().hasAttribute('data-odd')).toBe(false)
    expect(el.element().getAttribute('data-count')).toBeNull()
    expect(internalRef.value).toBe(el.element())
    await userEvent.click(el)
    await expect.element(el).toHaveTextContent('Count 1')
    expect(el.element().getAttribute('data-odd')).toBe('')
    expect(el.element().getAttribute('data-count')).toBe('1')
    expect(el.element().getAttribute('data-is-active')).toBe('')
    expect(el.element().hasAttribute('data-isactive')).toBe(false)
  })

  it('lets user handlers prevent the internal handler via preventBaseUIHandler', async () => {
    const screen = await render({
      components: { Counter },
      setup: () => ({ block: (event: BaseUIEvent) => event.preventBaseUIHandler() }),
      template: `<Counter data-testid="c" @click="block" #default="{ count }">{{ count }}</Counter>`,
    })
    await userEvent.click(screen.getByTestId('c'))
    await userEvent.click(screen.getByTestId('c'))
    await expect.element(screen.getByTestId('c')).toHaveTextContent('0')
  })

  it('renders through `as` and `asChild`', async () => {
    const screen = await render({
      components: { Counter },
      template: `
        <Counter as="span" data-testid="span">a</Counter>
        <Counter as-child><a href="#x" data-testid="link" class="child">b</a></Counter>`,
    })
    expect(screen.getByTestId('span').element().tagName).toBe('SPAN')
    const link = screen.getByTestId('link').element()
    expect(link.className).toBe('counter child')
    expect(internalRef.value).toBe(link)
    await userEvent.click(link)
    await expect.poll(() => link.getAttribute('data-count')).toBe('1')
  })

  it('accepts a render element, merging props and keeping its own content or the slot', async () => {
    const childRef = shallowRef<Element | null>(null)
    const onChildClick = vi.fn()
    const screen = await render({
      setup: () => () => [
        h(
          Counter,
          {
            'data-testid': 'strong',
            render: h('strong', { class: 'el', ref: childRef, onClick: onChildClick }),
          },
          { default: ({ count }: CounterState) => `slot ${count}` },
        ),
        h(Counter, { render: h('em', { 'data-testid': 'em' }, 'own') }, { default: () => 'slot' }),
      ],
    })
    const strong = screen.getByTestId('strong')
    expect(strong.element().tagName).toBe('STRONG')
    expect(strong.element().className).toBe('el counter')
    expect(childRef.value).toBe(strong.element())
    await userEvent.click(strong)
    await expect.element(strong).toHaveTextContent('slot 1')
    expect(onChildClick).toHaveBeenCalledTimes(1)
    await expect.element(screen.getByTestId('em')).toHaveTextContent('own')
  })

  it('accepts a render function receiving props, state and children', async () => {
    const screen = await render({
      setup: () => () =>
        h(
          Counter,
          {
            render: (props: Record<string, unknown>, state: CounterState, children: unknown) =>
              h('button', { ...props, 'data-testid': 'fn' }, [
                children as string,
                state.odd ? ' odd' : ' even',
              ]),
          },
          { default: () => 'Counter' },
        ),
    })
    const button = screen.getByTestId('fn')
    await expect.element(button).toHaveTextContent('Counter even')
    expect(internalRef.value).toBe(button.element())
    await userEvent.click(button)
    await expect.element(button).toHaveTextContent('Counter odd')
  })

  it('renders nothing when disabled', async () => {
    const enabled = ref(false)
    const screen = await render({
      components: { Counter },
      setup: () => ({ enabled }),
      template: `<div data-testid="wrap"><Counter :enabled="enabled">x</Counter></div>`,
    })
    expect(screen.getByTestId('wrap').element().children).toHaveLength(0)
    enabled.value = true
    await nextTick()
    expect(screen.getByTestId('wrap').element().children).toHaveLength(1)
  })

  it('merges props.ref with the ref option', async () => {
    const outer = shallowRef<Element | null>(null)
    const fnRef = vi.fn()
    const Text = defineComponent({
      setup(_, { slots }) {
        return useRender(() => ({
          defaultTagName: 'p',
          ref: [fnRef],
          props: { ref: outer, 'data-testid': 'p' },
          slots,
        }))
      },
    })
    const screen = await render({ setup: () => () => h(Text, null, { default: () => 'text' }) })
    const p = screen.getByTestId('p').element()
    expect(p.tagName).toBe('P')
    expect(outer.value).toBe(p)
    expect(fnRef).toHaveBeenLastCalledWith(p)
  })
})
