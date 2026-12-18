import { describe, expect, it, vi } from 'vitest'
import { page, userEvent } from 'vitest/browser'
import { button, byTestId, renderScenario, useScenarioStyles } from './setup'

useScenarioStyles()

const template = `
  <Form @form-submit="onSubmit">
    <FieldRoot name="name">
      <FieldLabel>Name</FieldLabel>
      <Input required />
      <FieldError data-testid="name-error" />
    </FieldRoot>

    <FieldRoot name="fruit">
      <FieldLabel :native-label="false" as="div">Fruit</FieldLabel>
      <SelectRoot required>
        <SelectTrigger><SelectValue placeholder="Pick a fruit" /></SelectTrigger>
        <SelectPortal><SelectPositioner>
          <SelectPopup class="popup" data-testid="select-popup"><SelectList>
            <SelectItem class="item" value="apple"><SelectItemText>Apple</SelectItemText></SelectItem>
            <SelectItem class="item" value="pear"><SelectItemText>Pear</SelectItemText></SelectItem>
          </SelectList></SelectPopup>
        </SelectPositioner></SelectPortal>
      </SelectRoot>
      <FieldError data-testid="fruit-error" />
    </FieldRoot>

    <FieldRoot name="terms">
      <CheckboxRoot required style="display: inline-block; width: 16px; height: 16px" />
      <FieldLabel>Accept terms</FieldLabel>
      <FieldError data-testid="terms-error" />
    </FieldRoot>

    <FieldRoot name="size">
      <FieldsetRoot>
        <FieldsetLegend>Size</FieldsetLegend>
        <RadioGroup required>
          <label><RadioRoot value="s" style="display: inline-block; width: 16px; height: 16px" />Small</label>
          <label><RadioRoot value="l" style="display: inline-block; width: 16px; height: 16px" />Large</label>
        </RadioGroup>
      </FieldsetRoot>
      <FieldError data-testid="size-error" />
    </FieldRoot>

    <FieldRoot name="notify">
      <FieldLabel>Notifications</FieldLabel>
      <SwitchRoot style="display: inline-block; width: 32px; height: 16px"><SwitchThumb /></SwitchRoot>
    </FieldRoot>

    <FieldRoot name="qty">
      <FieldLabel>Quantity</FieldLabel>
      <NumberFieldRoot required :min="1">
        <NumberFieldGroup><NumberFieldInput /></NumberFieldGroup>
      </NumberFieldRoot>
      <FieldError data-testid="qty-error" />
    </FieldRoot>

    <FieldRoot name="volume" :validate="validateVolume">
      <FieldLabel>Volume</FieldLabel>
      <SliderRoot :default-value="0">
        <SliderControl style="width: 200px; height: 16px">
          <SliderTrack style="height: 4px"><SliderThumb style="width: 12px; height: 12px" /></SliderTrack>
        </SliderControl>
      </SliderRoot>
      <FieldError data-testid="volume-error" />
    </FieldRoot>

    <FieldRoot name="city">
      <FieldLabel>City</FieldLabel>
      <ComboboxRoot :items="cities" required>
        <ComboboxInput />
        <ComboboxPortal><ComboboxPositioner>
          <ComboboxPopup class="popup" data-testid="combobox-popup">
            <ComboboxList v-slot="{ item }">
              <ComboboxItem class="item" :value="item">{{ item }}</ComboboxItem>
            </ComboboxList>
          </ComboboxPopup>
        </ComboboxPositioner></ComboboxPortal>
      </ComboboxRoot>
      <FieldError data-testid="city-error" />
    </FieldRoot>

    <button type="submit">Submit</button>
  </Form>`

const errors = ['name', 'fruit', 'terms', 'size', 'qty', 'volume', 'city']

describe('Form with every field control', () => {
  it('blocks submit with errors, then submits all values once valid', async () => {
    const onSubmit = vi.fn()
    await renderScenario(template, () => ({
      onSubmit,
      cities: ['Ankara', 'Berlin', 'Paris'],
      validateVolume: (value: unknown) => ((value as number) < 10 ? 'Too low' : null),
    }))

    await userEvent.click(button('Submit'))
    expect(onSubmit).not.toHaveBeenCalled()
    for (const name of errors) {
      await expect.element(byTestId(`${name}-error`)).toBeInTheDocument()
    }
    await expect.element(byTestId('volume-error')).toHaveTextContent('Too low')
    const nameInput = page.getByRole('textbox', { name: 'Name' })
    await expect.element(nameInput).toHaveFocus()
    await expect.element(nameInput).toHaveAttribute('aria-invalid', 'true')

    await userEvent.type(nameInput, 'Ada')
    await expect.element(byTestId('name-error')).not.toBeInTheDocument()

    await userEvent.click(page.getByRole('combobox', { name: 'Fruit' }))
    await userEvent.click(page.getByRole('option', { name: 'Pear' }))
    await expect.element(byTestId('fruit-error')).not.toBeInTheDocument()

    await userEvent.click(page.getByRole('checkbox', { name: 'Accept terms' }))
    await expect.element(byTestId('terms-error')).not.toBeInTheDocument()

    await userEvent.click(page.getByRole('radio', { name: 'Large' }))
    await expect.element(byTestId('size-error')).not.toBeInTheDocument()

    await userEvent.click(page.getByRole('switch', { name: 'Notifications' }))

    await userEvent.type(page.getByRole('textbox', { name: 'Quantity' }), '3')
    await expect.element(byTestId('qty-error')).not.toBeInTheDocument()

    ;(page.getByRole('slider', { name: 'Volume' }).element() as HTMLElement).focus()
    await userEvent.keyboard('{PageUp}{PageUp}')
    await expect.element(byTestId('volume-error')).not.toBeInTheDocument()

    const city = page.getByRole('combobox', { name: 'City' })
    await userEvent.type(city, 'Ber')
    await userEvent.click(page.getByRole('option', { name: 'Berlin' }))
    await expect.element(city).toHaveValue('Berlin')
    await expect.element(byTestId('city-error')).not.toBeInTheDocument()

    await userEvent.click(button('Submit'))
    expect(onSubmit).toHaveBeenCalledTimes(1)
    expect(onSubmit).toHaveBeenCalledWith(
      {
        name: 'Ada',
        fruit: 'pear',
        terms: true,
        size: 'l',
        notify: true,
        qty: 3,
        volume: 20,
        city: 'Berlin',
      },
      expect.anything(),
    )
  })
})
