import { describe, expect, it, vi } from 'vitest'
import { page, userEvent } from 'vitest/browser'
import { render } from 'vitest-browser-vue'
import { ref } from 'vue'
import { Button, ButtonDataAttributes } from '.'

describe('Button', () => {
  describe('rendering', () => {
    it('renders a native button with type="button"', async () => {
      const screen = await render(Button, { slots: { default: 'Save' } })
      const button = screen.getByRole('button', { name: 'Save' })
      await expect.element(button).toHaveAttribute('type', 'button')
      expect(button.element().tagName).toBe('BUTTON')
    })

    it('passes attributes, class and listeners through', async () => {
      const onClick = vi.fn()
      const screen = await render(Button, {
        attrs: { class: 'custom', 'aria-label': 'Labelled', type: 'submit', onClick },
      })
      const button = screen.getByRole('button', { name: 'Labelled' })
      await expect.element(button).toHaveClass('custom')
      await expect.element(button).toHaveAttribute('type', 'submit')
      await userEvent.click(button)
      expect(onClick).toHaveBeenCalledTimes(1)
    })

    it('renders another element with `as` and nativeButton=false', async () => {
      const screen = await render(Button, {
        props: { as: 'span', nativeButton: false },
        slots: { default: 'Span' },
      })
      const button = screen.getByRole('button', { name: 'Span' })
      expect(button.element().tagName).toBe('SPAN')
      await expect.element(button).toHaveAttribute('tabindex', '0')
      await expect.element(button).not.toHaveAttribute('type')
    })

    it('merges onto the child with asChild', async () => {
      const onClick = vi.fn()
      const screen = await render({
        components: { Button },
        setup: () => ({ onClick }),
        template: `<Button as-child :native-button="false" @click="onClick"><a href="#x" class="link">Link</a></Button>`,
      })
      const el = screen.getByRole('button', { name: 'Link' }).element()
      expect(el.tagName).toBe('A')
      expect(el.getAttribute('href')).toBe('#x')
      expect(el.className).toBe('link')
      await userEvent.click(el)
      expect(onClick).toHaveBeenCalledTimes(1)
    })

    it('exposes state to the default slot', async () => {
      const screen = await render({
        components: { Button },
        template: `<Button disabled v-slot="{ disabled }">{{ disabled ? 'off' : 'on' }}</Button>`,
      })
      await expect.element(screen.getByRole('button')).toHaveTextContent('off')
    })
  })

  describe('keyboard', () => {
    it('non-native buttons activate with Enter and Space', async () => {
      const onClick = vi.fn()
      const screen = await render(Button, {
        props: { as: 'div', nativeButton: false },
        attrs: { onClick },
        slots: { default: 'Div' },
      })
      ;(screen.getByRole('button').element() as HTMLElement).focus()
      await userEvent.keyboard('{Enter}')
      await userEvent.keyboard(' ')
      expect(onClick).toHaveBeenCalledTimes(2)
    })
  })

  describe('disabled', () => {
    it('sets disabled and data-disabled and blocks clicks', async () => {
      const onClick = vi.fn()
      const screen = await render(Button, { props: { disabled: true }, attrs: { onClick } })
      const button = screen.getByRole('button')
      await expect.element(button).toBeDisabled()
      await expect.element(button).toHaveAttribute('data-disabled', '')
      await userEvent.click(button, { force: true })
      expect(onClick).not.toHaveBeenCalled()
    })

    it('focusableWhenDisabled keeps focus but blocks activation', async () => {
      const onClick = vi.fn()
      const screen = await render({
        components: { Button },
        setup: () => ({ onClick }),
        template: `<button>before</button><Button disabled focusable-when-disabled @click="onClick">Target</Button>`,
      })
      await userEvent.click(page.getByRole('button', { name: 'before' }))
      await userEvent.tab()
      const button = screen.getByRole('button', { name: 'Target' })
      expect(document.activeElement).toBe(button.element())
      await expect.element(button).toHaveAttribute('aria-disabled', 'true')
      await expect.element(button).not.toHaveAttribute('disabled')
      await userEvent.keyboard('{Enter}')
      await userEvent.keyboard(' ')
      await userEvent.click(button, { force: true })
      expect(onClick).not.toHaveBeenCalled()
    })

    it('non-native disabled buttons are removed from the tab order', async () => {
      const screen = await render(Button, {
        props: { as: 'span', nativeButton: false, disabled: true },
      })
      await expect.element(screen.getByRole('button')).toHaveAttribute('tabindex', '-1')
      await expect.element(screen.getByRole('button')).toHaveAttribute('aria-disabled', 'true')
    })

    it('reacts to disabled changes', async () => {
      const disabled = ref(true)
      const screen = await render({
        components: { Button },
        setup: () => ({ disabled }),
        template: `<Button :disabled="disabled">x</Button>`,
      })
      await expect.element(screen.getByRole('button')).toHaveAttribute('data-disabled', '')
      disabled.value = false
      await expect.element(screen.getByRole('button')).not.toHaveAttribute('data-disabled')
      await expect.element(screen.getByRole('button')).toBeEnabled()
    })
  })
  it('exports the Base UI data attribute map', () => {
    expect(ButtonDataAttributes.disabled).toBe('data-disabled')
  })
})
