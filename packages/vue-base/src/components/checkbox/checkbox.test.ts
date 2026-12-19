import { beforeAll, describe, expect, it, vi } from 'vitest'
import { page, userEvent } from 'vitest/browser'
import { render } from 'vitest-browser-vue'
import { createApp, defineComponent, h, ref } from 'vue'
import * as Checkbox from '.'
import * as Field from '../field'
import * as Fieldset from '../fieldset'
import { Form } from '../form'

const components = {
  CheckboxRoot: Checkbox.Root,
  CheckboxIndicator: Checkbox.Indicator,
  FieldRoot: Field.Root,
  FieldLabel: Field.Label,
  FieldDescription: Field.Description,
  FieldError: Field.Error,
  FieldsetRoot: Fieldset.Root,
  Form,
}

const checkbox = (name?: string) => page.getByRole('checkbox', name ? { name } : undefined)
const hiddenInput = () => document.querySelector('input[type="checkbox"]') as HTMLInputElement

beforeAll(() => {
  const style = document.createElement('style')
  style.textContent = '[role="checkbox"] { display: inline-block; width: 16px; height: 16px; }'
  document.head.appendChild(style)
})

describe('Checkbox', () => {
  it('receives the parent scoped-style attribute despite its fragment root', async () => {
    const Parent = defineComponent({
      __scopeId: 'data-v-parent',
      render: () => h(Checkbox.Root, { class: 'box' }, () => h(Checkbox.Indicator)),
    })
    await render(Parent)
    await expect.element(page.getByRole('checkbox')).toHaveAttribute('data-v-parent', '')
  })

  describe('rendering & ARIA', () => {
    it('renders a span with role checkbox and a hidden native input', async () => {
      await render({
        components,
        template: `<CheckboxRoot data-testid="root" aria-label="Accept"><CheckboxIndicator>✓</CheckboxIndicator></CheckboxRoot>`,
      })
      const root = page.getByTestId('root')
      expect(root.element().tagName).toBe('SPAN')
      await expect.element(checkbox('Accept')).toHaveAttribute('aria-checked', 'false')
      await expect.element(checkbox()).toHaveAttribute('tabindex', '0')
      const input = hiddenInput()
      expect(input.getAttribute('aria-hidden')).toBe('true')
      expect(input.tabIndex).toBe(-1)
      expect(input.checked).toBe(false)
    })

    it('supports as and asChild', async () => {
      await render({
        components,
        template: `
          <CheckboxRoot as="div" data-testid="a" aria-label="a" />
          <CheckboxRoot as-child aria-label="b"><em data-testid="b" /></CheckboxRoot>`,
      })
      expect(page.getByTestId('a').element().tagName).toBe('DIV')
      expect(page.getByTestId('b').element().getAttribute('role')).toBe('checkbox')
    })

    it('uses aria-checked="mixed" and data-indeterminate when indeterminate', async () => {
      await render({
        components,
        template: `<CheckboxRoot indeterminate aria-label="x"><CheckboxIndicator data-testid="ind" /></CheckboxRoot>`,
      })
      await expect.element(checkbox()).toHaveAttribute('aria-checked', 'mixed')
      const el = checkbox().element()
      expect(el.hasAttribute('data-indeterminate')).toBe(true)
      expect(el.hasAttribute('data-checked')).toBe(false)
      expect(el.hasAttribute('data-unchecked')).toBe(false)
      expect(hiddenInput().indeterminate).toBe(true)
      await expect.element(page.getByTestId('ind')).toHaveAttribute('data-indeterminate', '')
    })
  })

  it('keeps the hidden input indeterminate property in sync with the prop', async () => {
    const indeterminate = ref(false)
    await render({
      components,
      setup: () => ({ indeterminate }),
      template: `<CheckboxRoot :indeterminate="indeterminate" aria-label="x" />`,
    })
    expect(hiddenInput().hasAttribute('indeterminate')).toBe(false)
    expect(hiddenInput().indeterminate).toBe(false)
    indeterminate.value = true
    await expect.poll(() => hiddenInput().indeterminate).toBe(true)
    indeterminate.value = false
    await expect.poll(() => hiddenInput().indeterminate).toBe(false)
  })

  it('exposes state to slots and throws when Indicator is outside Root', async () => {
    await render({
      components,
      template: `<CheckboxRoot default-checked aria-label="x" v-slot="{ checked }"><CheckboxIndicator v-slot="s">{{ checked }}/{{ s.indeterminate }}</CheckboxIndicator></CheckboxRoot>`,
    })
    await expect.element(page.getByText('true/false')).toBeInTheDocument()
    await expect(render(Checkbox.Indicator)).rejects.toThrow(/Checkbox.Root/)
  })

  describe('state', () => {
    it('is uncontrolled with defaultChecked and emits checkedChange', async () => {
      const onCheckedChange = vi.fn()
      await render({
        components,
        setup: () => ({ onCheckedChange }),
        template: `<CheckboxRoot default-checked aria-label="x" @checked-change="onCheckedChange" />`,
      })
      await expect.element(checkbox()).toHaveAttribute('aria-checked', 'true')
      expect(hiddenInput().checked).toBe(true)
      await userEvent.click(checkbox())
      await expect.element(checkbox()).toHaveAttribute('aria-checked', 'false')
      expect(hiddenInput().checked).toBe(false)
      expect(onCheckedChange).toHaveBeenCalledTimes(1)
      expect(onCheckedChange).toHaveBeenLastCalledWith(
        false,
        expect.objectContaining({ reason: 'none', event: expect.any(Event) }),
      )
    })

    it('is controlled with v-model:checked', async () => {
      const checked = ref(false)
      await render({
        components,
        setup: () => ({ checked }),
        template: `<CheckboxRoot v-model:checked="checked" aria-label="x" />`,
      })
      await userEvent.click(checkbox())
      expect(checked.value).toBe(true)
      checked.value = false
      await expect.element(checkbox()).toHaveAttribute('aria-checked', 'false')
      expect(hiddenInput().checked).toBe(false)
    })

    it('stays unchanged when controlled without an update handler', async () => {
      await render({ components, template: `<CheckboxRoot :checked="false" aria-label="x" />` })
      await userEvent.click(checkbox())
      await expect.element(checkbox()).toHaveAttribute('aria-checked', 'false')
      await expect.poll(() => hiddenInput().checked).toBe(false)
    })

    it('can cancel the change from checkedChange', async () => {
      await render({
        components,
        setup: () => ({
          cancel: (_: boolean, details: { cancel: () => void }) => details.cancel(),
        }),
        template: `<CheckboxRoot aria-label="x" @checked-change="cancel" />`,
      })
      await userEvent.click(checkbox())
      await expect.element(checkbox()).toHaveAttribute('aria-checked', 'false')
      await expect.poll(() => hiddenInput().checked).toBe(false)
    })
  })

  describe('keyboard & pointer', () => {
    it('toggles with Space, not with Enter', async () => {
      await render({ components, template: `<CheckboxRoot aria-label="x" />` })
      ;(checkbox().element() as HTMLElement).focus()
      await userEvent.keyboard('{Enter}')
      await expect.element(checkbox()).toHaveAttribute('aria-checked', 'false')
      await userEvent.keyboard(' ')
      await expect.element(checkbox()).toHaveAttribute('aria-checked', 'true')
      await userEvent.keyboard(' ')
      await expect.element(checkbox()).toHaveAttribute('aria-checked', 'false')
    })

    it('is named by a wrapping <label> as soon as mount returns', () => {
      const host = document.createElement('div')
      document.body.appendChild(host)
      const app = createApp({
        components,
        template: `<label><CheckboxRoot /><span>Notify me</span></label>`,
      })
      app.mount(host)
      const root = host.querySelector('[role]')!
      const labelId = root.getAttribute('aria-labelledby')
      expect(labelId).toBeTruthy()
      expect(document.getElementById(labelId!)?.textContent).toBe('Notify me')
      app.unmount()
      host.remove()
    })

    it('toggles once when wrapped in a native label (text and box clicks)', async () => {
      const onCheckedChange = vi.fn()
      await render({
        components,
        setup: () => ({ onCheckedChange }),
        template: `<label><CheckboxRoot @checked-change="onCheckedChange" /> <span>Notify me</span></label>`,
      })
      await userEvent.click(page.getByText('Notify me'))
      await expect.element(checkbox('Notify me')).toHaveAttribute('aria-checked', 'true')
      await userEvent.click(checkbox())
      await expect.element(checkbox()).toHaveAttribute('aria-checked', 'false')
      expect(onCheckedChange).toHaveBeenCalledTimes(2)
    })
  })

  describe('disabled & readOnly', () => {
    it('ignores interaction when disabled', async () => {
      const onCheckedChange = vi.fn()
      await render({
        components,
        setup: () => ({ onCheckedChange }),
        template: `<label><CheckboxRoot disabled @checked-change="onCheckedChange" /><span>Lbl</span></label>`,
      })
      const el = checkbox().element()
      expect(el.getAttribute('aria-disabled')).toBe('true')
      expect(el.getAttribute('tabindex')).toBe('-1')
      expect(el.hasAttribute('data-disabled')).toBe(true)
      expect(hiddenInput().disabled).toBe(true)
      await userEvent.click(checkbox(), { force: true })
      await userEvent.click(page.getByText('Lbl'), { force: true })
      expect(onCheckedChange).not.toHaveBeenCalled()
      await expect.element(checkbox()).toHaveAttribute('aria-checked', 'false')
    })

    it('is focusable but not changeable when readOnly', async () => {
      await render({
        components,
        template: `<label><CheckboxRoot read-only /><span>Lbl</span></label>`,
      })
      const el = checkbox().element() as HTMLElement
      expect(el.getAttribute('aria-readonly')).toBe('true')
      expect(el.hasAttribute('data-readonly')).toBe(true)
      await userEvent.click(checkbox())
      await userEvent.click(page.getByText('Lbl'))
      el.focus()
      await userEvent.keyboard(' ')
      await expect.element(checkbox()).toHaveAttribute('aria-checked', 'false')
      expect(hiddenInput().checked).toBe(false)
    })
  })

  describe('data attributes & indicator', () => {
    it('toggles data-checked/data-unchecked and mounts the indicator only when checked', async () => {
      await render({
        components,
        template: `
          <CheckboxRoot aria-label="x" required>
            <CheckboxIndicator data-testid="ind" />
          </CheckboxRoot>
          <CheckboxRoot aria-label="y"><CheckboxIndicator keep-mounted data-testid="kept" /></CheckboxRoot>`,
      })
      const root = checkbox('x')
      await expect.element(root).toHaveAttribute('data-unchecked', '')
      expect(root.element().hasAttribute('data-required')).toBe(true)
      expect(root.element().getAttribute('aria-required')).toBe('true')
      await expect.element(page.getByTestId('ind')).not.toBeInTheDocument()
      await expect.element(page.getByTestId('kept')).toHaveAttribute('data-unchecked', '')
      await userEvent.click(root)
      await expect.element(root).toHaveAttribute('data-checked', '')
      expect(root.element().hasAttribute('data-unchecked')).toBe(false)
      await expect.element(page.getByTestId('ind')).toHaveAttribute('data-checked', '')
      await userEvent.click(root)
      await expect.element(page.getByTestId('ind')).not.toBeInTheDocument()
    })

    it('applies data-starting-style and data-ending-style to the indicator', async () => {
      await render({
        components,
        template: `
          <CheckboxRoot aria-label="x">
            <CheckboxIndicator data-testid="ind" style="transition: opacity 100ms" />
          </CheckboxRoot>`,
      })
      const seen: string[] = []
      const observer = new MutationObserver(() => {
        const ind = document.querySelector('[data-testid="ind"]')
        if (ind?.hasAttribute('data-starting-style')) seen.push('starting')
        if (ind?.hasAttribute('data-ending-style')) seen.push('ending')
      })
      observer.observe(document.body, { subtree: true, attributes: true, childList: true })
      await userEvent.click(checkbox())
      await expect.element(page.getByTestId('ind')).toBeInTheDocument()
      await expect.poll(() => seen.includes('starting')).toBe(true)
      await userEvent.click(checkbox())
      await expect.poll(() => seen.includes('ending')).toBe(true)
      await expect.element(page.getByTestId('ind')).not.toBeInTheDocument()
      observer.disconnect()
    })
  })

  describe('forms', () => {
    it('submits name/value, the default "on" and uncheckedValue in native forms', async () => {
      let data: FormData | undefined
      const onSubmit = (event: SubmitEvent) => {
        event.preventDefault()
        data = new FormData(event.target as HTMLFormElement)
      }
      await render({
        components,
        setup: () => ({ onSubmit }),
        template: `
          <form @submit="onSubmit">
            <CheckboxRoot name="terms" default-checked aria-label="terms" />
            <CheckboxRoot name="news" value="yes" aria-label="news" />
            <CheckboxRoot name="promo" unchecked-value="off" aria-label="promo" />
            <button type="submit">Submit</button>
          </form>`,
      })
      await userEvent.click(page.getByRole('button', { name: 'Submit' }))
      expect(data && Object.fromEntries(data)).toEqual({ terms: 'on', promo: 'off' })
      await userEvent.click(checkbox('news'))
      await userEvent.click(checkbox('promo'))
      await userEvent.click(page.getByRole('button', { name: 'Submit' }))
      expect(data && Object.fromEntries(data)).toEqual({ terms: 'on', news: 'yes', promo: 'on' })
    })
  })

  describe('Field integration', () => {
    it('is labelled and described by Field parts; the label toggles it', async () => {
      await render({
        components,
        template: `
          <FieldRoot>
            <CheckboxRoot />
            <FieldLabel>Subscribe</FieldLabel>
            <FieldDescription>Weekly email</FieldDescription>
          </FieldRoot>`,
      })
      const root = checkbox('Subscribe')
      await expect.element(root).toBeInTheDocument()
      await expect.element(root).toHaveAccessibleDescription('Weekly email')
      expect(page.getByText('Subscribe').element().getAttribute('for')).toBe(hiddenInput().id)
      await userEvent.click(page.getByText('Subscribe'))
      await expect.element(root).toHaveAttribute('aria-checked', 'true')
    })

    it('blocks submit when required, focuses the checkbox and clears the error after change', async () => {
      const onFormSubmit = vi.fn()
      await render({
        components,
        setup: () => ({ onFormSubmit }),
        template: `
          <Form @form-submit="onFormSubmit">
            <FieldRoot name="terms">
              <CheckboxRoot required />
              <FieldLabel>Terms</FieldLabel>
              <FieldError data-testid="err" />
            </FieldRoot>
            <button type="submit">Submit</button>
          </Form>`,
      })
      await userEvent.click(page.getByRole('button', { name: 'Submit' }))
      expect(onFormSubmit).not.toHaveBeenCalled()
      await expect.poll(() => document.activeElement).toBe(checkbox('Terms').element())
      await expect.element(checkbox('Terms')).toHaveAttribute('aria-invalid', 'true')
      await expect.element(checkbox('Terms')).toHaveAttribute('data-invalid', '')
      await expect.element(page.getByTestId('err')).toBeInTheDocument()
      await userEvent.click(checkbox('Terms'))
      await expect.element(checkbox('Terms')).not.toHaveAttribute('aria-invalid')
      await userEvent.click(page.getByRole('button', { name: 'Submit' }))
      expect(onFormSubmit).toHaveBeenCalledWith({ terms: true }, expect.anything())
    })

    it('reflects dirty, filled, touched and focused states', async () => {
      await render({
        components,
        template: `
          <FieldRoot><CheckboxRoot><CheckboxIndicator keep-mounted data-testid="ind" /></CheckboxRoot><FieldLabel>C</FieldLabel></FieldRoot>
          <button>other</button>`,
      })
      const root = checkbox('C')
      await userEvent.click(root)
      await expect.element(root).toHaveAttribute('data-focused', '')
      await expect.element(root).toHaveAttribute('data-dirty', '')
      await expect.element(root).toHaveAttribute('data-filled', '')
      await expect.element(page.getByTestId('ind')).toHaveAttribute('data-dirty', '')
      await userEvent.click(page.getByRole('button', { name: 'other' }))
      await expect.element(root).toHaveAttribute('data-touched', '')
      await expect.element(root).not.toHaveAttribute('data-focused')
    })

    it('is disabled by Field.Root and Fieldset.Root', async () => {
      await render({
        components,
        template: `
          <FieldRoot disabled><CheckboxRoot aria-label="a" /></FieldRoot>
          <FieldsetRoot disabled><FieldRoot><CheckboxRoot aria-label="b" /></FieldRoot></FieldsetRoot>`,
      })
      for (const name of ['a', 'b']) {
        await expect.element(checkbox(name)).toHaveAttribute('aria-disabled', 'true')
        await expect.element(checkbox(name)).toHaveAttribute('data-disabled', '')
        await userEvent.click(checkbox(name), { force: true })
        await expect.element(checkbox(name)).toHaveAttribute('aria-checked', 'false')
      }
    })
  })
})

