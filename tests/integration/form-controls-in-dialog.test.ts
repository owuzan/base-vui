import { describe, expect, it, vi } from 'vitest'
import { page, userEvent } from 'vitest/browser'
import { ref } from 'vue'
import { byTestId, renderScenario, useScenarioStyles } from './setup'

useScenarioStyles()

const size = 'style="display: inline-block; width: 16px; height: 16px"'

describe('form controls inside a modal Dialog', () => {
  it('toggle without dismissing the dialog; Enter on a checkbox submits the dialog form', async () => {
    const dialogOpen = ref(true)
    const onFormSubmit = vi.fn()
    const onPopupClick = vi.fn()
    await renderScenario(
      `
      <DialogRoot v-model:open="dialogOpen">
        <DialogPortal>
          <DialogBackdrop class="backdrop" />
          <DialogPopup class="dialog" data-testid="dialog" @click="onPopupClick">
            <DialogTitle>Settings</DialogTitle>
            <Form @form-submit="onFormSubmit">
              <FieldRoot name="terms"><CheckboxRoot ${size} /><FieldLabel>Terms</FieldLabel></FieldRoot>
              <FieldRoot name="wifi"><SwitchRoot ${size} /><FieldLabel>Wifi</FieldLabel></FieldRoot>
              <FieldRoot name="size">
                <RadioGroup>
                  <label><RadioRoot value="s" ${size} />Small</label>
                  <label><RadioRoot value="l" ${size} />Large</label>
                </RadioGroup>
              </FieldRoot>
              <button type="submit">Save</button>
            </Form>
          </DialogPopup>
        </DialogPortal>
      </DialogRoot>`,
      () => ({ dialogOpen, onFormSubmit, onPopupClick }),
    )
    await expect.element(byTestId('dialog')).toBeVisible()

    await userEvent.click(page.getByRole('checkbox', { name: 'Terms' }))
    await userEvent.click(page.getByRole('switch', { name: 'Wifi' }))
    await userEvent.click(page.getByRole('radio', { name: 'Large' }))
    expect(dialogOpen.value).toBe(true)
    expect(onPopupClick).toHaveBeenCalledTimes(3)

    ;(page.getByRole('checkbox', { name: 'Terms' }).element() as HTMLElement).focus()
    await userEvent.keyboard('{Enter}')
    await expect.poll(() => onFormSubmit.mock.calls.length).toBe(1)
    expect(onFormSubmit).toHaveBeenCalledWith(
      { terms: true, wifi: true, size: 'l' },
      expect.anything(),
    )
    expect(dialogOpen.value).toBe(true)

    await userEvent.keyboard('{Escape}')
    await expect.element(byTestId('dialog')).not.toBeInTheDocument()
  })
})
