import { beforeEach, describe, expect, it, vi } from 'vitest'
import { page, userEvent } from 'vitest/browser'
import { render } from 'vitest-browser-vue'
import { ref } from 'vue'
import * as PasswordField from '.'
import { CSPProvider } from '../csp-provider'
import * as Field from '../field'
import * as Fieldset from '../fieldset'
import { Form } from '../form'
import {
  PasswordFieldGroupDataAttributes,
  PasswordFieldInputDataAttributes,
  PasswordFieldToggleDataAttributes,
  PasswordFieldToggleIndicatorDataAttributes,
} from '.'

const components = {
  PFRoot: PasswordField.Root,
  PFGroup: PasswordField.Group,
  PFInput: PasswordField.Input,
  PFToggle: PasswordField.Toggle,
  PFIndicator: PasswordField.ToggleIndicator,
  CSPProvider,
  Form,
  FieldRoot: Field.Root,
  FieldLabel: Field.Label,
  FieldDescription: Field.Description,
  FieldError: Field.Error,
  FieldsetRoot: Fieldset.Root,
}

const field = (rootAttrs = '', inputAttrs = '', toggleAttrs = '') => `
  <PFRoot ${rootAttrs}>
    <PFGroup data-testid="group">
      <PFInput data-testid="input" aria-label="Password" ${inputAttrs} />
      <PFToggle aria-label="Show password" ${toggleAttrs}>
        <PFIndicator match="off" data-testid="off">off</PFIndicator>
        <PFIndicator match="on" data-testid="on">on</PFIndicator>
      </PFToggle>
    </PFGroup>
  </PFRoot>`

const input = () => page.getByTestId('input').element() as HTMLInputElement
const toggle = () => page.getByRole('button', { name: 'Show password' })
const STYLE_ID = 'base-ui-hide-native-reveal'
const styleElement = () => document.getElementById(STYLE_ID) as HTMLStyleElement | null

