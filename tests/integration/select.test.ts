import { describe, expect, it, vi } from 'vitest'
import { page, userEvent } from 'vitest/browser'
import { ref } from 'vue'
import { button, byTestId, clickCorner, renderScenario, useScenarioStyles } from './setup'

useScenarioStyles()

const fruits = ['Apple', 'Banana', 'Cherry']

const select = (rootAttrs = '') => `
  <SelectRoot ${rootAttrs}>
    <SelectTrigger data-testid="trigger" aria-label="Fruit">
      <SelectValue data-testid="value" placeholder="Pick" />
    </SelectTrigger>
    <SelectPortal>
      <SelectPositioner>
        <SelectPopup class="popup" data-testid="select-popup">
          <SelectList>
            ${fruits
              .map(
                (f) =>
                  `<SelectItem class="item" value="${f.toLowerCase()}"><SelectItemText>${f}</SelectItemText></SelectItem>`,
              )
              .join('')}
          </SelectList>
        </SelectPopup>
      </SelectPositioner>
    </SelectPortal>
  </SelectRoot>`

const option = (name: string) => page.getByRole('option', { name, exact: true })

describe('Select (public entry)', () => {
  it('opens on click and selects with the pointer', async () => {
    const onValueChange = vi.fn()
    await renderScenario(select('@value-change="onValueChange"'), () => ({
      onValueChange,
    }))
    await userEvent.click(byTestId('trigger'))
    await expect.element(page.getByRole('listbox')).toBeVisible()
    await expect.element(byTestId('trigger')).toHaveAttribute('aria-expanded', 'true')
    await userEvent.click(option('Banana'))
    await expect.element(byTestId('select-popup')).not.toBeInTheDocument()
    await expect.element(byTestId('value')).toHaveTextContent('Banana')
    expect(onValueChange).toHaveBeenCalledWith(
      'banana',
      expect.objectContaining({ reason: 'item-press' }),
    )
    await expect.element(byTestId('trigger')).toHaveFocus()
  })

  it('opens and selects with the keyboard', async () => {
    await renderScenario(
      `${select()}<div data-testid="away" style="position: fixed; right: 0; bottom: 0; width: 4px; height: 4px" />`,
    )
    // Keep the real pointer off the popup so hover highlighting cannot interfere.
    await userEvent.hover(byTestId('away'))
    ;(byTestId('trigger').element() as HTMLElement).focus()
    await userEvent.keyboard('{ArrowDown}')
    await expect.element(option('Apple')).toHaveFocus()
    await userEvent.keyboard('{ArrowDown}{ArrowDown}')
    await expect.element(option('Cherry')).toHaveFocus()
    await userEvent.keyboard('{Enter}')
    await expect.element(byTestId('select-popup')).not.toBeInTheDocument()
    await expect.element(byTestId('value')).toHaveTextContent('Cherry')
    await userEvent.keyboard('{Enter}')
    await expect.element(option('Cherry')).toHaveFocus()
    await userEvent.keyboard('{ArrowUp}')
    await expect.element(option('Banana')).toHaveFocus()
    await userEvent.keyboard(' ')
    await expect.element(byTestId('value')).toHaveTextContent('Banana')
  })
})

