import { describe, expect, it, vi } from 'vitest'
import { userEvent } from 'vitest/browser'
import { render } from 'vitest-browser-vue'
import { defineComponent, h, nextTick, ref, type ComponentPublicInstance } from 'vue'
import { Primitive } from './Primitive'
import { useForwardElement } from './useForwardElement'

describe('Primitive', () => {
  it('renders a div by default and the `as` tag or component', async () => {
    const Custom = defineComponent({
      setup:
        (_, { slots }) =>
        () =>
          h('section', slots.default?.()),
    })
    const screen = await render({
      components: { Primitive, Custom },
      template: `
        <Primitive data-testid="div">a</Primitive>
        <Primitive as="button" data-testid="btn">b</Primitive>
        <Primitive :as="Custom" data-testid="custom">c</Primitive>
        <Primitive as="input" data-testid="input" />`,
      setup: () => ({ Custom }),
    })
    expect(screen.getByTestId('div').element().tagName).toBe('DIV')
    expect(screen.getByTestId('btn').element().tagName).toBe('BUTTON')
    expect(screen.getByTestId('custom').element().tagName).toBe('SECTION')
    expect(screen.getByTestId('custom').element().textContent).toBe('c')
    expect(screen.getByTestId('input').element().tagName).toBe('INPUT')
  })

  it('asChild merges attrs, class, style and handlers onto the child', async () => {
    const calls: string[] = []
    const screen = await render({
      components: { Primitive },
      setup: () => ({
        outer: () => calls.push('outer'),
        inner: () => calls.push('inner'),
      }),
      template: `
        <Primitive as-child class="outer" style="color: red" id="outer-id" data-state="x" @click="outer">
          <a href="#" class="inner" style="margin: 1px" id="inner-id" @click.prevent="inner">link</a>
        </Primitive>`,
    })
    const link = screen.getByRole('link').element() as HTMLElement
    expect(link.tagName).toBe('A')
    expect(link.className).toBe('outer inner')
    expect(link.style.color).toBe('red')
    expect(link.style.margin).toBe('1px')
    expect(link.id).toBe('inner-id')
    expect(link.getAttribute('data-state')).toBe('x')
    await userEvent.click(link)
    expect(calls).toEqual(['outer', 'inner'])
  })

  it('asChild keeps the child ref and exposes the element as $el', async () => {
    const childRef = ref<HTMLElement | null>(null)
    const primitiveRef = ref<ComponentPublicInstance | null>(null)
    await render({
      components: { Primitive },
      setup: () => ({ childRef, primitiveRef }),
      template: `<Primitive ref="primitiveRef" as-child><button ref="childRef">x</button></Primitive>`,
    })
    expect(childRef.value?.tagName).toBe('BUTTON')
    expect(primitiveRef.value?.$el).toBe(childRef.value)
  })

  it('asChild updates merged props reactively', async () => {
    const state = ref('a')
    const screen = await render({
      components: { Primitive },
      setup: () => ({ state }),
      template: `<Primitive as-child :data-state="state"><span data-testid="el">x</span></Primitive>`,
    })
    expect(screen.getByTestId('el').element().getAttribute('data-state')).toBe('a')
    state.value = 'b'
    await nextTick()
    expect(screen.getByTestId('el').element().getAttribute('data-state')).toBe('b')
  })

  it('asChild works with component children', async () => {
    const onClick = vi.fn()
    const Child = defineComponent({
      setup:
        (_, { slots }) =>
        () =>
          h('button', { type: 'button' }, slots.default?.()),
    })
    const screen = await render({
      components: { Primitive, Child },
      setup: () => ({ onClick }),
      template: `<Primitive as-child aria-label="merged" @click="onClick"><Child>x</Child></Primitive>`,
    })
    const button = screen.getByRole('button', { name: 'merged' })
    await userEvent.click(button)
    expect(onClick).toHaveBeenCalledTimes(1)
  })
})

describe('useForwardElement', () => {
  it('resolves the rendered element through components and asChild', async () => {
    let api!: ReturnType<typeof useForwardElement>
    const Part = defineComponent({
      props: { asChild: Boolean },
      setup(props, { slots }) {
        api = useForwardElement()
        return () =>
          h(Primitive, { ref: api.forwardRef, as: 'section', asChild: props.asChild }, slots)
      },
    })
    const screen = await render({
      components: { Part },
      template: `<Part data-testid="part">x</Part>`,
    })
    expect(api.element.value).toBe(screen.getByTestId('part').element())

    await render({
      components: { Part },
      template: `<Part as-child><article data-testid="child">x</article></Part>`,
    })
    expect(api.element.value?.tagName).toBe('ARTICLE')
  })
})