describe('PasswordField', () => {
  beforeEach(() => styleElement()?.remove())

  it('renders a password input, a group div and a toggle button with password defaults', async () => {
    await render({ components, template: field() })
    const el = input()
    expect(el.tagName).toBe('INPUT')
    expect(el.type).toBe('password')
    expect(el.getAttribute('autocomplete')).toBe('current-password')
    expect(el.getAttribute('autocapitalize')).toBe('off')
    expect(el.getAttribute('autocorrect')).toBe('off')
    expect(el.getAttribute('spellcheck')).toBe('false')
    expect(el).toHaveClass('base-ui-hide-native-reveal')
    expect(page.getByTestId('group').element().tagName).toBe('DIV')
    const button = toggle().element()
    expect(button.tagName).toBe('BUTTON')
    expect(button.getAttribute('type')).toBe('button')
    expect(button.getAttribute('aria-pressed')).toBe('false')
    expect(button.getAttribute('aria-controls')).toBe(el.id)
    expect(el.id).not.toBe('')
  })

  it('toggles visibility on press and reflects data-revealed on every part', async () => {
    const onRevealedChange = vi.fn()
    await render({
      components,
      setup: () => ({ onRevealedChange }),
      template: field('@revealed-change="onRevealedChange"'),
    })
    await expect.element(page.getByTestId('off')).toBeInTheDocument()
    await expect.element(page.getByTestId('on')).not.toBeInTheDocument()
    await toggle().click()
    expect(onRevealedChange).toHaveBeenLastCalledWith(
      true,
      expect.objectContaining({ reason: 'none', trigger: toggle().element() }),
    )
    await expect.poll(() => input().type).toBe('text')
    expect(input().getAttribute('autocomplete')).toBe('off')
    await expect.element(toggle()).toHaveAttribute('aria-pressed', 'true')
    for (const id of ['input', 'group']) {
      await expect.element(page.getByTestId(id)).toHaveAttribute('data-revealed', '')
    }
    await expect.element(toggle()).toHaveAttribute('data-revealed', '')
    await expect.element(page.getByTestId('on')).toHaveAttribute('data-revealed', '')
    await expect.element(page.getByTestId('off')).not.toBeInTheDocument()
    await toggle().click()
    await expect.poll(() => input().type).toBe('password')
    expect(input().getAttribute('autocomplete')).toBe('current-password')
    await expect.element(page.getByTestId('group')).not.toHaveAttribute('data-revealed')
  })

  it('hides the indicator from assistive technology and keeps it mounted without match', async () => {
    await render({
      components,
      template: `
        <PFRoot>
          <PFInput aria-label="Password" />
          <PFToggle aria-label="Show password"><PFIndicator data-testid="ind">eye</PFIndicator></PFToggle>
        </PFRoot>`,
    })
    const indicator = page.getByTestId('ind')
    await expect.element(indicator).toHaveAttribute('aria-hidden', 'true')
    expect(indicator.element().tagName).toBe('SPAN')
    await expect.element(indicator).not.toHaveAttribute('data-revealed')
    await toggle().click()
    await expect.element(indicator).toHaveAttribute('data-revealed', '')
  })

  it('supports defaultRevealed, mounting as a password field before switching to text', async () => {
    let typeAtMount = ''
    await render({
      components: {
        ...components,
        Probe: {
          mounted() {
            typeAtMount = (document.querySelector('[data-testid="input"]') as HTMLInputElement).type
          },
          render: () => null,
        },
      },
      template: `<div>${field('default-revealed')}<Probe /></div>`,
    })
    expect(typeAtMount).toBe('password')
    await expect.poll(() => input().type).toBe('text')
    await expect.element(toggle()).toHaveAttribute('aria-pressed', 'true')
  })

  it('supports v-model:revealed (controlled)', async () => {
    const revealed = ref(false)
    await render({
      components,
      setup: () => ({ revealed }),
      template: field('v-model:revealed="revealed"'),
    })
    await toggle().click()
    expect(revealed.value).toBe(true)
    await expect.poll(() => input().type).toBe('text')
    revealed.value = false
    await expect.poll(() => input().type).toBe('password')
  })

  it('stays put when controlled without an update handler', async () => {
    const onRevealedChange = vi.fn()
    await render({
      components,
      setup: () => ({ onRevealedChange }),
      template: field(':revealed="false" @revealed-change="onRevealedChange"'),
    })
    await toggle().click()
    expect(onRevealedChange).toHaveBeenCalledWith(true, expect.anything())
    await expect.element(toggle()).toHaveAttribute('aria-pressed', 'false')
    expect(input().type).toBe('password')
  })

  it('does not change when the change is canceled', async () => {
    await render({
      components,
      setup: () => ({ cancel: (_: boolean, details: { cancel: () => void }) => details.cancel() }),
      template: field('@revealed-change="cancel"'),
    })
    await toggle().click()
    await expect.element(toggle()).toHaveAttribute('aria-pressed', 'false')
    expect(input().type).toBe('password')
  })

  it('keeps focus on a focused input when the toggle is pressed with the pointer', async () => {
    await render({ components, template: field() })
    await userEvent.type(page.getByTestId('input'), 'abc')
    expect(document.activeElement).toBe(input())
    await toggle().click()
    await expect.poll(() => input().type).toBe('text')
    expect(document.activeElement).toBe(input())
    expect(input().value).toBe('abc')
  })

  it('toggles with the keyboard', async () => {
    await render({ components, template: field() })
    ;(toggle().element() as HTMLElement).focus()
    await userEvent.keyboard('{Enter}')
    await expect.element(toggle()).toHaveAttribute('aria-pressed', 'true')
    await userEvent.keyboard(' ')
    await expect.element(toggle()).toHaveAttribute('aria-pressed', 'false')
  })

  it('supports v-model on the input and emits valueChange', async () => {
    const value = ref('')
    const onValueChange = vi.fn()
    await render({
      components,
      setup: () => ({ value, onValueChange }),
      template: field('', 'v-model="value" @value-change="onValueChange"'),
    })
    await userEvent.type(page.getByTestId('input'), 'pw')
    expect(value.value).toBe('pw')
    expect(onValueChange).toHaveBeenLastCalledWith(
      'pw',
      expect.objectContaining({ reason: 'none' }),
    )
  })

  it('uses the id from Root, the input id over it, and points aria-controls at it', async () => {
    await render({ components, template: field('id="root-id"') })
    expect(input().id).toBe('root-id')
    await expect.element(toggle()).toHaveAttribute('aria-controls', 'root-id')
  })

  it('prefers the Input id', async () => {
    await render({ components, template: field('id="root-id"', 'id="own-id"') })
    expect(input().id).toBe('own-id')
    await expect.element(toggle()).toHaveAttribute('aria-controls', 'own-id')
  })

  it('applies a custom autocomplete while hidden and forces type', async () => {
    await render({ components, template: field('', 'autocomplete="new-password" type="email"') })
    expect(input().getAttribute('autocomplete')).toBe('new-password')
    expect(input().type).toBe('password')
    await toggle().click()
    await expect.poll(() => input().getAttribute('autocomplete')).toBe('off')
  })

  it('lets attributes override the input defaults', async () => {
    await render({ components, template: field('', 'spellcheck="true"') })
    expect(input().getAttribute('spellcheck')).toBe('true')
  })

  it('disables the input and toggle from Root disabled', async () => {
    const onRevealedChange = vi.fn()
    await render({
      components,
      setup: () => ({ onRevealedChange }),
      template: field('disabled @revealed-change="onRevealedChange"'),
    })
    expect(input().disabled).toBe(true)
    expect((toggle().element() as HTMLButtonElement).disabled).toBe(true)
    for (const id of ['input', 'group', 'off']) {
      await expect.element(page.getByTestId(id)).toHaveAttribute('data-disabled', '')
    }
    await expect.element(toggle()).toHaveAttribute('data-disabled', '')
    await toggle().click({ force: true })
    expect(onRevealedChange).not.toHaveBeenCalled()
  })

  it('disables only the toggle from Toggle disabled', async () => {
    await render({ components, template: field('', '', 'disabled') })
    expect(input().disabled).toBe(false)
    await expect.element(toggle()).toHaveAttribute('data-disabled', '')
    await expect.element(page.getByTestId('off')).toHaveAttribute('data-disabled', '')
    await expect.element(page.getByTestId('group')).not.toHaveAttribute('data-disabled')
  })

  it('supports a non-native toggle', async () => {
    await render({ components, template: field('', '', 'as="span" :native-button="false"') })
    const el = toggle().element()
    expect(el.tagName).toBe('SPAN')
    expect(el.getAttribute('role')).toBe('button')
    expect(el.hasAttribute('type')).toBe(false)
    await toggle().click()
    await expect.element(toggle()).toHaveAttribute('aria-pressed', 'true')
  })

  it('forces type="button" on a native toggle', async () => {
    const onSubmit = vi.fn((e: Event) => e.preventDefault())
    await render({
      components,
      setup: () => ({ onSubmit }),
      template: `<form @submit="onSubmit">${field('', '', 'type="submit"')}</form>`,
    })
    expect(toggle().element().getAttribute('type')).toBe('button')
    await toggle().click()
    expect(onSubmit).not.toHaveBeenCalled()
  })

  it('animates indicators with data-starting-style and data-ending-style', async () => {
    await render({
      components,
      template: `
        <PFRoot>
          <PFInput aria-label="Password" />
          <PFToggle aria-label="Show password">
            <PFIndicator match="on" data-testid="on" style="transition: opacity 200ms" class="ind">on</PFIndicator>
            <PFIndicator match="off" data-testid="off" style="transition: opacity 200ms" class="ind">off</PFIndicator>
          </PFToggle>
        </PFRoot>`,
    })
    const style = document.createElement('style')
    style.textContent = '.ind[data-ending-style], .ind[data-starting-style] { opacity: 0 }'
    document.head.appendChild(style)
    await toggle().click()
    await expect.element(page.getByTestId('off')).toHaveAttribute('data-ending-style', '')
    await expect.element(page.getByTestId('on')).toBeInTheDocument()
    await expect.element(page.getByTestId('off')).not.toBeInTheDocument()
    await expect.element(page.getByTestId('on')).not.toHaveAttribute('data-starting-style')
    style.remove()
  })

  it('exposes state through scoped slots', async () => {
    await render({
      components,
      template: `
        <PFRoot v-slot="{ revealed }">
          <span data-testid="root">{{ revealed }}</span>
          <PFInput aria-label="Password" />
          <PFToggle aria-label="Show password" v-slot="s">
            <PFIndicator v-slot="i"><span data-testid="ind">{{ s.revealed }}-{{ i.transitionStatus }}</span></PFIndicator>
          </PFToggle>
        </PFRoot>`,
    })
    await expect.element(page.getByTestId('root')).toHaveTextContent('false')
    await toggle().click()
    await expect.element(page.getByTestId('root')).toHaveTextContent('true')
    await expect.element(page.getByTestId('ind')).toHaveTextContent('true-idle')
  })

  it('throws outside Root', async () => {
    await expect(render(PasswordField.Toggle)).rejects.toThrow(
      '<PasswordField.Toggle> must be used within <PasswordField.Root>.',
    )
  })

  it('exports its data attribute maps', () => {
    expect(PasswordFieldGroupDataAttributes).toMatchObject({
      revealed: 'data-revealed',
      focused: 'data-focused',
    })
    expect(PasswordFieldInputDataAttributes.invalid).toBe('data-invalid')
    expect(PasswordFieldToggleDataAttributes).toEqual({
      revealed: 'data-revealed',
      disabled: 'data-disabled',
    })
    expect(PasswordFieldToggleIndicatorDataAttributes.startingStyle).toBe('data-starting-style')
  })
})

