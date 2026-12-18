import { describe, expect, it, vi } from 'vitest'
import { page, userEvent } from 'vitest/browser'
import { render } from 'vitest-browser-vue'
import { ref } from 'vue'
import { Toggle, ToggleDataAttributes } from '.'

describe('Toggle', () => {
  describe('rendering', () => {
    it('renders a native button with aria-pressed', async () => {
      const screen = await render(Toggle, { slots: { default: 'Bold' } })
      const button = screen.getByRole('button', { name: 'Bold' })
      expect(button.element().tagName).toBe('BUTTON')
      await expect.element(button).toHaveAttribute('type', 'button')
      await expect.element(button).toHaveAttribute('aria-pressed', 'false')
      await expect.element(button).not.toHaveAttribute('data-pressed')
    })

    it('exposes state to the default slot', async () => {
      const screen = await render({
        components: { Toggle },
        template: `<Toggle default-pressed v-slot="{ pressed }">{{ pressed ? 'on' : 'off' }}</Toggle>`,
      })
      const button = screen.getByRole('button')
      await expect.element(button).toHaveTextContent('on')
      await userEvent.click(button)
      await expect.element(button).toHaveTextContent('off')
    })

    it('renders other elements with nativeButton=false and asChild', async () => {
      const screen = await render({
        components: { Toggle },
        template: `
          <Toggle as="span" :native-button="false">Span</Toggle>
          <Toggle as-child :native-button="false"><div>Div</div></Toggle>`,
      })
      const span = screen.getByRole('button', { name: 'Span' })
      expect(span.element().tagName).toBe('SPAN')
      await expect.element(span).toHaveAttribute('tabindex', '0')
      const div = screen.getByRole('button', { name: 'Div' })
      expect(div.element().tagName).toBe('DIV')
      ;(div.element() as HTMLElement).focus()
      await userEvent.keyboard('{Enter}')
      await expect.element(div).toHaveAttribute('aria-pressed', 'true')
      await userEvent.keyboard(' ')
      await expect.element(div).toHaveAttribute('aria-pressed', 'false')
    })
  })

  describe('state', () => {
    it('uncontrolled: toggles on press and emits pressedChange and update:pressed', async () => {
      const onPressedChange = vi.fn()
      const onUpdate = vi.fn()
      const screen = await render(Toggle, {
        attrs: { onPressedChange, 'onUpdate:pressed': onUpdate },
        slots: { default: 'B' },
      })
      const button = screen.getByRole('button')
      await userEvent.click(button)
      await expect.element(button).toHaveAttribute('aria-pressed', 'true')
      await expect.element(button).toHaveAttribute('data-pressed', '')
      expect(onPressedChange).toHaveBeenLastCalledWith(
        true,
        expect.objectContaining({ reason: 'none', event: expect.any(MouseEvent) }),
      )
      expect(onUpdate).toHaveBeenLastCalledWith(true)
      await userEvent.click(button)
      await expect.element(button).toHaveAttribute('aria-pressed', 'false')
      expect(onPressedChange).toHaveBeenLastCalledWith(false, expect.anything())
    })

    it('respects defaultPressed', async () => {
      const screen = await render(Toggle, { props: { defaultPressed: true } })
      await expect.element(screen.getByRole('button')).toHaveAttribute('data-pressed', '')
    })

    it('controlled: follows v-model:pressed', async () => {
      const pressed = ref(true)
      const screen = await render({
        components: { Toggle },
        setup: () => ({ pressed }),
        template: `<Toggle v-model:pressed="pressed">B</Toggle>`,
      })
      const button = screen.getByRole('button')
      await expect.element(button).toHaveAttribute('aria-pressed', 'true')
      await userEvent.click(button)
      expect(pressed.value).toBe(false)
      await expect.element(button).toHaveAttribute('aria-pressed', 'false')
      pressed.value = true
      await expect.element(button).toHaveAttribute('data-pressed', '')
    })

    it('controlled without updates stays unchanged', async () => {
      const onPressedChange = vi.fn()
      const screen = await render(Toggle, { props: { pressed: false }, attrs: { onPressedChange } })
      const button = screen.getByRole('button')
      await userEvent.click(button)
      expect(onPressedChange).toHaveBeenCalledWith(true, expect.anything())
      await expect.element(button).toHaveAttribute('aria-pressed', 'false')
    })
  })

  describe('keyboard', () => {
    it('toggles with Enter and Space', async () => {
      const screen = await render(Toggle, { slots: { default: 'B' } })
      const button = screen.getByRole('button')
      await userEvent.tab()
      expect(document.activeElement).toBe(button.element())
      await userEvent.keyboard('{Enter}')
      await expect.element(button).toHaveAttribute('aria-pressed', 'true')
      await userEvent.keyboard(' ')
      await expect.element(button).toHaveAttribute('aria-pressed', 'false')
    })
  })

  describe('disabled', () => {
    it('blocks presses and sets data-disabled', async () => {
      const onPressedChange = vi.fn()
      const screen = await render(Toggle, {
        props: { disabled: true },
        attrs: { onPressedChange },
      })
      const button = screen.getByRole('button')
      await expect.element(button).toBeDisabled()
      await expect.element(button).toHaveAttribute('data-disabled', '')
      await userEvent.click(button, { force: true })
      expect(onPressedChange).not.toHaveBeenCalled()
      await expect.element(button).toHaveAttribute('aria-pressed', 'false')
    })

    it('blocks keyboard on non-native disabled toggles', async () => {
      const screen = await render(Toggle, {
        props: { disabled: true, as: 'span', nativeButton: false },
      })
      const button = screen.getByRole('button')
      await expect.element(button).toHaveAttribute('aria-disabled', 'true')
      ;(button.element() as HTMLElement).focus()
      await userEvent.keyboard('{Enter}')
      await expect.element(page.getByRole('button')).toHaveAttribute('aria-pressed', 'false')
    })
  })
  describe('change event details', () => {
    it('passes cancelable details with the toggle element', async () => {
      const onPressedChange = vi.fn()
      await render({
        components: { Toggle },
        setup: () => ({ onPressedChange }),
        template: `<Toggle @pressed-change="onPressedChange">Bold</Toggle>`,
      })
      await userEvent.click(page.getByRole('button', { name: 'Bold' }))
      const details = onPressedChange.mock.calls[0][1]
      expect(details.reason).toBe('none')
      expect(details.trigger).toBe(page.getByRole('button', { name: 'Bold' }).element())
      expect(details.isCanceled).toBe(false)
    })

    it('cancel() keeps the toggle unpressed', async () => {
      await render({
        components: { Toggle },
        setup: () => ({ cancel: (_p: boolean, d: { cancel: () => void }) => d.cancel() }),
        template: `<Toggle @pressed-change="cancel">Bold</Toggle>`,
      })
      await userEvent.click(page.getByRole('button', { name: 'Bold' }))
      await new Promise((r) => setTimeout(r, 20))
      await expect
        .element(page.getByRole('button', { name: 'Bold' }))
        .toHaveAttribute('aria-pressed', 'false')
    })

    it('exports the Base UI data attribute map', () => {
      expect(ToggleDataAttributes.pressed).toBe('data-pressed')
    })
  })
})
