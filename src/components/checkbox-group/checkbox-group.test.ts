import { beforeAll, describe, expect, it, vi } from 'vitest'
import { page, userEvent } from 'vitest/browser'
import { render } from 'vitest-browser-vue'
import { ref } from 'vue'
import { CheckboxGroup } from '.'
import * as Checkbox from '../checkbox'
import * as Field from '../field'
import * as Fieldset from '../fieldset'
import { Form } from '../form'

const components = {
  CheckboxGroup,
  CheckboxRoot: Checkbox.Root,
  CheckboxIndicator: Checkbox.Indicator,
  FieldRoot: Field.Root,
  FieldLabel: Field.Label,
  FieldItem: Field.Item,
  FieldError: Field.Error,
  FieldsetRoot: Fieldset.Root,
  FieldsetLegend: Fieldset.Legend,
  Form,
}

beforeAll(() => {
  const style = document.createElement('style')
  style.textContent = '[role="checkbox"] { display: inline-block; width: 16px; height: 16px; }'
  document.head.appendChild(style)
})

const box = (name: string) => page.getByRole('checkbox', { name, exact: true })
const checkedState = (name: string) => box(name).element().getAttribute('aria-checked')

const fruits = `
  <label><CheckboxRoot value="fuji" />Fuji</label>
  <label><CheckboxRoot value="gala" />Gala</label>
  <label><CheckboxRoot value="granny" />Granny</label>`

