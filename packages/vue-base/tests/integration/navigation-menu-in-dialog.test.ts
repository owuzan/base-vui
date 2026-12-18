import { describe, expect, it } from 'vitest'
import { userEvent } from 'vitest/browser'
import { ref } from 'vue'
import { button, byTestId, clickCorner, renderScenario, sleep, useScenarioStyles } from './setup'

useScenarioStyles()

const navigationMenu = (rootAttrs = '') => `
  <NavigationMenuRoot ${rootAttrs}>
    <NavigationMenuList>
      <NavigationMenuItem value="docs">
        <NavigationMenuTrigger>Docs</NavigationMenuTrigger>
        <NavigationMenuContent><a href="#intro">Intro</a></NavigationMenuContent>
      </NavigationMenuItem>
    </NavigationMenuList>
    <NavigationMenuPortal>
      <NavigationMenuPositioner>
        <NavigationMenuPopup class="popup" data-testid="nav-popup"><NavigationMenuViewport /></NavigationMenuPopup>
      </NavigationMenuPositioner>
    </NavigationMenuPortal>
  </NavigationMenuRoot>`

async function renderInDialog(rootAttrs = '', setup: () => Record<string, unknown> = () => ({})) {
  const dialogOpen = ref(true)
  await renderScenario(
    `<DialogRoot v-model:open="dialogOpen">
      <DialogPortal>
        <DialogBackdrop class="backdrop" />
        <DialogPopup class="dialog" data-testid="dialog">
          <DialogTitle>Dialog</DialogTitle>
          ${navigationMenu(rootAttrs)}
        </DialogPopup>
      </DialogPortal>
    </DialogRoot>`,
    () => ({ dialogOpen, ...setup() }),
  )
  await expect.element(byTestId('dialog')).toBeVisible()
  return dialogOpen
}

describe('NavigationMenu inside a modal Dialog', () => {
  it('Escape closes the navigation menu first, then the dialog', async () => {
    const dialogOpen = await renderInDialog()
    await userEvent.click(button('Docs'))
    await expect.element(byTestId('nav-popup')).toBeVisible()
    await userEvent.keyboard('{Escape}')
    await expect.element(byTestId('nav-popup')).not.toBeInTheDocument()
    expect(dialogOpen.value).toBe(true)
    await userEvent.keyboard('{Escape}')
    await expect.poll(() => dialogOpen.value).toBe(false)
  })

  it('a press inside the dialog closes only the navigation menu', async () => {
    const dialogOpen = await renderInDialog()
    await userEvent.click(button('Docs'))
    await expect.element(byTestId('nav-popup')).toBeVisible()
    await clickCorner(byTestId('dialog'))
    await expect.element(byTestId('nav-popup')).not.toBeInTheDocument()
    expect(dialogOpen.value).toBe(true)
  })

  it('preventUnmountOnClose holds the popup without affecting the dialog', async () => {
    const dialogOpen = await renderInDialog('@value-change="hold"', () => ({
      hold: (_v: unknown, d: { preventUnmountOnClose: () => void }) => d.preventUnmountOnClose(),
    }))
    await userEvent.click(button('Docs'))
    await expect.element(byTestId('nav-popup')).toBeVisible()
    await userEvent.keyboard('{Escape}')
    await sleep(50)
    await expect.element(byTestId('nav-popup')).toHaveAttribute('data-ending-style', '')
    expect(dialogOpen.value).toBe(true)
    await userEvent.keyboard('{Escape}')
    await expect.poll(() => dialogOpen.value).toBe(false)
  })
})
