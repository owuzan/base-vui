import { beforeAll, describe, expect, it, vi } from 'vitest'
import { page, userEvent } from 'vitest/browser'
import { ref } from 'vue'
import { Popover } from '../../src'
import { button, byTestId, renderScenario, useScenarioStyles } from './setup'

useScenarioStyles()

beforeAll(() => {
  const style = document.createElement('style')
  style.textContent = `.sheet { position: fixed; left: 0; right: 0; bottom: 0; height: 300px; background: #f5f5f5; }`
  document.head.appendChild(style)
})

const option = (name: string) => page.getByRole('option', { name, exact: true })

const inDrawer = (content: string, root = '') => `
  <button data-testid="outside">outside</button>
  <DrawerRoot v-model:open="drawerOpen" ${root}>
    <DrawerTrigger>Open drawer</DrawerTrigger>
    <DrawerPortal>
      <DrawerBackdrop class="backdrop" />
      <DrawerViewport>
        <DrawerPopup class="sheet" data-testid="drawer">
          <DrawerTitle>Sheet</DrawerTitle>
          ${content}
        </DrawerPopup>
      </DrawerViewport>
    </DrawerPortal>
  </DrawerRoot>`

describe('layers with Drawer', () => {
  it('Select inside a Drawer: picking an option keeps the drawer open; Escape closes in order', async () => {
    const drawerOpen = ref(true)
    const value = ref<string | null>(null)
    await renderScenario(
      inDrawer(`
        <SelectRoot v-model="value">
          <SelectLabel>Fruit</SelectLabel>
          <SelectTrigger><SelectValue placeholder="Pick" /></SelectTrigger>
          <SelectPortal><SelectPositioner><SelectPopup class="popup" data-testid="select">
            <SelectItem class="item" value="apple"><SelectItemText>Apple</SelectItemText></SelectItem>
            <SelectItem class="item" value="pear"><SelectItemText>Pear</SelectItemText></SelectItem>
          </SelectPopup></SelectPositioner></SelectPortal>
        </SelectRoot>`),
      () => ({ drawerOpen, value }),
    )
    await expect.element(byTestId('drawer')).toBeVisible()
    await userEvent.click(page.getByRole('combobox', { name: 'Fruit' }))
    await expect.element(byTestId('select')).toBeVisible()
    await userEvent.click(option('Pear'))
    await expect.poll(() => value.value).toBe('pear')
    await expect.element(byTestId('select')).not.toBeInTheDocument()
    expect(drawerOpen.value).toBe(true)

    await userEvent.click(page.getByRole('combobox', { name: 'Fruit' }))
    await expect.element(byTestId('select')).toBeVisible()
    await userEvent.keyboard('{Escape}')
    await expect.element(byTestId('select')).not.toBeInTheDocument()
    expect(drawerOpen.value).toBe(true)
    await userEvent.keyboard('{Escape}')
    await expect.poll(() => drawerOpen.value).toBe(false)
  })

  it('Drawer inside a Dialog: outside press on the dialog closes only the drawer', async () => {
    const dialogOpen = ref(true)
    const drawerOpen = ref(false)
    await renderScenario(
      `
      <DialogRoot v-model:open="dialogOpen">
        <DialogPortal>
          <DialogPopup class="dialog" data-testid="dialog">
            <DialogTitle>Dialog</DialogTitle>
            ${inDrawer('<button>Inside sheet</button>')}
          </DialogPopup>
        </DialogPortal>
      </DialogRoot>`,
      () => ({ dialogOpen, drawerOpen }),
    )
    await userEvent.click(page.getByText('Open drawer'))
    await expect.element(byTestId('drawer')).toBeVisible()
    await expect.element(byTestId('dialog')).toHaveAttribute('data-nested-dialog-open', '')
    await userEvent.click(page.getByText('Inside sheet'))
    expect(drawerOpen.value).toBe(true)
    await userEvent.click(byTestId('dialog'), { position: { x: 10, y: 10 }, force: true })
    await expect.poll(() => drawerOpen.value).toBe(false)
    expect(dialogOpen.value).toBe(true)
  })

  it('a detached Popover trigger inside a Drawer opens its popover without closing the drawer', async () => {
    const drawerOpen = ref(true)
    const handle = Popover.createHandle<string>()
    await renderScenario(
      inDrawer(`
        <PopoverTrigger :handle="handle" payload="from drawer">Details</PopoverTrigger>`) +
        `
      <PopoverRoot :handle="handle" v-slot="{ payload }">
        <PopoverPortal><PopoverPositioner>
          <PopoverPopup class="popup" data-testid="popover">{{ payload }}</PopoverPopup>
        </PopoverPositioner></PopoverPortal>
      </PopoverRoot>`,
      () => ({ drawerOpen, handle }),
    )
    await userEvent.click(button('Details'))
    await expect.element(byTestId('popover')).toHaveTextContent('from drawer')
    expect(drawerOpen.value).toBe(true)
    await userEvent.keyboard('{Escape}')
    await expect.element(byTestId('popover')).not.toBeInTheDocument()
    expect(drawerOpen.value).toBe(true)
  })

  it('OTPField inside a Drawer form submits through Form', async () => {
    const drawerOpen = ref(true)
    const onFormSubmit = vi.fn()
    await renderScenario(
      inDrawer(`
        <Form @form-submit="onFormSubmit">
          <FieldRoot name="code">
            <FieldLabel>Code</FieldLabel>
            <OTPFieldRoot :length="4" auto-submit>
              <OTPFieldInput /><OTPFieldInput /><OTPFieldSeparator /><OTPFieldInput /><OTPFieldInput />
            </OTPFieldRoot>
          </FieldRoot>
        </Form>`),
      () => ({ drawerOpen, onFormSubmit }),
    )
    await userEvent.click(page.getByRole('textbox', { name: 'Code' }).first())
    await userEvent.keyboard('2468')
    await expect.poll(() => onFormSubmit.mock.calls.length).toBe(1)
    expect(onFormSubmit.mock.calls[0]![0]).toEqual({ code: '2468' })
    expect(drawerOpen.value).toBe(true)
  })
})
