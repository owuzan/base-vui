import { describe, expect, it, vi } from 'vitest'
import { page, userEvent } from 'vitest/browser'
import { ref } from 'vue'
import { button, byTestId, renderScenario, useScenarioStyles } from './setup'

useScenarioStyles()

const inDialog = (content: string) => `
  <button data-testid="outside">outside</button>
  <DialogRoot v-model:open="dialogOpen">
    <DialogTrigger>Open dialog</DialogTrigger>
    <DialogPortal>
      <DialogBackdrop class="backdrop" />
      <DialogPopup class="dialog" data-testid="dialog">
        <DialogTitle>Dialog</DialogTitle>
        ${content}
      </DialogPopup>
    </DialogPortal>
  </DialogRoot>`

async function renderInDialog(content: string, setup: () => Record<string, unknown> = () => ({})) {
  const dialogOpen = ref(true)
  await renderScenario(inDialog(content), () => ({ dialogOpen, ...setup() }))
  await expect.element(byTestId('dialog')).toBeVisible()
  return dialogOpen
}

const menuitem = (name: string) => page.getByRole('menuitem', { name, exact: true })
const option = (name: string) => page.getByRole('option', { name, exact: true })

describe('layers inside a modal Dialog', () => {
  it('Menu: item press closes only the menu; Escape closes menu then dialog', async () => {
    const onPick = vi.fn()
    const dialogOpen = await renderInDialog(
      `
      <MenuRoot>
        <MenuTrigger>Actions</MenuTrigger>
        <MenuPortal><MenuPositioner>
          <MenuPopup class="popup" data-testid="menu">
            <MenuItem @click="onPick('copy')">Copy</MenuItem>
            <MenuItem>Paste</MenuItem>
          </MenuPopup>
        </MenuPositioner></MenuPortal>
      </MenuRoot>`,
      () => ({ onPick }),
    )
    await userEvent.click(button('Actions'))
    await expect.element(byTestId('menu')).toBeVisible()
    await userEvent.click(menuitem('Copy'))
    await expect.element(byTestId('menu')).not.toBeInTheDocument()
    expect(onPick).toHaveBeenCalledWith('copy')
    expect(dialogOpen.value).toBe(true)

    await userEvent.click(button('Actions'))
    await expect.element(byTestId('menu')).toBeVisible()
    await userEvent.keyboard('{ArrowDown}')
    await userEvent.keyboard('{Escape}')
    await expect.element(byTestId('menu')).not.toBeInTheDocument()
    expect(dialogOpen.value).toBe(true)
    await expect.element(button('Actions')).toHaveFocus()
    await userEvent.keyboard('{Escape}')
    expect(dialogOpen.value).toBe(false)
  })

  it('Popover: presses inside keep both open; a press on the dialog closes only the popover', async () => {
    const dialogOpen = await renderInDialog(`
      <PopoverRoot>
        <PopoverTrigger>Info</PopoverTrigger>
        <PopoverPortal><PopoverPositioner>
          <PopoverPopup class="popup" data-testid="popover">
            <PopoverTitle>Details</PopoverTitle>
            <input aria-label="note" />
          </PopoverPopup>
        </PopoverPositioner></PopoverPortal>
      </PopoverRoot>`)
    await userEvent.click(button('Info'))
    await expect.element(byTestId('popover')).toBeVisible()
    await userEvent.click(page.getByRole('textbox', { name: 'note' }))
    await userEvent.keyboard('hello')
    await expect.element(byTestId('popover')).toBeVisible()
    await userEvent.click(page.getByText('Dialog', { exact: true }))
    await expect.element(byTestId('popover')).not.toBeInTheDocument()
    expect(dialogOpen.value).toBe(true)

    await userEvent.click(button('Info'))
    await userEvent.keyboard('{Escape}')
    await expect.element(byTestId('popover')).not.toBeInTheDocument()
    expect(dialogOpen.value).toBe(true)
    await userEvent.keyboard('{Escape}')
    expect(dialogOpen.value).toBe(false)
  })

  it('Combobox: filters, selects with pointer and keyboard; Escape closes combobox, clears it, then closes dialog', async () => {
    const dialogOpen = await renderInDialog(
      `
      <ComboboxRoot :items="fruits">
        <ComboboxInput aria-label="Fruit" />
        <ComboboxPortal><ComboboxPositioner>
          <ComboboxPopup class="popup" data-testid="combobox-popup">
            <ComboboxList v-slot="{ item }">
              <ComboboxItem class="item" :value="item">{{ item }}</ComboboxItem>
            </ComboboxList>
          </ComboboxPopup>
        </ComboboxPositioner></ComboboxPortal>
      </ComboboxRoot>`,
      () => ({ fruits: ['Apple', 'Banana', 'Cherry'] }),
    )
    const input = page.getByRole('combobox', { name: 'Fruit' })
    await userEvent.click(input)
    await expect.element(byTestId('combobox-popup')).toBeVisible()
    await userEvent.click(option('Banana'))
    await expect.element(input).toHaveValue('Banana')
    await expect.element(byTestId('combobox-popup')).not.toBeInTheDocument()
    expect(dialogOpen.value).toBe(true)

    await userEvent.clear(input)
    await userEvent.type(input, 'ch')
    await expect.element(option('Cherry')).toBeVisible()
    expect(page.getByRole('option').elements()).toHaveLength(1)
    await userEvent.keyboard('{ArrowDown}{Enter}')
    await expect.element(input).toHaveValue('Cherry')
    expect(dialogOpen.value).toBe(true)

    await userEvent.keyboard('{ArrowDown}')
    await expect.element(byTestId('combobox-popup')).toBeVisible()
    await userEvent.keyboard('{Escape}')
    await expect.element(byTestId('combobox-popup')).not.toBeInTheDocument()
    expect(dialogOpen.value).toBe(true)
    await userEvent.keyboard('{Escape}')
    await expect.element(input).toHaveValue('')
    expect(dialogOpen.value).toBe(true)
    await userEvent.keyboard('{Escape}')
    expect(dialogOpen.value).toBe(false)
  })

  it('Autocomplete: suggestions fill the input; Escape closes the list then the dialog', async () => {
    const dialogOpen = await renderInDialog(
      `
      <AutocompleteRoot :items="tags">
        <AutocompleteInput aria-label="Tag" />
        <AutocompletePortal><AutocompletePositioner>
          <AutocompletePopup class="popup" data-testid="autocomplete-popup">
            <AutocompleteList v-slot="{ item }">
              <AutocompleteItem class="item" :value="item">{{ item }}</AutocompleteItem>
            </AutocompleteList>
          </AutocompletePopup>
        </AutocompletePositioner></AutocompletePortal>
      </AutocompleteRoot>`,
      () => ({ tags: ['feature', 'fix', 'docs'] }),
    )
    const input = page.getByRole('combobox', { name: 'Tag' })
    await userEvent.type(input, 'f')
    await expect.element(byTestId('autocomplete-popup')).toBeVisible()
    await userEvent.click(option('fix'))
    await expect.element(input).toHaveValue('fix')
    expect(dialogOpen.value).toBe(true)

    await userEvent.clear(input)
    await userEvent.type(input, 'd')
    await expect.element(option('docs')).toBeVisible()
    await userEvent.keyboard('{Escape}')
    await expect.element(byTestId('autocomplete-popup')).not.toBeInTheDocument()
    expect(dialogOpen.value).toBe(true)
    await userEvent.keyboard('{Escape}')
    expect(dialogOpen.value).toBe(false)
  })

  it('Tooltip: opens on hover and focus; Escape closes the tooltip before the dialog', async () => {
    const dialogOpen = await renderInDialog(`
      <TooltipRoot>
        <TooltipTrigger :delay="0">Hint</TooltipTrigger>
        <TooltipPortal><TooltipPositioner>
          <TooltipPopup data-testid="tooltip">Helpful hint</TooltipPopup>
        </TooltipPositioner></TooltipPortal>
      </TooltipRoot>
      <button>other</button>`)
    await userEvent.hover(button('Hint'))
    await expect.element(page.getByRole('tooltip')).toHaveTextContent('Helpful hint')
    await userEvent.keyboard('{Escape}')
    await expect.element(byTestId('tooltip')).not.toBeInTheDocument()
    expect(dialogOpen.value).toBe(true)
    await userEvent.keyboard('{Escape}')
    expect(dialogOpen.value).toBe(false)
  })

  it('NumberField: steps with buttons and keys; Escape closes the dialog', async () => {
    const value = ref<number | null>(1)
    const dialogOpen = await renderInDialog(
      `
      <NumberFieldRoot v-model="value" :min="0" :max="3">
        <NumberFieldGroup>
          <NumberFieldDecrement>-</NumberFieldDecrement>
          <NumberFieldInput aria-label="Amount" />
          <NumberFieldIncrement>+</NumberFieldIncrement>
        </NumberFieldGroup>
      </NumberFieldRoot>`,
      () => ({ value }),
    )
    const input = page.getByRole('textbox', { name: 'Amount' })
    await userEvent.click(button('Increase'))
    await expect.element(input).toHaveValue('2')
    await userEvent.click(input)
    await userEvent.keyboard('{ArrowUp}{ArrowUp}')
    await expect.element(input).toHaveValue('3')
    expect(value.value).toBe(3)
    await userEvent.click(button('Decrease'))
    expect(value.value).toBe(2)
    expect(dialogOpen.value).toBe(true)
    await userEvent.click(input)
    await userEvent.keyboard('{Escape}')
    expect(dialogOpen.value).toBe(false)
  })

  it('Checkbox: toggles with pointer and Space inside the dialog', async () => {
    const checked = ref(false)
    const dialogOpen = await renderInDialog(
      `
      <label>
        <CheckboxRoot v-model:checked="checked" style="display: inline-block; width: 16px; height: 16px"><CheckboxIndicator>✓</CheckboxIndicator></CheckboxRoot>
        Accept
      </label>`,
      () => ({ checked }),
    )
    const checkbox = page.getByRole('checkbox')
    await expect.element(checkbox).toHaveAccessibleName('Accept')
    await userEvent.click(checkbox)
    await expect.element(checkbox).toHaveAttribute('aria-checked', 'true')
    expect(checked.value).toBe(true)
    await userEvent.keyboard(' ')
    await expect.element(checkbox).toHaveAttribute('aria-checked', 'false')
    expect(dialogOpen.value).toBe(true)
  })
})

