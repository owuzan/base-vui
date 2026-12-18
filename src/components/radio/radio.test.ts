import { beforeAll, describe, expect, it, vi } from 'vitest'
import { page, userEvent } from 'vitest/browser'
import { render } from 'vitest-browser-vue'
import { createApp, ref } from 'vue'
import * as Radio from '.'
import * as Field from '../field'
import { RadioGroup } from '../radio-group'

const components = { RadioGroup, RadioRoot: Radio.Root, RadioIndicator: Radio.Indicator }

beforeAll(() => {
  const style = document.createElement('style')
  style.textContent = '[role="radio"] { display: inline-block; width: 16px; height: 16px; }'
  document.head.appendChild(style)
})

const radio = (name: string) => page.getByRole('radio', { name, exact: true })

describe('Radio', () => {
  it('renders a span with role radio and a hidden radio input', async () => {
    await render({
      components,
      template: `<RadioGroup name="g"><RadioRoot value="a" aria-label="A" data-testid="r" /></RadioGroup>`,
    })
    const el = page.getByTestId('r').element()
    expect(el.tagName).toBe('SPAN')
    await expect.element(radio('A')).toHaveAttribute('aria-checked', 'false')
    await expect.element(radio('A')).toHaveAttribute('data-unchecked', '')
    const input = document.querySelector('input[type="radio"]') as HTMLInputElement
    expect(input.getAttribute('aria-hidden')).toBe('true')
    expect(input.tabIndex).toBe(-1)
  })

  it('gives each hidden input the group name and form and its serialized value', async () => {
    await render({
      components,
      setup: () => ({ item: { id: 1 } }),
      template: `
        <form id="f"><button type="submit">Submit</button></form>
        <RadioGroup name="g" form="f" :default-value="item">
          <RadioRoot value="a" aria-label="A" />
          <RadioRoot :value="item" aria-label="B" />
        </RadioGroup>`,
    })
    const inputs = [...document.querySelectorAll<HTMLInputElement>('input[type="radio"]')]
    expect(inputs.map((input) => [input.name, input.value, input.getAttribute('form')])).toEqual([
      ['g', 'a', 'f'],
      ['g', '{"id":1}', 'f'],
    ])
    await expect.element(radio('B')).toHaveAttribute('aria-checked', 'true')
    expect(inputs[1].checked).toBe(true)
    const form = document.getElementById('f') as HTMLFormElement
    expect([...new FormData(form).entries()]).toEqual([['g', '{"id":1}']])
  })

  it('supports as, asChild and nativeButton', async () => {
    await render({
      components,
      template: `
        <RadioGroup>
          <RadioRoot value="a" as="button" native-button aria-label="A" />
          <RadioRoot value="b" as-child aria-label="B"><em /></RadioRoot>
        </RadioGroup>`,
    })
    expect(radio('A').element().tagName).toBe('BUTTON')
    expect(radio('A').element().getAttribute('type')).toBe('button')
    expect(radio('B').element().tagName).toBe('EM')
    await userEvent.click(radio('B'))
    await expect.element(radio('B')).toHaveAttribute('aria-checked', 'true')
    ;(radio('A').element() as HTMLElement).focus()
    await userEvent.keyboard(' ')
    await expect.element(radio('A')).toHaveAttribute('aria-checked', 'true')
  })

  it('exposes state to the default slot of Root and Indicator', async () => {
    await render({
      components,
      template: `
        <RadioGroup default-value="a">
          <RadioRoot value="a" aria-label="A" v-slot="{ checked }">
            <RadioIndicator v-slot="s">{{ checked }}-{{ s.checked }}</RadioIndicator>
          </RadioRoot>
        </RadioGroup>`,
    })
    await expect.element(page.getByText('true-true')).toBeInTheDocument()
  })

  it('applies per-item disabled, readOnly and required', async () => {
    const onValueChange = vi.fn()
    await render({
      components,
      setup: () => ({ onValueChange }),
      template: `
        <RadioGroup @value-change="onValueChange">
          <RadioRoot value="a" disabled aria-label="A" />
          <RadioRoot value="b" read-only aria-label="B" />
          <RadioRoot value="c" required aria-label="C" />
        </RadioGroup>`,
    })
    await expect.element(radio('A')).toHaveAttribute('data-disabled', '')
    await expect.element(radio('B')).toHaveAttribute('data-readonly', '')
    await expect.element(radio('C')).toHaveAttribute('data-required', '')
    expect(radio('C').element().hasAttribute('aria-required')).toBe(false)
    await userEvent.click(radio('A'), { force: true })
    await userEvent.click(radio('B'))
    expect(onValueChange).not.toHaveBeenCalled()
    await userEvent.click(radio('C'))
    expect(onValueChange).toHaveBeenCalledWith('c', expect.anything())
  })

  it('renders standalone outside RadioGroup like Base UI: unchecked and inert to presses', async () => {
    await render({
      components,
      template: `<RadioRoot value="a" aria-label="Solo"><RadioIndicator data-testid="ind" /></RadioRoot>`,
    })
    await expect.element(radio('Solo')).toHaveAttribute('aria-checked', 'false')
    await expect.element(radio('Solo')).toHaveAttribute('tabindex', '0')
    await userEvent.click(radio('Solo'))
    await expect.element(radio('Solo')).toHaveAttribute('aria-checked', 'false')
    await expect.element(page.getByTestId('ind')).not.toBeInTheDocument()
  })

  it('renders standalone with an empty-string value as checked, like Base UI', async () => {
    await render({
      components,
      template: `<RadioRoot value="" aria-label="Empty" />`,
    })
    await expect.element(radio('Empty')).toHaveAttribute('aria-checked', 'true')
    await expect.element(radio('Empty')).toHaveAttribute('data-checked', '')
  })

  it('is named by a wrapping <label> as soon as mount returns', () => {
    const host = document.createElement('div')
    document.body.appendChild(host)
    const app = createApp({
      components,
      template: `<label><RadioGroup><RadioRoot value="a" /></RadioGroup><span>Option A</span></label>`,
    })
    app.mount(host)
    const root = host.querySelector('[role="radio"]')!
    const labelId = root.getAttribute('aria-labelledby')
    expect(labelId).toBeTruthy()
    expect(document.getElementById(labelId!)?.textContent).toBe('Option A')
    app.unmount()
    host.remove()
  })

  it('Radio.Indicator throws outside Radio.Root', async () => {
    await expect(render(Radio.Indicator)).rejects.toThrow(/Radio.Root/)
  })
})

