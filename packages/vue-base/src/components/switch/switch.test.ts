import { beforeAll, describe, expect, it, vi } from 'vitest'
import { page, userEvent } from 'vitest/browser'
import { render } from 'vitest-browser-vue'
import { createApp, defineComponent, h, ref } from 'vue'
import * as Switch from '.'
import * as Field from '../field'
import * as Fieldset from '../fieldset'
import { Form } from '../form'

const components = {
  SwitchRoot: Switch.Root,
  SwitchThumb: Switch.Thumb,
  FieldRoot: Field.Root,
  FieldLabel: Field.Label,
  FieldDescription: Field.Description,
  FieldError: Field.Error,
  FieldsetRoot: Fieldset.Root,
  Form,
}

beforeAll(() => {
  const style = document.createElement('style')
  style.textContent = '[role="switch"] { display: inline-block; width: 32px; height: 16px; }'
  document.head.appendChild(style)
})

const toggle = (name?: string) => page.getByRole('switch', name ? { name } : undefined)
const hiddenInput = () => document.querySelector('input[type="checkbox"]') as HTMLInputElement

describe('Switch', () => {
  it('receives the parent scoped-style attribute despite its fragment root', async () => {
    const Parent = defineComponent({
      __scopeId: 'data-v-parent',
      render: () => h(Switch.Root),
    })
    await render(Parent)
    await expect.element(page.getByRole('switch')).toHaveAttribute('data-v-parent', '')
  })

  it('renders role switch with a thumb and a hidden input', async () => {
    await render({
      components,
      template: `<SwitchRoot aria-label="Wifi" data-testid="root"><SwitchThumb data-testid="thumb" /></SwitchRoot>`,
    })
    expect(page.getByTestId('root').element().tagName).toBe('SPAN')
    await expect.element(toggle('Wifi')).toHaveAttribute('aria-checked', 'false')
    await expect.element(toggle()).toHaveAttribute('data-unchecked', '')
    await expect.element(page.getByTestId('thumb')).toHaveAttribute('data-unchecked', '')
    expect(page.getByTestId('thumb').element().tagName).toBe('SPAN')
    expect(hiddenInput().getAttribute('aria-hidden')).toBe('true')
  })

  it('exposes state to slots and throws when Thumb is outside Root', async () => {
    await render({
      components,
      template: `<SwitchRoot default-checked aria-label="x" v-slot="{ checked }"><SwitchThumb v-slot="s">{{ checked }}/{{ s.readOnly }}</SwitchThumb></SwitchRoot>`,
    })
    await expect.element(page.getByText('true/false')).toBeInTheDocument()
    await expect(render(Switch.Thumb)).rejects.toThrow(/Switch.Root/)
  })

  it('supports as and asChild on parts', async () => {
    await render({
      components,
      template: `<SwitchRoot as="button" native-button aria-label="x"><SwitchThumb as-child><i data-testid="t" /></SwitchThumb></SwitchRoot>`,
    })
    expect(toggle().element().tagName).toBe('BUTTON')
    expect(toggle().element().getAttribute('type')).toBe('button')
    expect(page.getByTestId('t').element().hasAttribute('data-unchecked')).toBe(true)
    await userEvent.click(toggle())
    await expect.element(toggle()).toHaveAttribute('aria-checked', 'true')
    await userEvent.keyboard(' ')
    await expect.element(toggle()).toHaveAttribute('aria-checked', 'false')
  })

  it('is uncontrolled with defaultChecked and emits checkedChange', async () => {
    const onCheckedChange = vi.fn()
    await render({
      components,
      setup: () => ({ onCheckedChange }),
      template: `<SwitchRoot default-checked aria-label="x" @checked-change="onCheckedChange"><SwitchThumb data-testid="thumb" /></SwitchRoot>`,
    })
    await expect.element(toggle()).toHaveAttribute('data-checked', '')
    await expect.element(page.getByTestId('thumb')).toHaveAttribute('data-checked', '')
    await userEvent.click(toggle())
    await expect.element(toggle()).toHaveAttribute('aria-checked', 'false')
    await expect.element(page.getByTestId('thumb')).toHaveAttribute('data-unchecked', '')
    expect(onCheckedChange).toHaveBeenCalledWith(false, expect.objectContaining({ reason: 'none' }))
  })

  it('is controlled with v-model:checked and can be canceled', async () => {
    const checked = ref(false)
    const cancel = ref(false)
    await render({
      components,
      setup: () => ({
        checked,
        onChange: (_: boolean, d: { cancel: () => void }) => cancel.value && d.cancel(),
      }),
      template: `<SwitchRoot v-model:checked="checked" aria-label="x" @checked-change="onChange" />`,
    })
    await userEvent.click(toggle())
    expect(checked.value).toBe(true)
    checked.value = false
    await expect.element(toggle()).toHaveAttribute('aria-checked', 'false')
    cancel.value = true
    await userEvent.click(toggle())
    expect(checked.value).toBe(false)
    await expect.poll(() => hiddenInput().checked).toBe(false)
  })

  it('is named by a wrapping <label> as soon as mount returns', () => {
    const host = document.createElement('div')
    document.body.appendChild(host)
    const app = createApp({
      components,
      template: `<label><SwitchRoot /><span>Airplane</span></label>`,
    })
    app.mount(host)
    const root = host.querySelector('[role]')!
    const labelId = root.getAttribute('aria-labelledby')
    expect(labelId).toBeTruthy()
    expect(document.getElementById(labelId!)?.textContent).toBe('Airplane')
    app.unmount()
    host.remove()
  })

  it('toggles with Enter and Space (like Base UI) and via a wrapping label', async () => {
    await render({
      components,
      template: `<label><SwitchRoot /><span>Airplane</span></label>`,
    })
    ;(toggle('Airplane').element() as HTMLElement).focus()
    await userEvent.keyboard('{Enter}')
    await expect.element(toggle()).toHaveAttribute('aria-checked', 'true')
    await userEvent.keyboard(' ')
    await expect.element(toggle()).toHaveAttribute('aria-checked', 'false')
    await userEvent.click(page.getByText('Airplane'))
    await expect.element(toggle()).toHaveAttribute('aria-checked', 'true')
  })

  it('ignores interaction when disabled or readOnly', async () => {
    await render({
      components,
      template: `
        <SwitchRoot aria-label="d" disabled />
        <SwitchRoot aria-label="r" read-only><SwitchThumb data-testid="thumb" /></SwitchRoot>`,
    })
    await expect.element(toggle('d')).toHaveAttribute('aria-disabled', 'true')
    await expect.element(toggle('d')).toHaveAttribute('data-disabled', '')
    await expect.element(toggle('d')).toHaveAttribute('tabindex', '-1')
    await userEvent.click(toggle('d'), { force: true })
    await expect.element(toggle('d')).toHaveAttribute('aria-checked', 'false')

    await expect.element(toggle('r')).toHaveAttribute('aria-readonly', 'true')
    await expect.element(page.getByTestId('thumb')).toHaveAttribute('data-readonly', '')
    await userEvent.click(toggle('r'))
    await userEvent.keyboard(' ')
    await expect.element(toggle('r')).toHaveAttribute('aria-checked', 'false')
  })

  it('submits value, "on" and uncheckedValue in native forms', async () => {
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
          <SwitchRoot name="a" default-checked aria-label="a" />
          <SwitchRoot name="b" value="enabled" unchecked-value="disabled" aria-label="b" />
          <button type="submit">Submit</button>
        </form>`,
    })
    await userEvent.click(page.getByRole('button', { name: 'Submit' }))
    expect(Object.fromEntries(data!)).toEqual({ a: 'on', b: 'disabled' })
    await userEvent.click(toggle('b'))
    await userEvent.click(toggle('a'))
    await userEvent.click(page.getByRole('button', { name: 'Submit' }))
    expect(Object.fromEntries(data!)).toEqual({ b: 'enabled' })
  })

  describe('Field integration', () => {
    it('is labelled, described, required-validated and submitted through Form', async () => {
      const onFormSubmit = vi.fn()
      await render({
        components,
        setup: () => ({ onFormSubmit }),
        template: `
          <Form @form-submit="onFormSubmit">
            <FieldRoot name="notify">
              <FieldLabel>Notifications</FieldLabel>
              <SwitchRoot required><SwitchThumb data-testid="thumb" /></SwitchRoot>
              <FieldDescription>Push alerts</FieldDescription>
              <FieldError data-testid="err" />
            </FieldRoot>
            <button type="submit">Submit</button>
          </Form>`,
      })
      const sw = toggle('Notifications')
      await expect.element(sw).toHaveAccessibleDescription('Push alerts')
      await userEvent.click(page.getByRole('button', { name: 'Submit' }))
      expect(onFormSubmit).not.toHaveBeenCalled()
      await expect.poll(() => document.activeElement).toBe(sw.element())
      await expect.element(sw).toHaveAttribute('aria-invalid', 'true')
      await expect.element(page.getByTestId('thumb')).toHaveAttribute('data-invalid', '')
      await userEvent.click(page.getByText('Notifications'))
      await expect.element(sw).toHaveAttribute('aria-checked', 'true')
      await expect.element(page.getByTestId('err')).not.toBeInTheDocument()
      await expect.element(sw).toHaveAttribute('data-dirty', '')
      await expect.element(sw).toHaveAttribute('data-filled', '')
      await userEvent.click(page.getByRole('button', { name: 'Submit' }))
      expect(onFormSubmit).toHaveBeenCalledWith({ notify: true }, expect.anything())
    })

    it('tracks focus/touched and is disabled by Field.Root and Fieldset.Root', async () => {
      await render({
        components,
        template: `
          <FieldRoot><SwitchRoot aria-label="f" /></FieldRoot>
          <FieldRoot disabled><SwitchRoot aria-label="a" /></FieldRoot>
          <FieldsetRoot disabled><FieldRoot><SwitchRoot aria-label="b" /></FieldRoot></FieldsetRoot>
          <button>other</button>`,
      })
      await userEvent.click(toggle('f'))
      await expect.element(toggle('f')).toHaveAttribute('data-focused', '')
      await userEvent.click(page.getByRole('button', { name: 'other' }))
      await expect.element(toggle('f')).toHaveAttribute('data-touched', '')
      for (const name of ['a', 'b']) {
        await expect.element(toggle(name)).toHaveAttribute('data-disabled', '')
        await userEvent.click(toggle(name), { force: true })
        await expect.element(toggle(name)).toHaveAttribute('aria-checked', 'false')
      }
    })
  })
})

describe('Switch (Base UI parity)', () => {
  it('the forwarded click on the hidden input does not reach ancestors', async () => {
    const onClick = vi.fn()
    await render({
      components,
      setup: () => ({ onClick }),
      template: `<div @click="onClick"><SwitchRoot aria-label="s" /></div>`,
    })
    await userEvent.click(page.getByRole('switch', { name: 's' }))
    await expect.element(page.getByRole('switch')).toHaveAttribute('aria-checked', 'true')
    expect(onClick).toHaveBeenCalledTimes(1)
  })

  it('with nativeButton the id goes on the root, which Field.Label then labels', async () => {
    await render({
      components,
      template: `
        <FieldRoot>
          <FieldLabel>Wifi</FieldLabel>
          <SwitchRoot id="sw" native-button as="button" />
        </FieldRoot>`,
    })
    const root = page.getByRole('switch', { name: 'Wifi' })
    expect(root.element().tagName).toBe('BUTTON')
    expect(root.element().id).toBe('sw')
    expect((document.querySelector('input[type="checkbox"]') as HTMLInputElement).id).toBe('')
    await userEvent.click(page.getByText('Wifi'))
    await expect.element(root).toHaveAttribute('aria-checked', 'true')
  })

  it('exposes the hidden input; the unchecked value input follows disabled', async () => {
    const sw = ref<{ input: HTMLInputElement | null; element: HTMLElement | null } | null>(null)
    await render({
      components,
      setup: () => ({ sw }),
      template: `<SwitchRoot ref="sw" aria-label="s" name="n" unchecked-value="off" disabled />`,
    })
    expect(sw.value?.input).toBe(document.querySelector('input[type="checkbox"]'))
    expect(sw.value?.element).toBe(page.getByRole('switch').element())
    expect((document.querySelector('input[type="hidden"]') as HTMLInputElement).disabled).toBe(true)
  })

  it('exports Base UI data attribute maps', () => {
    expect(Switch.SwitchRootDataAttributes.unchecked).toBe('data-unchecked')
    expect(Switch.SwitchThumbDataAttributes.readonly).toBe('data-readonly')
  })
})
