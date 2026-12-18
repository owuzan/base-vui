import { describe, expect, it, vi } from 'vitest'
import { page, userEvent } from 'vitest/browser'
import { render } from 'vitest-browser-vue'
import { defineComponent, h, ref, shallowRef, type PropType } from 'vue'
import DirectionProvider from '../../components/direction-provider/DirectionProvider.vue'
import { createCollection } from './createCollection'
import { useRovingFocus, type Orientation } from './useRovingFocus'

const { provideCollection, useCollectionItem } = createCollection<{ label: string }>('test-list')

const listApi: { current?: ReturnType<typeof useRovingFocus> } = {}

const Item = defineComponent({
  props: { label: { type: String, required: true }, disabled: Boolean },
  setup(props, { slots }) {
    const el = shallowRef<HTMLElement | null>(null)
    const { index } = useCollectionItem(el, () => ({ label: props.label }))
    const list = listApi
    return () =>
      h(
        'button',
        {
          ref: el,
          type: 'button',
          'data-index': index.value,
          'data-disabled': props.disabled ? '' : undefined,
          tabindex: list.current?.getTabIndex(index.value),
          onFocus: () => list.current?.highlight(index.value, { focus: false }),
        },
        slots.default?.() ?? props.label,
      )
  },
})

const List = defineComponent({
  props: {
    orientation: { type: String as PropType<Orientation>, default: 'vertical' },
    loop: { type: Boolean, default: true },
    typeahead: Boolean,
  },
  setup(props, { slots }) {
    const collection = provideCollection()
    const highlightedIndex = ref(-1)
    listApi.current = useRovingFocus({
      items: () => collection.elements.value,
      highlightedIndex,
      orientation: () => props.orientation,
      loop: () => props.loop,
      typeahead: () => props.typeahead,
    })
    return () =>
      h(
        'div',
        { role: 'toolbar', onKeydown: (e: KeyboardEvent) => listApi.current?.onKeydown(e) },
        slots.default?.(),
      )
  },
})

const items = (labels: string[], disabled: string[] = []) =>
  labels.map((label) => h(Item, { label, disabled: disabled.includes(label), key: label }))

const active = () => document.activeElement?.textContent

describe('createCollection', () => {
  it('orders items by DOM position, also when inserted later', async () => {
    const show = ref(false)
    let collection!: ReturnType<typeof provideCollection>
    const Host = defineComponent({
      setup() {
        collection = provideCollection()
        return () =>
          h('div', [
            h(Item, { label: 'a' }),
            show.value ? h(Item, { label: 'b' }) : null,
            h(Item, { label: 'c' }),
          ])
      },
    })
    await render(Host)
    expect(collection.items.value.map((i) => i.data.label)).toEqual(['a', 'c'])
    show.value = true
    await expect
      .poll(() => collection.items.value.map((i) => i.data.label))
      .toEqual(['a', 'b', 'c'])
    expect(page.getByText('c').element().getAttribute('data-index')).toBe('2')
  })
})

describe('useRovingFocus', () => {
  it('vertical: arrows move, loop wraps, Home/End jump, disabled skipped, roving tabindex', async () => {
    await render({
      setup: () => () => h(List, null, () => items(['one', 'two', 'three', 'four'], ['three'])),
    })
    expect(page.getByText('one').element().getAttribute('tabindex')).toBe('0')
    expect(page.getByText('two').element().getAttribute('tabindex')).toBe('-1')

    await userEvent.click(page.getByText('one'))
    await userEvent.keyboard('{ArrowDown}')
    expect(active()).toBe('two')
    await userEvent.keyboard('{ArrowDown}')
    expect(active()).toBe('four')
    await expect.element(page.getByText('four')).toHaveAttribute('tabindex', '0')
    await userEvent.keyboard('{ArrowDown}')
    expect(active()).toBe('one')
    await userEvent.keyboard('{ArrowUp}')
    expect(active()).toBe('four')
    await userEvent.keyboard('{Home}')
    expect(active()).toBe('one')
    await userEvent.keyboard('{End}')
    expect(active()).toBe('four')
    await userEvent.keyboard('{ArrowRight}')
    expect(active()).toBe('four')
  })

  it('does not wrap when loop is false', async () => {
    await render({ setup: () => () => h(List, { loop: false }, () => items(['one', 'two'])) })
    await userEvent.click(page.getByText('two'))
    await userEvent.keyboard('{ArrowDown}')
    expect(active()).toBe('two')
  })

  it('horizontal: mirrors arrow keys in RTL', async () => {
    const dir = ref<'ltr' | 'rtl'>('ltr')
    await render({
      setup: () => () =>
        h(DirectionProvider, { direction: dir.value }, () =>
          h(List, { orientation: 'horizontal' }, () => items(['one', 'two', 'three'])),
        ),
    })
    await userEvent.click(page.getByText('one'))
    await userEvent.keyboard('{ArrowRight}')
    expect(active()).toBe('two')
    await userEvent.keyboard('{ArrowDown}')
    expect(active()).toBe('two')
    dir.value = 'rtl'
    await userEvent.keyboard('{ArrowLeft}')
    expect(active()).toBe('three')
    await userEvent.keyboard('{ArrowRight}')
    expect(active()).toBe('two')
  })

  it('typeahead highlights matching items and cycles on repeated keys', async () => {
    await render({
      setup: () => () =>
        h(List, { typeahead: true }, () => items(['apple', 'banana', 'blueberry', 'cherry'])),
    })
    await userEvent.click(page.getByText('apple'))
    await userEvent.keyboard('b')
    expect(active()).toBe('banana')
    await userEvent.keyboard('b')
    expect(active()).toBe('blueberry')
    await new Promise((r) => setTimeout(r, 800))
    await userEvent.keyboard('ch')
    expect(active()).toBe('cherry')
  })

  it('virtual mode only updates the highlighted index', async () => {
    const onNavigate = vi.fn()
    const highlighted = ref(0)
    const Comp = defineComponent({
      setup() {
        const els = [shallowRef<HTMLElement | null>(null), shallowRef<HTMLElement | null>(null)]
        const roving = useRovingFocus({
          items: () => els.map((e) => e.value!).filter(Boolean),
          highlightedIndex: highlighted,
          focusItems: false,
          onNavigate,
        })
        return () =>
          h('div', [
            h('input', { 'data-testid': 'input', onKeydown: roving.onKeydown }),
            h('div', { ref: els[0] }, 'a'),
            h('div', { ref: els[1] }, 'b'),
          ])
      },
    })
    await render(Comp)
    await userEvent.click(page.getByTestId('input'))
    await userEvent.keyboard('{ArrowDown}')
    expect(highlighted.value).toBe(1)
    expect(onNavigate).toHaveBeenCalledWith(1, expect.any(KeyboardEvent))
    expect(document.activeElement).toBe(page.getByTestId('input').element())
  })
})
