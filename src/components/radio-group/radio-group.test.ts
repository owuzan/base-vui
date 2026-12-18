import { beforeAll, describe, expect, it, vi } from 'vitest'
import { page, userEvent } from 'vitest/browser'
import { render } from 'vitest-browser-vue'
import { ref } from 'vue'
import { RadioGroup, RadioGroupDataAttributes } from '.'
import * as Radio from '../radio'
import * as Field from '../field'
import * as Fieldset from '../fieldset'
import { Form } from '../form'
import DirectionProvider from '../direction-provider/DirectionProvider.vue'

const components = {
  RadioGroup,
  RadioRoot: Radio.Root,
  RadioIndicator: Radio.Indicator,
  FieldRoot: Field.Root,
  FieldLabel: Field.Label,
  FieldItem: Field.Item,
  FieldError: Field.Error,
  FieldsetRoot: Fieldset.Root,
  FieldsetLegend: Fieldset.Legend,
  Form,
  DirectionProvider,
}

beforeAll(() => {
  const style = document.createElement('style')
  style.textContent = `
    [role="radio"] { display: inline-block; width: 16px; height: 16px; }
    .fade { transition: opacity 100ms; }
    .fade[data-starting-style], .fade[data-ending-style] { opacity: 0; }`
  document.head.appendChild(style)
})

const radio = (name: string) => page.getByRole('radio', { name, exact: true })
const isChecked = (name: string) => radio(name).element().getAttribute('aria-checked') === 'true'
const active = () => document.activeElement

const items = `
  <label><RadioRoot value="a" />Alpha</label>
  <label><RadioRoot value="b" />Beta</label>
  <label><RadioRoot value="c" />Gamma</label>`