describe('CheckboxGroup', () => {
  it('renders a group with role and data attributes', async () => {
    await render({
      components,
      template: `<CheckboxGroup aria-label="Fruits" disabled data-testid="g">${fruits}</CheckboxGroup>`,
    })
    const group = page.getByRole('group', { name: 'Fruits' })
    await expect.element(group).toHaveAttribute('data-disabled', '')
    expect(group.element().tagName).toBe('DIV')
    await expect.element(box('Fuji')).toHaveAttribute('aria-disabled', 'true')
    await userEvent.click(box('Fuji'), { force: true })
    expect(checkedState('Fuji')).toBe('false')
  })

  it('is uncontrolled with defaultValue and emits valueChange', async () => {
    const onValueChange = vi.fn()
    await render({
      components,
      setup: () => ({ onValueChange }),
      template: `<CheckboxGroup :default-value="['gala']" @value-change="onValueChange">${fruits}</CheckboxGroup>`,
    })
    expect(checkedState('Gala')).toBe('true')
    expect(checkedState('Fuji')).toBe('false')
    await userEvent.click(box('Fuji'))
    await expect.element(box('Fuji')).toHaveAttribute('aria-checked', 'true')
    expect(onValueChange).toHaveBeenLastCalledWith(
      ['gala', 'fuji'],
      expect.objectContaining({ reason: 'none' }),
    )
    await userEvent.click(box('Gala'))
    expect(onValueChange).toHaveBeenLastCalledWith(['fuji'], expect.anything())
    await expect.element(box('Gala')).toHaveAttribute('data-unchecked', '')
  })

  it('is controlled with v-model and supports keyboard toggling', async () => {
    const value = ref<string[]>([])
    await render({
      components,
      setup: () => ({ value }),
      template: `<CheckboxGroup v-model="value">${fruits}</CheckboxGroup>`,
    })
    ;(box('Granny').element() as HTMLElement).focus()
    await userEvent.keyboard(' ')
    expect(value.value).toEqual(['granny'])
    value.value = ['fuji']
    await expect.element(box('Fuji')).toHaveAttribute('aria-checked', 'true')
    await expect.element(box('Granny')).toHaveAttribute('aria-checked', 'false')
  })

  it('respects disabled items', async () => {
    const value = ref<string[]>([])
    await render({
      components,
      setup: () => ({ value }),
      template: `
        <CheckboxGroup v-model="value">
          <label><CheckboxRoot value="a" disabled />A</label>
        </CheckboxGroup>`,
    })
    await userEvent.click(box('A'), { force: true })
    expect(value.value).toEqual([])
  })

  describe('parent checkbox', () => {
    const template = `
      <CheckboxGroup v-model="value" :all-values="['fuji', 'gala', 'granny']">
        <label><CheckboxRoot parent><CheckboxIndicator data-testid="ind" /></CheckboxRoot>All</label>
        ${fruits}
      </CheckboxGroup>`

    it('is checked, unchecked or indeterminate from the children and controls them', async () => {
      const value = ref<string[]>([])
      await render({ components, setup: () => ({ value }), template })
      await expect.element(box('All')).toHaveAttribute('aria-checked', 'false')
      const ids = ['Fuji', 'Gala', 'Granny'].map((n) => box(n).element().id)
      expect(box('All').element().getAttribute('aria-controls')).toBe(ids.join(' '))

      await userEvent.click(box('Gala'))
      await expect.element(box('All')).toHaveAttribute('aria-checked', 'mixed')
      await expect.element(box('All')).toHaveAttribute('data-indeterminate', '')
      await expect.element(page.getByTestId('ind')).toHaveAttribute('data-indeterminate', '')

      await userEvent.click(box('Fuji'))
      await userEvent.click(box('Granny'))
      await expect.element(box('All')).toHaveAttribute('aria-checked', 'true')

      await userEvent.click(box('All'))
      expect(value.value).toEqual([])
      await userEvent.click(box('All'))
      expect(value.value).toEqual(['fuji', 'gala', 'granny'])
    })

    it('cycles mixed -> all -> none -> previous selection', async () => {
      const value = ref<string[]>([])
      await render({ components, setup: () => ({ value }), template })
      await userEvent.click(box('Gala'))
      await userEvent.click(box('All'))
      expect(value.value).toEqual(['fuji', 'gala', 'granny'])
      await userEvent.click(box('All'))
      expect(value.value).toEqual([])
      await userEvent.click(box('All'))
      expect(value.value).toEqual(['gala'])
      await expect.element(box('All')).toHaveAttribute('aria-checked', 'mixed')
      ;(box('All').element() as HTMLElement).focus()
      await userEvent.keyboard(' ')
      expect(value.value).toEqual(['fuji', 'gala', 'granny'])
    })

    it('leaves disabled children untouched', async () => {
      const value = ref<string[]>([])
      await render({
        components,
        setup: () => ({ value }),
        template: `
          <CheckboxGroup v-model="value" :all-values="['a', 'b']">
            <label><CheckboxRoot parent />All</label>
            <label><CheckboxRoot value="a" />A</label>
            <label><CheckboxRoot value="b" disabled />B</label>
          </CheckboxGroup>`,
      })
      await userEvent.click(box('All'))
      expect(value.value).toEqual(['a'])
      await userEvent.click(box('All'))
      expect(value.value).toEqual([])
    })
  })

  it('submits every checked value under the field name', async () => {
    let data: FormData | undefined
    const onSubmit = (event: SubmitEvent) => {
      event.preventDefault()
      data = new FormData(event.target as HTMLFormElement)
    }
    const onFormSubmit = vi.fn()
    await render({
      components,
      setup: () => ({ onSubmit, onFormSubmit }),
      template: `
        <Form @submit="onSubmit" @form-submit="onFormSubmit">
          <FieldRoot name="fruits">
            <CheckboxGroup :default-value="['gala']" :all-values="['fuji', 'gala', 'granny']">
              <label><CheckboxRoot parent />All</label>
              ${fruits}
            </CheckboxGroup>
          </FieldRoot>
          <button type="submit">Submit</button>
        </Form>`,
    })
    await userEvent.click(box('Granny'))
    await userEvent.click(page.getByRole('button', { name: 'Submit' }))
    expect(data!.getAll('fruits')).toEqual(['gala', 'granny'])
    expect([...data!.keys()]).toEqual(['fruits', 'fruits'])
    expect(onFormSubmit).toHaveBeenCalledWith({ fruits: ['gala', 'granny'] }, expect.anything())
  })

  describe('Field integration', () => {
    it('labels the group and items with Fieldset.Legend and Field.Item labels', async () => {
      await render({
        components,
        template: `
          <FieldRoot name="opts">
            <FieldsetRoot>
              <FieldsetLegend>Options</FieldsetLegend>
              <CheckboxGroup :default-value="['x']" data-testid="group">
                <FieldItem><CheckboxRoot value="x" /><FieldLabel>Ex</FieldLabel></FieldItem>
                <FieldItem disabled><CheckboxRoot value="y" /><FieldLabel>Why</FieldLabel></FieldItem>
              </CheckboxGroup>
            </FieldsetRoot>
          </FieldRoot>`,
      })
      await expect.element(page.getByRole('group', { name: 'Options' })).toBeInTheDocument()
      await expect.element(box('Ex')).toHaveAttribute('aria-checked', 'true')
      await expect.element(box('Why')).toHaveAttribute('aria-disabled', 'true')
      await userEvent.click(page.getByText('Ex'))
      await expect.element(box('Ex')).toHaveAttribute('aria-checked', 'false')
      await expect.element(box('Ex')).toHaveAttribute('data-dirty', '')
      await expect.element(page.getByTestId('group')).toHaveAttribute('data-dirty', '')
    })

    it('validates with Field validate and focuses the first checkbox', async () => {
      const validate = (value: unknown) => ((value as string[]).length === 0 ? 'Pick one' : null)
      await render({
        components,
        setup: () => ({ validate }),
        template: `
          <Form>
            <FieldRoot name="fruits" :validate="validate">
              <CheckboxGroup>${fruits}</CheckboxGroup>
              <FieldError />
            </FieldRoot>
            <button type="submit">Submit</button>
          </Form>`,
      })
      await userEvent.click(page.getByRole('button', { name: 'Submit' }))
      await expect.element(page.getByText('Pick one')).toBeInTheDocument()
      await expect.poll(() => document.activeElement).toBe(box('Fuji').element())
      await expect.element(box('Fuji')).toHaveAttribute('data-invalid', '')
      await userEvent.click(box('Gala'))
      await expect.element(page.getByText('Pick one')).not.toBeInTheDocument()
    })

    it('is disabled by Field.Root', async () => {
      await render({
        components,
        template: `<FieldRoot disabled><CheckboxGroup>${fruits}</CheckboxGroup></FieldRoot>`,
      })
      await expect.element(page.getByRole('group')).toHaveAttribute('data-disabled', '')
      await expect.element(box('Gala')).toHaveAttribute('aria-disabled', 'true')
    })
  })
})