describe('Checkbox (Base UI parity)', () => {
  it('the forwarded click on the hidden input does not reach ancestors', async () => {
    const onClick = vi.fn()
    await render({
      components,
      setup: () => ({ onClick }),
      template: `<div @click="onClick"><CheckboxRoot aria-label="x" /></div>`,
    })
    await userEvent.click(checkbox('x'))
    await expect.element(checkbox('x')).toHaveAttribute('aria-checked', 'true')
    expect(onClick).toHaveBeenCalledTimes(1)
  })

  it('Enter submits the owning form without toggling', async () => {
    const onFormSubmit = vi.fn()
    await render({
      components,
      setup: () => ({ onFormSubmit }),
      template: `
        <Form @form-submit="onFormSubmit">
          <FieldRoot name="terms"><CheckboxRoot aria-label="x" /></FieldRoot>
          <button type="submit">Submit</button>
        </Form>`,
    })
    ;(checkbox('x').element() as HTMLElement).focus()
    await userEvent.keyboard('{Enter}')
    await expect.poll(() => onFormSubmit.mock.calls.length).toBe(1)
    expect(onFormSubmit).toHaveBeenCalledWith({ terms: false }, expect.anything())
    await expect.element(checkbox('x')).toHaveAttribute('aria-checked', 'false')
  })

  it('Enter does not submit when an ancestor prevents it', async () => {
    const onFormSubmit = vi.fn()
    await render({
      components,
      setup: () => ({ onFormSubmit, stop: (e: KeyboardEvent) => e.preventDefault() }),
      template: `
        <Form @form-submit="onFormSubmit">
          <div @keydown="stop"><CheckboxRoot aria-label="x" /></div>
          <button type="submit">Submit</button>
        </Form>`,
    })
    ;(checkbox('x').element() as HTMLElement).focus()
    await userEvent.keyboard('{Enter}')
    await new Promise((r) => setTimeout(r, 50))
    expect(onFormSubmit).not.toHaveBeenCalled()
  })

  it('with nativeButton the id goes on the root, which Field.Label then labels', async () => {
    await render({
      components,
      template: `
        <FieldRoot>
          <FieldLabel>Accept</FieldLabel>
          <CheckboxRoot id="cb" native-button as="button" />
        </FieldRoot>`,
    })
    const root = checkbox('Accept')
    expect(root.element().tagName).toBe('BUTTON')
    expect(root.element().id).toBe('cb')
    expect(hiddenInput().id).toBe('')
    await userEvent.click(page.getByText('Accept'))
    await expect.element(root).toHaveAttribute('aria-checked', 'true')
  })

  it('exposes the hidden input and the root element through a template ref', async () => {
    const cb = ref<{ input: HTMLInputElement | null; element: HTMLElement | null } | null>(null)
    await render({
      components,
      setup: () => ({ cb }),
      template: `<CheckboxRoot ref="cb" aria-label="x" />`,
    })
    expect(cb.value?.input).toBe(hiddenInput())
    expect(cb.value?.element).toBe(page.getByRole('checkbox').element())
  })

  it('the indicator slot receives transitionStatus', async () => {
    await render({
      components,
      template: `
        <CheckboxRoot aria-label="x" default-checked>
          <CheckboxIndicator v-slot="{ transitionStatus }" data-testid="i">{{ transitionStatus }}</CheckboxIndicator>
        </CheckboxRoot>`,
    })
    await expect.element(page.getByTestId('i')).toHaveTextContent('idle')
  })

  it('the unchecked value input is disabled with the checkbox', async () => {
    await render({
      components,
      template: `<CheckboxRoot aria-label="x" name="n" unchecked-value="off" disabled />`,
    })
    const hidden = document.querySelector('input[type="hidden"]') as HTMLInputElement
    expect(hidden.value).toBe('off')
    expect(hidden.disabled).toBe(true)
  })

  it('exports Base UI data attribute maps', () => {
    expect(Checkbox.CheckboxRootDataAttributes.indeterminate).toBe('data-indeterminate')
    expect(Checkbox.CheckboxIndicatorDataAttributes.startingStyle).toBe('data-starting-style')
  })
})
