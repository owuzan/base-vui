import { describe, expect, it, vi } from 'vitest'
import { userEvent } from 'vitest/browser'
import { render } from 'vitest-browser-vue'
import { defineComponent, h } from 'vue'
import { useButton } from './useButton'

function renderButton(options: Parameters<typeof useButton>[0], tag = 'button') {
  const onClick = vi.fn()
  const Comp = defineComponent({
    setup() {
      const props = useButton(options)
      return () => h(tag, { ...props.value, onClick: [props.value.onClick, onClick] }, 'Press')
    },
  })
  return render(Comp).then((screen) => ({ screen, onClick }))
}

describe('useButton', () => {
  it('native: type=button and disabled attribute', async () => {
    const { screen } = await renderButton({ disabled: true })
    const el = screen.getByRole('button').element()
    expect(el.getAttribute('type')).toBe('button')
    expect(el.hasAttribute('disabled')).toBe(true)
  })

  it('native focusableWhenDisabled: aria-disabled, focusable, clicks blocked', async () => {
    const { screen, onClick } = await renderButton({ disabled: true, focusableWhenDisabled: true })
    const button = screen.getByRole('button')
    expect(button.element().hasAttribute('disabled')).toBe(false)
    expect(button.element().getAttribute('aria-disabled')).toBe('true')
    await userEvent.click(button, { force: true })
    ;(button.element() as HTMLElement).focus()
    expect(document.activeElement).toBe(button.element())
    await userEvent.keyboard('{Enter}')
    expect(onClick).not.toHaveBeenCalled()
  })

  it('disabled focusable buttons let navigation keys propagate', async () => {
    const onParentKeydown = vi.fn()
    const Comp = defineComponent({
      setup() {
        const props = useButton({ disabled: true, focusableWhenDisabled: true })
        return () =>
          h('div', { onKeydown: (e: KeyboardEvent) => onParentKeydown(e.key) }, [
            h('button', props.value, 'Press'),
          ])
      },
    })
    const screen = await render(Comp)
    ;(screen.getByRole('button').element() as HTMLElement).focus()
    await userEvent.keyboard('{ArrowRight}{Escape}{Enter} ')
    expect(onParentKeydown.mock.calls.map((c) => c[0])).toEqual(['ArrowRight', 'Escape'])
  })

  it('non-native: role, tabindex, Enter on keydown and Space on keyup', async () => {
    const { screen, onClick } = await renderButton({ native: false }, 'span')
    const button = screen.getByRole('button')
    expect(button.element().getAttribute('tabindex')).toBe('0')
    ;(button.element() as HTMLElement).focus()
    await userEvent.keyboard('{Enter}')
    expect(onClick).toHaveBeenCalledTimes(1)
    await userEvent.keyboard('{Space}')
    expect(onClick).toHaveBeenCalledTimes(2)
  })

  it('non-native disabled: not focusable and not pressable', async () => {
    const { screen, onClick } = await renderButton({ native: false, disabled: true }, 'span')
    const button = screen.getByRole('button')
    expect(button.element().getAttribute('tabindex')).toBe('-1')
    expect(button.element().getAttribute('aria-disabled')).toBe('true')
    await userEvent.click(button, { force: true })
    expect(onClick).not.toHaveBeenCalled()
  })
})