describe('RadioGroup', () => {
  it('renders a radiogroup with ARIA attributes', async () => {
    await render({
      components,
      template: `<RadioGroup aria-label="Letters" required read-only data-testid="g">${items}</RadioGroup>`,
    })
    const group = page.getByRole('radiogroup', { name: 'Letters' })
    await expect.element(group).toHaveAttribute('aria-required', 'true')
    await expect.element(group).toHaveAttribute('aria-readonly', 'true')
    expect(group.element().tagName).toBe('DIV')
    await expect.element(radio('Alpha')).toHaveAttribute('aria-checked', 'false')
    await expect.element(radio('Alpha')).toHaveAttribute('data-readonly', '')
    await expect.element(radio('Alpha')).toHaveAttribute('data-required', '')
  })

  it('is uncontrolled with defaultValue and emits valueChange', async () => {
    const onValueChange = vi.fn()
    await render({
      components,
      setup: () => ({ onValueChange }),
      template: `<RadioGroup default-value="b" @value-change="onValueChange">${items}</RadioGroup>`,
    })
    expect(isChecked('Beta')).toBe(true)
    await userEvent.click(radio('Gamma'))
    await expect.element(radio('Gamma')).toHaveAttribute('aria-checked', 'true')
    await expect.element(radio('Beta')).toHaveAttribute('data-unchecked', '')
    expect(onValueChange).toHaveBeenCalledTimes(1)
    expect(onValueChange).toHaveBeenLastCalledWith('c', expect.objectContaining({ reason: 'none' }))
    await userEvent.click(radio('Gamma'))
    expect(onValueChange).toHaveBeenCalledTimes(1)
  })

  it('is controlled with v-model and supports non-string values', async () => {
    const value = ref<unknown>(2)
    await render({
      components,
      setup: () => ({ value }),
      template: `
        <RadioGroup v-model="value">
          <label><RadioRoot :value="1" />One</label>
          <label><RadioRoot :value="2" />Two</label>
        </RadioGroup>`,
    })
    expect(isChecked('Two')).toBe(true)
    await userEvent.click(page.getByText('One'))
    expect(value.value).toBe(1)
    value.value = 2
    await expect.element(radio('Two')).toHaveAttribute('aria-checked', 'true')
  })

  it('can cancel a change', async () => {
    await render({
      components,
      setup: () => ({ cancel: (_: unknown, d: { cancel: () => void }) => d.cancel() }),
      template: `<RadioGroup default-value="a" @value-change="cancel">${items}</RadioGroup>`,
    })
    await userEvent.click(radio('Beta'))
    await expect.element(radio('Beta')).toHaveAttribute('aria-checked', 'false')
    expect(isChecked('Alpha')).toBe(true)
    const inputs = document.querySelectorAll<HTMLInputElement>('input[type="radio"]')
    await expect.poll(() => [...inputs].map((i) => i.checked)).toEqual([true, false, false])
  })

  describe('keyboard', () => {
    it('uses a roving tabindex on the checked radio, or the first enabled one', async () => {
      await render({
        components,
        template: `
          <RadioGroup><label><RadioRoot value="x" disabled />X</label>${items}</RadioGroup>
          <RadioGroup default-value="b">${items.replace(/Alpha|Beta|Gamma/g, (m) => m + '2')}</RadioGroup>`,
      })
      expect(radio('X').element().getAttribute('tabindex')).toBe('-1')
      expect(radio('Alpha').element().getAttribute('tabindex')).toBe('0')
      expect(radio('Beta').element().getAttribute('tabindex')).toBe('-1')
      expect(radio('Alpha2').element().getAttribute('tabindex')).toBe('-1')
      expect(radio('Beta2').element().getAttribute('tabindex')).toBe('0')
    })

    it('arrow keys move focus and select, wrapping and skipping disabled radios', async () => {
      const value = ref<unknown>('a')
      await render({
        components,
        setup: () => ({ value }),
        template: `
          <RadioGroup v-model="value">
            <label><RadioRoot value="a" />Alpha</label>
            <label><RadioRoot value="b" disabled />Beta</label>
            <label><RadioRoot value="c" />Gamma</label>
          </RadioGroup>`,
      })
      ;(radio('Alpha').element() as HTMLElement).focus()
      await userEvent.keyboard('{ArrowDown}')
      expect(active()).toBe(radio('Gamma').element())
      expect(value.value).toBe('c')
      await userEvent.keyboard('{ArrowRight}')
      expect(active()).toBe(radio('Alpha').element())
      expect(value.value).toBe('a')
      await userEvent.keyboard('{ArrowUp}')
      expect(value.value).toBe('c')
      await userEvent.keyboard('{ArrowLeft}')
      expect(value.value).toBe('a')
      await expect.element(radio('Alpha')).toHaveAttribute('tabindex', '0')
      await expect.element(radio('Gamma')).toHaveAttribute('tabindex', '-1')
    })

    it('mirrors horizontal arrows in RTL', async () => {
      const value = ref<unknown>('a')
      await render({
        components,
        setup: () => ({ value }),
        template: `<DirectionProvider direction="rtl"><RadioGroup v-model="value">${items}</RadioGroup></DirectionProvider>`,
      })
      ;(radio('Alpha').element() as HTMLElement).focus()
      await userEvent.keyboard('{ArrowLeft}')
      expect(value.value).toBe('b')
    })

    it('selects with Space but not Enter; arrows only move focus when readOnly', async () => {
      const value = ref<unknown>(undefined)
      const readOnly = ref(false)
      await render({
        components,
        setup: () => ({ value, readOnly }),
        template: `<RadioGroup v-model="value" :read-only="readOnly">${items}</RadioGroup>`,
      })
      ;(radio('Beta').element() as HTMLElement).focus()
      await userEvent.keyboard('{Enter}')
      expect(value.value).toBeUndefined()
      await userEvent.keyboard(' ')
      expect(value.value).toBe('b')
      readOnly.value = true
      await expect.element(radio('Beta')).toHaveAttribute('aria-readonly', 'true')
      await userEvent.keyboard('{ArrowDown}')
      expect(active()).toBe(radio('Gamma').element())
      await userEvent.keyboard(' ')
      await userEvent.click(radio('Alpha'))
      expect(value.value).toBe('b')
    })
  })

  describe('disabled & indicator', () => {
    it('disables every radio when the group is disabled', async () => {
      const onValueChange = vi.fn()
      await render({
        components,
        setup: () => ({ onValueChange }),
        template: `<RadioGroup disabled data-testid="g" @value-change="onValueChange">${items}</RadioGroup>`,
      })
      await expect.element(page.getByTestId('g')).toHaveAttribute('data-disabled', '')
      await expect.element(page.getByTestId('g')).toHaveAttribute('aria-disabled', 'true')
      await expect.element(radio('Alpha')).toHaveAttribute('aria-disabled', 'true')
      await expect.element(radio('Alpha')).toHaveAttribute('data-disabled', '')
      await userEvent.click(radio('Alpha'), { force: true })
      await userEvent.click(page.getByText('Beta'), { force: true })
      expect(onValueChange).not.toHaveBeenCalled()
    })

    it('mounts the indicator only for the checked radio, with transition attributes', async () => {
      await render({
        components,
        template: `
          <RadioGroup default-value="a">
            <label><RadioRoot value="a"><RadioIndicator data-testid="ia" class="fade" /></RadioRoot>A</label>
            <label><RadioRoot value="b"><RadioIndicator data-testid="ib" /></RadioRoot>B</label>
            <label><RadioRoot value="c"><RadioIndicator keep-mounted data-testid="ic" /></RadioRoot>C</label>
          </RadioGroup>`,
      })
      await expect.element(page.getByTestId('ia')).toHaveAttribute('data-checked', '')
      await expect.element(page.getByTestId('ib')).not.toBeInTheDocument()
      await expect.element(page.getByTestId('ic')).toHaveAttribute('data-unchecked', '')
      const indicator = page.getByTestId('ia').element()
      let ending = false
      const observer = new MutationObserver(() => {
        if (indicator.hasAttribute('data-ending-style')) ending = true
      })
      observer.observe(indicator, { attributes: true })
      await userEvent.click(radio('B'))
      await expect.poll(() => ending).toBe(true)
      await expect.element(page.getByTestId('ia')).not.toBeInTheDocument()
      observer.disconnect()
      await expect.element(page.getByTestId('ib')).toHaveAttribute('data-checked', '')
    })
  })

  describe('forms', () => {
    it('submits the checked value under the group name only', async () => {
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
            <RadioGroup name="letter">${items}</RadioGroup>
            <button type="submit">Submit</button>
          </form>`,
      })
      await userEvent.click(page.getByRole('button', { name: 'Submit' }))
      expect([...data!.entries()]).toEqual([])
      await userEvent.click(radio('Gamma'))
      await userEvent.click(page.getByRole('button', { name: 'Submit' }))
      expect([...data!.entries()]).toEqual([['letter', 'c']])
    })

    it('validates required in a Form, focuses the first radio and submits values', async () => {
      const onFormSubmit = vi.fn()
      await render({
        components,
        setup: () => ({ onFormSubmit }),
        template: `
          <Form @form-submit="onFormSubmit">
            <FieldRoot name="letter">
              <FieldsetRoot>
                <FieldsetLegend>Letter</FieldsetLegend>
                <RadioGroup required data-testid="g">${items}</RadioGroup>
              </FieldsetRoot>
              <FieldError data-testid="err" />
            </FieldRoot>
            <button type="submit">Submit</button>
          </Form>`,
      })
      await userEvent.click(page.getByRole('button', { name: 'Submit' }))
      expect(onFormSubmit).not.toHaveBeenCalled()
      await expect.poll(() => active()).toBe(radio('Alpha').element())
      await expect.element(page.getByTestId('err')).toBeInTheDocument()
      await expect.element(page.getByTestId('g')).toHaveAttribute('aria-invalid', 'true')
      await expect.element(radio('Alpha')).toHaveAttribute('data-invalid', '')
      await userEvent.keyboard('{ArrowDown}')
      await expect.element(page.getByTestId('err')).not.toBeInTheDocument()
      await expect.element(radio('Beta')).toHaveAttribute('data-dirty', '')
      await expect.element(radio('Beta')).toHaveAttribute('data-filled', '')
      await expect.element(radio('Beta')).toHaveAttribute('data-focused', '')
      await userEvent.click(page.getByRole('button', { name: 'Submit' }))
      expect(onFormSubmit).toHaveBeenCalledWith({ letter: 'b' }, expect.anything())
    })

    it('labels items with Field.Item and the group with Field.Label', async () => {
      await render({
        components,
        template: `
          <FieldRoot name="size">
            <FieldLabel :native-label="false" as="div">Size</FieldLabel>
            <RadioGroup>
              <FieldItem><RadioRoot value="s" /><FieldLabel>Small</FieldLabel></FieldItem>
              <FieldItem disabled><RadioRoot value="l" /><FieldLabel>Large</FieldLabel></FieldItem>
            </RadioGroup>
          </FieldRoot>`,
      })
      await expect.element(page.getByRole('radiogroup', { name: 'Size' })).toBeInTheDocument()
      await expect.element(radio('Large')).toHaveAttribute('aria-disabled', 'true')
      await userEvent.click(page.getByText('Small'))
      await expect.element(radio('Small')).toHaveAttribute('aria-checked', 'true')
    })

    it('is disabled by Field.Root and Fieldset.Root', async () => {
      await render({
        components,
        template: `
          <FieldRoot disabled><RadioGroup data-testid="a">${items}</RadioGroup></FieldRoot>
          <FieldsetRoot disabled><FieldRoot><RadioGroup data-testid="b"><label><RadioRoot value="z" />Zed</label></RadioGroup></FieldRoot></FieldsetRoot>`,
      })
      await expect.element(page.getByTestId('a')).toHaveAttribute('data-disabled', '')
      await expect.element(page.getByTestId('b')).toHaveAttribute('data-disabled', '')
      await expect.element(radio('Alpha')).toHaveAttribute('aria-disabled', 'true')
      await expect.element(radio('Zed')).toHaveAttribute('aria-disabled', 'true')
    })
  })
})

describe('RadioGroup (Base UI parity)', () => {
  it('is labelled by the Fieldset legend when there is no Field.Label', async () => {
    await render({
      components,
      template: `
        <FieldsetRoot>
          <FieldsetLegend>Size</FieldsetLegend>
          <RadioGroup><RadioRoot value="s" aria-label="S" /></RadioGroup>
        </FieldsetRoot>`,
    })
    await expect.element(page.getByRole('radiogroup', { name: 'Size' })).toBeInTheDocument()
  })

  it('exposes field state to the slot and the hidden input through a template ref', async () => {
    const group = ref<{ input: HTMLInputElement | null; element: HTMLElement | null } | null>(null)
    await render({
      components,
      setup: () => ({ group }),
      template: `
        <FieldRoot>
          <RadioGroup ref="group" name="size" v-slot="{ dirty, filled }">
            <span data-testid="state">{{ dirty }}-{{ filled }}</span>
            <RadioRoot value="s" aria-label="S" />
          </RadioGroup>
        </FieldRoot>`,
    })
    await expect.element(page.getByTestId('state')).toHaveTextContent('false-false')
    await userEvent.click(page.getByRole('radio', { name: 'S' }))
    await expect.element(page.getByTestId('state')).toHaveTextContent('true-true')
    expect(group.value?.input?.value).toBe('s')
    expect(group.value?.input?.name).toBe('size')
    expect(group.value?.element).toBe(page.getByRole('radiogroup').element())
  })

  it('exposes the checked radio input, otherwise the first enabled one, as input', async () => {
    const group = ref<{ input: HTMLInputElement | null } | null>(null)
    const size = ref<string | undefined>(undefined)
    await render({
      components,
      setup: () => ({ group, size }),
      template: `
        <RadioGroup ref="group" name="size" v-model="size">
          <RadioRoot value="s" aria-label="S" disabled />
          <RadioRoot value="m" aria-label="M" />
          <RadioRoot value="l" aria-label="L" />
        </RadioGroup>`,
    })
    const inputs = [...document.querySelectorAll<HTMLInputElement>('input[name="size"]')]
    expect(inputs).toHaveLength(3)
    await expect.poll(() => group.value?.input).toBe(inputs[1])
    await userEvent.click(page.getByRole('radio', { name: 'L' }))
    await expect.poll(() => group.value?.input).toBe(inputs[2])
    size.value = 's'
    await expect.poll(() => group.value?.input).toBe(inputs[0])
  })

  it('exports its data attribute map', () => {
    expect(RadioGroupDataAttributes.disabled).toBe('data-disabled')
  })
})
