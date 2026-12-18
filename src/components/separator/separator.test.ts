import { describe, expect, it } from 'vitest'
import { render } from 'vitest-browser-vue'
import { ref } from 'vue'
import { Separator, SeparatorDataAttributes } from '.'

describe('Separator', () => {
  it('renders a horizontal separator div by default', async () => {
    const screen = await render(Separator)
    const el = screen.getByRole('separator')
    expect(el.element().tagName).toBe('DIV')
    await expect.element(el).toHaveAttribute('aria-orientation', 'horizontal')
    await expect.element(el).toHaveAttribute('data-orientation', 'horizontal')
  })

  it('reflects the orientation prop reactively', async () => {
    const orientation = ref<'horizontal' | 'vertical'>('vertical')
    const screen = await render({
      components: { Separator },
      setup: () => ({ orientation }),
      template: `<Separator :orientation="orientation" class="sep" />`,
    })
    const el = screen.getByRole('separator')
    await expect.element(el).toHaveAttribute('aria-orientation', 'vertical')
    await expect.element(el).toHaveAttribute('data-orientation', 'vertical')
    await expect.element(el).toHaveClass('sep')
    orientation.value = 'horizontal'
    await expect.element(el).toHaveAttribute('data-orientation', 'horizontal')
  })

  it('supports `as` and `asChild`', async () => {
    const screen = await render({
      components: { Separator },
      template: `<Separator as="hr" data-testid="hr" /><Separator as-child><span data-testid="span" /></Separator>`,
    })
    expect(screen.getByTestId('hr').element().tagName).toBe('HR')
    await expect.element(screen.getByTestId('span')).toHaveAttribute('role', 'separator')
  })
  it('exports the Base UI data attribute map', () => {
    expect(SeparatorDataAttributes.orientation).toBe('data-orientation')
  })
})