describe('CheckboxGroup (Base UI parity)', () => {
  it('identifies a checkbox by name when value is omitted', async () => {
    const value = ref<string[]>(['gala'])
    await render({
      components,
      setup: () => ({ value }),
      template: `
        <CheckboxGroup v-model="value">
          <label><CheckboxRoot name="fuji" />Fuji</label>
          <label><CheckboxRoot name="gala" />Gala</label>
        </CheckboxGroup>`,
    })
    expect(checkedState('Gala')).toBe('true')
    await userEvent.click(box('Fuji'))
    expect(value.value).toEqual(['gala', 'fuji'])
  })

  it('shares change details between the checkbox and the group', async () => {
    const onCheckedChange = vi.fn()
    const value = ref<string[]>([])
    await render({
      components,
      setup: () => ({
        value,
        onCheckedChange,
        cancel: (_v: string[], details: { cancel: () => void }) => details.cancel(),
      }),
      template: `
        <CheckboxGroup v-model="value" @value-change="cancel">
          <label><CheckboxRoot value="fuji" @checked-change="onCheckedChange" />Fuji</label>
        </CheckboxGroup>`,
    })
    await userEvent.click(box('Fuji'))
    expect(value.value).toEqual([])
    expect(checkedState('Fuji')).toBe('false')
    expect(onCheckedChange.mock.calls[0][1].isCanceled).toBe(true)
  })

  it('marks the parent checkbox with data-parent and exposes field state to the slot', async () => {
    await render({
      components,
      template: `
        <FieldRoot>
          <CheckboxGroup :all-values="['fuji', 'gala']" v-slot="{ dirty, filled }">
            <span data-testid="state">{{ dirty }}-{{ filled }}</span>
            <label><CheckboxRoot parent data-testid="parent" />All</label>
            <label><CheckboxRoot value="fuji" />Fuji</label>
            <label><CheckboxRoot value="gala" />Gala</label>
          </CheckboxGroup>
        </FieldRoot>`,
    })
    await expect.element(page.getByTestId('parent')).toHaveAttribute('data-parent', '')
    await expect.element(page.getByTestId('state')).toHaveTextContent('false-false')
    await userEvent.click(box('Fuji'))
    await expect.element(page.getByTestId('state')).toHaveTextContent('true-true')
  })

  it('a grouped checkbox renders no unchecked-value input', async () => {
    await render({
      components,
      template: `<CheckboxGroup><CheckboxRoot value="a" name="a" unchecked-value="off" aria-label="a" /></CheckboxGroup>`,
    })
    expect(document.querySelector('input[type="hidden"]')).toBeNull()
  })
})