describe('Submenu inside Menu inside Popover inside Dialog', () => {
  it('Escape closes one level at a time', async () => {
    const dialogOpen = await renderInDialog(`
      <PopoverRoot>
        <PopoverTrigger>Tools</PopoverTrigger>
        <PopoverPortal><PopoverPositioner>
          <PopoverPopup class="popup" data-testid="popover">
            <MenuRoot>
              <MenuTrigger>More</MenuTrigger>
              <MenuPortal><MenuPositioner>
                <MenuPopup class="popup" data-testid="menu">
                  <MenuItem>Cut</MenuItem>
                  <MenuSubmenuRoot>
                    <MenuSubmenuTrigger>Share</MenuSubmenuTrigger>
                    <MenuPortal><MenuPositioner>
                      <MenuPopup class="popup" data-testid="submenu">
                        <MenuItem>Email</MenuItem>
                        <MenuItem>Link</MenuItem>
                      </MenuPopup>
                    </MenuPositioner></MenuPortal>
                  </MenuSubmenuRoot>
                </MenuPopup>
              </MenuPositioner></MenuPortal>
            </MenuRoot>
          </PopoverPopup>
        </PopoverPositioner></PopoverPortal>
      </PopoverRoot>`)
    await userEvent.click(button('Tools'))
    await expect.element(byTestId('popover')).toBeVisible()
    await userEvent.click(button('More'))
    await expect.element(byTestId('menu')).toBeVisible()
    await userEvent.keyboard('{ArrowDown}{ArrowDown}')
    await expect.element(menuitem('Share')).toHaveFocus()
    await userEvent.keyboard('{ArrowRight}')
    await expect.element(byTestId('submenu')).toBeVisible()
    await expect.element(menuitem('Email')).toHaveFocus()

    await userEvent.keyboard('{Escape}')
    await expect.element(byTestId('submenu')).not.toBeInTheDocument()
    await expect.element(byTestId('menu')).toBeVisible()
    await expect.element(menuitem('Share')).toHaveFocus()

    await userEvent.keyboard('{Escape}')
    await expect.element(byTestId('menu')).not.toBeInTheDocument()
    await expect.element(byTestId('popover')).toBeVisible()
    await expect.element(button('More')).toHaveFocus()

    await userEvent.keyboard('{Escape}')
    await expect.element(byTestId('popover')).not.toBeInTheDocument()
    expect(dialogOpen.value).toBe(true)
    await expect.element(button('Tools')).toHaveFocus()

    await userEvent.keyboard('{Escape}')
    await expect.element(byTestId('dialog')).not.toBeInTheDocument()
    expect(dialogOpen.value).toBe(false)
  })

  it('a submenu item press closes the menu tree but keeps the popover and dialog open', async () => {
    const dialogOpen = await renderInDialog(`
      <PopoverRoot default-open>
        <PopoverTrigger>Tools</PopoverTrigger>
        <PopoverPortal><PopoverPositioner>
          <PopoverPopup class="popup" data-testid="popover">
            <MenuRoot>
              <MenuTrigger>More</MenuTrigger>
              <MenuPortal><MenuPositioner>
                <MenuPopup class="popup" data-testid="menu">
                  <MenuSubmenuRoot>
                    <MenuSubmenuTrigger>Share</MenuSubmenuTrigger>
                    <MenuPortal><MenuPositioner>
                      <MenuPopup class="popup" data-testid="submenu"><MenuItem>Email</MenuItem></MenuPopup>
                    </MenuPositioner></MenuPortal>
                  </MenuSubmenuRoot>
                </MenuPopup>
              </MenuPositioner></MenuPortal>
            </MenuRoot>
          </PopoverPopup>
        </PopoverPositioner></PopoverPortal>
      </PopoverRoot>`)
    await userEvent.click(button('More'))
    await userEvent.click(menuitem('Share'))
    await expect.element(byTestId('submenu')).toBeVisible()
    await userEvent.click(menuitem('Email'))
    await expect.element(byTestId('menu')).not.toBeInTheDocument()
    await expect.element(byTestId('submenu')).not.toBeInTheDocument()
    await expect.element(byTestId('popover')).toBeVisible()
    expect(dialogOpen.value).toBe(true)
  })
})
