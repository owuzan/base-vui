import { describe, expect, it, vi } from 'vitest'
import { userEvent } from 'vitest/browser'
import { render } from 'vitest-browser-vue'
import { h, ref } from 'vue'
import {
  makeEventPreventable,
  mergeBaseUIProps as mergeProps,
  mergeClassNames,
  mergePropsN,
  type BaseUIEvent,
} from './mergeProps'

type Fn = (...args: unknown[]) => unknown

describe('mergeProps (Base UI semantics)', () => {
  it('rightmost plain props win, undefined included, and only the rightmost ref is kept', () => {
    const refA = ref(null)
    const refB = ref(null)
    expect(mergeProps({ id: 'a', dir: 'ltr' }, { id: 'b' })).toEqual({ id: 'b', dir: 'ltr' })
    expect(mergeProps({ title: 'x' }, { title: undefined })).toEqual({ title: undefined })
    expect(mergeProps({ ref: refA }, { ref: refB }).ref).toBe(refB)
  })

  it('concatenates class and className right to left', () => {
    expect(mergeProps({ className: 'a' }, { className: 'b' }).class).toBe('b a')
    expect(
      mergeProps({ class: 'a' }, { class: ['b', { c: true }] }, { className: 'd' }).class,
    ).toBe('d b c a')
    expect(mergeProps({ class: 'a' }, { class: undefined }).class).toBe('a')
    expect(mergeClassNames('a', 'b')).toBe('b a')
    expect(mergeClassNames(undefined, undefined)).toBeUndefined()
  })

  it('merges style objects and strings with the rightmost winning', () => {
    expect(
      mergeProps(
        { style: { color: 'red', margin: '1px' } },
        { style: 'color: blue' },
        { style: undefined },
      ).style,
    ).toEqual({ color: 'blue', margin: '1px' })
  })

  it('runs event handlers right to left and returns the rightmost result', () => {
    const calls: string[] = []
    const merged = mergeProps(
      { onClick: () => calls.push('a') },
      { onClick: () => calls.push('b') },
      { onClick: [() => calls.push('c1'), () => calls.push('c2')] },
      { onClick: undefined },
    )
    ;(merged.onClick as Fn)(new MouseEvent('click'))
    expect(calls).toEqual(['c1', 'c2', 'b', 'a'])
  })

  it('preventBaseUIHandler skips every handler to the left without preventing default', () => {
    const internal = vi.fn()
    const middle = vi.fn()
    const merged = mergeProps(
      { onClick: internal },
      { onClick: middle },
      { onClick: (event: BaseUIEvent) => event.preventBaseUIHandler() },
    )
    const event = new MouseEvent('click', { cancelable: true })
    ;(merged.onClick as Fn)(event)
    expect(internal).not.toHaveBeenCalled()
    expect(middle).not.toHaveBeenCalled()
    expect(event.defaultPrevented).toBe(false)
    expect((event as unknown as BaseUIEvent).baseUIHandlerPrevented).toBe(true)
  })

  it('always runs every handler for non-DOM event values', () => {
    const calls: unknown[] = []
    const merged = mergeProps(
      { onValueChange: (value: unknown) => calls.push(['a', value]) },
      { onValueChange: (value: unknown) => calls.push(['b', value]) },
    )
    ;(merged.onValueChange as Fn)(3)
    expect(calls).toEqual([
      ['b', 3],
      ['a', 3],
    ])
  })

  it('function arguments receive the props merged so far and replace them', () => {
    const calls: string[] = []
    const merged = mergeProps(
      { id: 'a', class: 'x', onClick: () => calls.push('first') },
      { title: 't' },
      (props) => ({
        id: `${props.id}-fn`,
        onClick: (event: Event) => {
          calls.push('fn')
          ;(props.onClick as Fn)(event)
        },
      }),
      { class: 'y' },
    )
    expect(merged.id).toBe('a-fn')
    expect(merged.title).toBeUndefined()
    expect(merged.class).toBe('y')
    ;(merged.onClick as Fn)(new Event('click'))
    expect(calls).toEqual(['fn', 'first'])
    expect(mergeProps((props) => ({ seen: Object.keys(props).length }), { a: 1 })).toEqual({
      seen: 0,
      a: 1,
    })
  })

  it('mergePropsN merges an array and makeEventPreventable is idempotent', () => {
    expect(mergePropsN([{ a: 1 }, { b: 2 }, { a: 3 }, { c: 4 }, { d: 5 }, { e: 6 }])).toEqual({
      a: 3,
      b: 2,
      c: 4,
      d: 5,
      e: 6,
    })
    const event = makeEventPreventable(new Event('x'))
    const prevent = event.preventBaseUIHandler
    expect(makeEventPreventable(event).preventBaseUIHandler).toBe(prevent)
  })

  it('works when spread on a rendered element', async () => {
    const internal = vi.fn()
    const locked = ref(true)
    const screen = await render({
      setup: () => () =>
        h(
          'button',
          mergeProps(
            { class: 'internal', type: 'button', onClick: internal },
            {
              class: 'user',
              onClick: (event: BaseUIEvent<MouseEvent>) => {
                if (locked.value) event.preventBaseUIHandler()
              },
            },
          ),
          'x',
        ),
    })
    const button = screen.getByRole('button')
    expect(button.element().className).toBe('user internal')
    await userEvent.click(button)
    expect(internal).not.toHaveBeenCalled()
    locked.value = false
    await userEvent.click(button)
    expect(internal).toHaveBeenCalledTimes(1)
  })
})
