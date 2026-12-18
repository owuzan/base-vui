import { describe, expect, it } from 'vitest'
import { page, userEvent } from 'vitest/browser'
import { render } from 'vitest-browser-vue'
import { ref } from 'vue'
import * as Field from '../field'
import * as Fieldset from '.'

const components = {
  FieldsetRoot: Fieldset.Root,
  FieldsetLegend: Fieldset.Legend,
  FieldRoot: Field.Root,
  FieldLabel: Field.Label,
  FieldControl: Field.Control,
}

describe('Fieldset', () => {
  it('renders a fieldset labelled by its legend', async () => {
    await render({
      components,
      template: `<FieldsetRoot><FieldsetLegend>Billing</FieldsetLegend></FieldsetRoot>`,
    })
    const group = page.getByRole('group', { name: 'Billing' })
    expect(group.element().tagName).toBe('FIELDSET')
    expect(page.getByText('Billing').element().tagName).toBe('DIV')
    await expect
      .element(group)
      .toHaveAttribute('aria-labelledby', page.getByText('Billing').element().id)
  })

  it('disables nested fields and sets data-disabled', async () => {
    const disabled = ref(true)
    await render({
      components,
      setup: () => ({ disabled }),
      template: `
        <FieldsetRoot :disabled="disabled" data-testid="fs">
          <FieldsetLegend>Legend</FieldsetLegend>
          <FieldRoot data-testid="field"><FieldLabel>Street</FieldLabel><FieldControl /></FieldRoot>
        </FieldsetRoot>`,
    })
    await expect.element(page.getByTestId('fs')).toHaveAttribute('data-disabled', '')
    await expect.element(page.getByText('Legend')).toHaveAttribute('data-disabled', '')
    await expect.element(page.getByTestId('field')).toHaveAttribute('data-disabled', '')
    await expect.element(page.getByLabelText('Street')).toBeDisabled()
    disabled.value = false
    await expect.element(page.getByLabelText('Street')).toBeEnabled()
    await expect.element(page.getByTestId('fs')).not.toHaveAttribute('data-disabled')
    await userEvent.type(page.getByLabelText('Street'), 'Main')
    await expect.element(page.getByLabelText('Street')).toHaveValue('Main')
  })

  it('nested fieldsets inherit disabled', async () => {
    await render({
      components,
      template: `
        <FieldsetRoot disabled>
          <FieldsetRoot data-testid="inner"><FieldsetLegend>Inner</FieldsetLegend></FieldsetRoot>
        </FieldsetRoot>`,
    })
    await expect.element(page.getByTestId('inner')).toHaveAttribute('data-disabled', '')
    await expect.element(page.getByText('Inner')).toHaveAttribute('data-disabled', '')
  })

  it('supports as / asChild and exposes state to slots', async () => {
    await render({
      components,
      template: `
        <FieldsetRoot as="div" role="group" disabled v-slot="{ disabled }">
          <FieldsetLegend as-child><h3>Title {{ disabled ? 'off' : 'on' }}</h3></FieldsetLegend>
        </FieldsetRoot>`,
    })
    const group = page.getByRole('group', { name: 'Title off' })
    expect(group.element().tagName).toBe('DIV')
    expect(page.getByRole('heading').element().tagName).toBe('H3')
  })

  it('throws when Legend is used outside Root', async () => {
    await expect(render(Fieldset.Legend)).rejects.toThrow(/Fieldset.Root/)
  })
})

describe('Fieldset (Base UI parity)', () => {
  it('a nested fieldset reflects the inherited disabled state on its element', async () => {
    await render({
      components,
      template: `
        <FieldsetRoot disabled>
          <FieldsetRoot data-testid="inner"><FieldsetLegend data-testid="legend">Inner</FieldsetLegend></FieldsetRoot>
        </FieldsetRoot>`,
    })
    await expect.element(page.getByTestId('inner')).toHaveAttribute('disabled')
    await expect.element(page.getByTestId('inner')).toHaveAttribute('data-disabled', '')
    await expect.element(page.getByTestId('legend')).toHaveAttribute('data-disabled', '')
    expect(Fieldset.FieldsetLegendDataAttributes.disabled).toBe('data-disabled')
  })
})