describe('Select inside Dialog', () => {
  const template = `
    <button data-testid="outside">outside</button>
    <DialogRoot v-model:open="dialogOpen">
      <DialogTrigger>Open dialog</DialogTrigger>
      <DialogPortal>
        <DialogBackdrop class="backdrop" data-testid="backdrop" />
        <DialogPopup class="dialog" data-testid="dialog">
          <DialogTitle>Settings</DialogTitle>
          ${select()}
        </DialogPopup>
      </DialogPortal>
    </DialogRoot>`

  async function open() {
    const dialogOpen = ref(false)
    await renderScenario(template, () => ({ dialogOpen }))
    await userEvent.click(button('Open dialog'))
    await expect.element(byTestId('dialog')).toBeVisible()
    return dialogOpen
  }

  it('item click selects and does not close the dialog', async () => {
    const dialogOpen = await open()
    await userEvent.click(byTestId('trigger'))
    await expect.element(page.getByRole('listbox')).toBeVisible()
    await userEvent.click(option('Banana'))
    await expect.element(byTestId('select-popup')).not.toBeInTheDocument()
    await expect.element(byTestId('value')).toHaveTextContent('Banana')
    await expect.element(byTestId('dialog')).toBeVisible()
    expect(dialogOpen.value).toBe(true)
    await expect.element(byTestId('trigger')).toHaveFocus()
  })

  it('keyboard selection inside the dialog keeps the dialog open', async () => {
    const dialogOpen = await open()
    ;(byTestId('trigger').element() as HTMLElement).focus()
    await userEvent.keyboard('{ArrowDown}{ArrowDown}{Enter}')
    await expect.element(byTestId('value')).toHaveTextContent('Banana')
    expect(dialogOpen.value).toBe(true)
  })

  it('Escape closes only the select, then the dialog', async () => {
    const dialogOpen = await open()
    await userEvent.click(byTestId('trigger'))
    await expect.element(page.getByRole('listbox')).toBeVisible()
    await userEvent.keyboard('{Escape}')
    await expect.element(byTestId('select-popup')).not.toBeInTheDocument()
    await expect.element(byTestId('dialog')).toBeVisible()
    expect(dialogOpen.value).toBe(true)
    await expect.element(byTestId('trigger')).toHaveFocus()
    await userEvent.keyboard('{Escape}')
    await expect.element(byTestId('dialog')).not.toBeInTheDocument()
    expect(dialogOpen.value).toBe(false)
    await expect.element(button('Open dialog')).toHaveFocus()
  })

  it('an outside click on the dialog content closes only the select', async () => {
    const dialogOpen = await open()
    await userEvent.click(byTestId('trigger'))
    await expect.element(page.getByRole('listbox')).toBeVisible()
    // The modal select covers the page with its internal backdrop, so the press lands there.
    await userEvent.click(page.getByText('Settings'), { force: true })
    await expect.element(byTestId('select-popup')).not.toBeInTheDocument()
    await expect.element(byTestId('dialog')).toBeVisible()
    expect(dialogOpen.value).toBe(true)
  })

  it('non-modal select: a click on the dialog content closes only the select', async () => {
    const dialogOpen = ref(true)
    await renderScenario(template.replace('<SelectRoot ', '<SelectRoot :modal="false" '), () => ({
      dialogOpen,
    }))
    await userEvent.click(byTestId('trigger'))
    await expect.element(page.getByRole('listbox')).toBeVisible()
    await userEvent.click(page.getByText('Settings'))
    await expect.element(byTestId('select-popup')).not.toBeInTheDocument()
    await expect.element(byTestId('dialog')).toBeVisible()
    expect(dialogOpen.value).toBe(true)
  })

  it('an outside click on the backdrop closes the select first, then the dialog', async () => {
    const dialogOpen = await open()
    await userEvent.click(byTestId('trigger'))
    await expect.element(page.getByRole('listbox')).toBeVisible()
    await userEvent.click(byTestId('backdrop'), { position: { x: 4, y: 4 }, force: true })
    await expect.element(byTestId('select-popup')).not.toBeInTheDocument()
    expect(dialogOpen.value).toBe(true)
    await clickCorner(byTestId('backdrop'))
    await expect.element(byTestId('dialog')).not.toBeInTheDocument()
  })
})

describe('Select inside nested Dialogs', () => {
  const template = `
    <DialogRoot v-model:open="outerOpen">
      <DialogTrigger>Open outer</DialogTrigger>
      <DialogPortal>
        <DialogBackdrop class="backdrop" />
        <DialogPopup class="dialog" data-testid="outer">
          <DialogTitle>Outer</DialogTitle>
          <DialogRoot v-model:open="innerOpen">
            <DialogTrigger>Open inner</DialogTrigger>
            <DialogPortal>
              <DialogPopup class="dialog" data-testid="inner">
                <DialogTitle>Inner</DialogTitle>
                ${select()}
                <DialogClose>Close inner</DialogClose>
              </DialogPopup>
            </DialogPortal>
          </DialogRoot>
        </DialogPopup>
      </DialogPortal>
    </DialogRoot>`

  async function openBoth() {
    const outerOpen = ref(false)
    const innerOpen = ref(false)
    await renderScenario(template, () => ({ outerOpen, innerOpen }))
    await userEvent.click(button('Open outer'))
    await expect.element(byTestId('outer')).toBeVisible()
    await userEvent.click(button('Open inner'))
    await expect.element(byTestId('inner')).toBeVisible()
    return { outerOpen, innerOpen }
  }

  it('select works and item click closes only the select', async () => {
    const { outerOpen, innerOpen } = await openBoth()
    await userEvent.click(byTestId('trigger'))
    await expect.element(page.getByRole('listbox')).toBeVisible()
    await userEvent.click(option('Cherry'))
    await expect.element(byTestId('select-popup')).not.toBeInTheDocument()
    await expect.element(byTestId('value')).toHaveTextContent('Cherry')
    await expect.element(byTestId('inner')).toBeVisible()
    await expect.element(byTestId('outer')).toBeVisible()
    expect(innerOpen.value).toBe(true)
    expect(outerOpen.value).toBe(true)
    await expect.element(byTestId('trigger')).toHaveFocus()
  })

  it('Escape closes select, inner, then outer, one at a time', async () => {
    const { outerOpen, innerOpen } = await openBoth()
    await userEvent.click(byTestId('trigger'))
    await expect.element(page.getByRole('listbox')).toBeVisible()
    await userEvent.keyboard('{Escape}')
    await expect.element(byTestId('select-popup')).not.toBeInTheDocument()
    expect(innerOpen.value).toBe(true)
    await userEvent.keyboard('{Escape}')
    await expect.element(byTestId('inner')).not.toBeInTheDocument()
    expect(outerOpen.value).toBe(true)
    await expect.element(button('Open inner')).toHaveFocus()
    await userEvent.keyboard('{Escape}')
    await expect.element(byTestId('outer')).not.toBeInTheDocument()
  })

  it('clicking the inner dialog content closes only the select', async () => {
    const { innerOpen } = await openBoth()
    await userEvent.click(byTestId('trigger'))
    await expect.element(page.getByRole('listbox')).toBeVisible()
    await userEvent.click(page.getByText('Inner', { exact: true }), { force: true })
    await expect.element(byTestId('select-popup')).not.toBeInTheDocument()
    expect(innerOpen.value).toBe(true)
  })
})