describe('Radio (Base UI parity)', () => {
  it('the forwarded click on the hidden input does not reach ancestors', async () => {
    const onClick = vi.fn()
    await render({
      components,
      setup: () => ({ onClick }),
      template: `<RadioGroup @click="onClick"><RadioRoot value="a" aria-label="A" /></RadioGroup>`,
    })
    await userEvent.click(radio('A'))
    await expect.element(radio('A')).toHaveAttribute('aria-checked', 'true')
    expect(onClick).toHaveBeenCalledTimes(1)
  })

  it('with nativeButton the id goes on the root, which Field.Label then labels', async () => {
    await render({
      components: {
        ...components,
        FieldRoot: Field.Root,
        FieldItem: Field.Item,
        FieldLabel: Field.Label,
      },
      template: `
        <FieldRoot>
          <RadioGroup>
            <FieldItem><RadioRoot value="a" id="ra" native-button as="button" /><FieldLabel>Apple</FieldLabel></FieldItem>
          </RadioGroup>
        </FieldRoot>`,
    })
    const root = radio('Apple')
    expect(root.element().tagName).toBe('BUTTON')
    expect(root.element().id).toBe('ra')
    expect((document.querySelector('input[type="radio"]') as HTMLInputElement).id).toBe('')
    await userEvent.click(page.getByText('Apple'))
    await expect.element(root).toHaveAttribute('aria-checked', 'true')
  })

  it('exposes the hidden input and passes transitionStatus to the indicator slot', async () => {
    const r = ref<{ input: HTMLInputElement | null; element: HTMLElement | null } | null>(null)
    await render({
      components,
      setup: () => ({ r }),
      template: `
        <RadioGroup default-value="a">
          <RadioRoot ref="r" value="a" aria-label="A">
            <RadioIndicator v-slot="{ transitionStatus }" data-testid="i">{{ transitionStatus }}</RadioIndicator>
          </RadioRoot>
        </RadioGroup>`,
    })
    expect(r.value?.input).toBe(document.querySelector('input[type="radio"]'))
    expect(r.value?.element).toBe(radio('A').element())
    await expect.element(page.getByTestId('i')).toHaveTextContent('idle')
  })

  it('exports Base UI data attribute maps', () => {
    expect(Radio.RadioRootDataAttributes.checked).toBe('data-checked')
    expect(Radio.RadioIndicatorDataAttributes.endingStyle).toBe('data-ending-style')
  })
})