describe('PasswordField forms', () => {
  it('hides the password on submit and restores the initial visibility on reset', async () => {
    const onRevealedChange = vi.fn()
    const onSubmit = vi.fn((e: Event) => e.preventDefault())
    await render({
      components,
      setup: () => ({ onRevealedChange, onSubmit }),
      template: `
        <form @submit="onSubmit">
          ${field('@revealed-change="onRevealedChange"')}
          <button type="submit">Submit</button>
          <button type="reset">Reset</button>
        </form>`,
    })
    await toggle().click()
    await expect.poll(() => input().type).toBe('text')
    await page.getByRole('button', { name: 'Submit' }).click()
    expect(onSubmit).toHaveBeenCalled()
    await expect.poll(() => input().type).toBe('password')
    expect(onRevealedChange).toHaveBeenLastCalledWith(
      false,
      expect.objectContaining({ reason: 'form-submit' }),
    )
    expect(onRevealedChange.mock.lastCall?.[1].event).toBeInstanceOf(SubmitEvent)
    await toggle().click()
    await page.getByRole('button', { name: 'Reset' }).click()
    await expect.poll(() => input().type).toBe('password')
    expect(onRevealedChange).toHaveBeenLastCalledWith(
      false,
      expect.objectContaining({ reason: 'form-reset' }),
    )
  })

  it('restores defaultRevealed on reset', async () => {
    await render({
      components,
      template: `<form>${field('default-revealed')}<button type="reset">Reset</button></form>`,
    })
    await expect.poll(() => input().type).toBe('text')
    await toggle().click()
    await expect.poll(() => input().type).toBe('password')
    await page.getByRole('button', { name: 'Reset' }).click()
    await expect.poll(() => input().type).toBe('text')
  })

  it('reports submit while controlled even when already hidden', async () => {
    const onRevealedChange = vi.fn()
    await render({
      components,
      setup: () => ({ onRevealedChange, prevent: (e: Event) => e.preventDefault() }),
      template: `
        <form @submit="prevent">
          ${field(':revealed="false" @revealed-change="onRevealedChange"')}
          <button type="submit">Submit</button>
        </form>`,
    })
    await page.getByRole('button', { name: 'Submit' }).click()
    expect(onRevealedChange).toHaveBeenCalledWith(
      false,
      expect.objectContaining({ reason: 'form-submit' }),
    )
  })

  it('does not report submit when uncontrolled and already hidden', async () => {
    const onRevealedChange = vi.fn()
    await render({
      components,
      setup: () => ({ onRevealedChange, prevent: (e: Event) => e.preventDefault() }),
      template: `
        <form @submit="prevent">
          ${field('@revealed-change="onRevealedChange"')}
          <button type="submit">Submit</button>
        </form>`,
    })
    await page.getByRole('button', { name: 'Submit' }).click()
    expect(onRevealedChange).not.toHaveBeenCalled()
  })

  it('keeps the password revealed when the submit change is canceled', async () => {
    await render({
      components,
      setup: () => ({
        prevent: (e: Event) => e.preventDefault(),
        onChange: (_: boolean, d: { reason: string; cancel: () => void }) => {
          if (d.reason === 'form-submit') d.cancel()
        },
      }),
      template: `
        <form @submit="prevent">
          ${field('@revealed-change="onChange"')}
          <button type="submit">Submit</button>
        </form>`,
    })
    await toggle().click()
    await page.getByRole('button', { name: 'Submit' }).click()
    await expect.poll(() => input().type).toBe('text')
  })

  it('ignores submits of other forms', async () => {
    await render({
      components,
      setup: () => ({ prevent: (e: Event) => e.preventDefault() }),
      template: `
        <div>
          <form>${field()}</form>
          <form @submit="prevent"><button type="submit">Other</button></form>
        </div>`,
    })
    await toggle().click()
    await page.getByRole('button', { name: 'Other' }).click()
    await expect.element(toggle()).toHaveAttribute('aria-pressed', 'true')
  })

  it('integrates with Field and Form', async () => {
    const onFormSubmit = vi.fn()
    await render({
      components,
      setup: () => ({ onFormSubmit }),
      template: `
        <Form @form-submit="onFormSubmit">
          <FieldRoot name="password">
            <FieldLabel>Password</FieldLabel>
            <PFRoot>
              <PFGroup data-testid="group">
                <PFInput data-testid="input" required />
                <PFToggle aria-label="Show password" />
              </PFGroup>
            </PFRoot>
            <FieldDescription>At least 8 characters</FieldDescription>
            <FieldError data-testid="error" />
          </FieldRoot>
          <button type="submit">Submit</button>
        </Form>`,
    })
    const pw = page.getByLabelText('Password', { exact: true })
    expect(pw.element()).toBe(input())
    const description = page.getByText('At least 8 characters').element()
    expect(input().getAttribute('aria-describedby')).toContain(description.id)
    await expect.element(toggle()).toHaveAttribute('aria-controls', input().id)
    await page.getByRole('button', { name: 'Submit' }).click()
    expect(onFormSubmit).not.toHaveBeenCalled()
    await expect.element(page.getByTestId('input')).toHaveAttribute('data-invalid', '')
    await expect.element(page.getByTestId('group')).toHaveAttribute('data-invalid', '')
    expect(document.activeElement).toBe(input())
    await expect.element(page.getByTestId('group')).toHaveAttribute('data-focused', '')
    await userEvent.type(pw, 'secret')
    await expect.element(page.getByTestId('group')).toHaveAttribute('data-filled', '')
    await expect.element(page.getByTestId('group')).toHaveAttribute('data-dirty', '')
    await expect.element(page.getByTestId('input')).toHaveAttribute('data-dirty', '')
    await page.getByRole('button', { name: 'Submit' }).click()
    expect(onFormSubmit).toHaveBeenCalledWith({ password: 'secret' }, expect.anything())
    await expect.element(page.getByTestId('group')).toHaveAttribute('data-touched', '')
  })

  it('is disabled by Field.Root and Fieldset.Root', async () => {
    await render({
      components,
      template: `
        <div>
          <FieldRoot disabled>
            <PFRoot><PFInput data-testid="a" /><PFToggle data-testid="ta" /></PFRoot>
          </FieldRoot>
          <FieldsetRoot disabled>
            <PFRoot><PFInput data-testid="b" /><PFToggle data-testid="tb" /></PFRoot>
          </FieldsetRoot>
        </div>`,
    })
    for (const id of ['a', 'b', 'ta', 'tb']) {
      await expect.element(page.getByTestId(id)).toBeDisabled()
      await expect.element(page.getByTestId(id)).toHaveAttribute('data-disabled', '')
    }
  })
})

describe('PasswordField CSPProvider', () => {
  beforeEach(() => styleElement()?.remove())

  it('injects the native reveal style once with the nonce', async () => {
    await render({
      components,
      template: `<CSPProvider nonce="n1">${field()}<PFRoot><PFInput aria-label="Other" /></PFRoot></CSPProvider>`,
    })
    await expect.poll(() => styleElement()).not.toBeNull()
    expect(styleElement()?.nonce).toBe('n1')
    expect(styleElement()?.textContent).toBe(
      '.base-ui-hide-native-reveal::-ms-reveal{display:none}',
    )
    expect(document.querySelectorAll(`#${STYLE_ID}`)).toHaveLength(1)
  })

  it('injects the style without a nonce outside a provider', async () => {
    await render({ components, template: field() })
    await expect.poll(() => styleElement()).not.toBeNull()
    expect(styleElement()?.nonce).toBe('')
  })

  it('skips the style element with disableStyleElements but keeps the class', async () => {
    await render({
      components,
      template: `<CSPProvider disable-style-elements>${field()}</CSPProvider>`,
    })
    expect(input()).toHaveClass('base-ui-hide-native-reveal')
    expect(styleElement()).toBeNull()
  })
})
