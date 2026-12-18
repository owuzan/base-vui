import { describe, expect, it } from 'vitest'
import { page, userEvent } from 'vitest/browser'
import { defineComponent, nextTick, ref } from 'vue'
import { Toast, useToastManager, type UseToastManagerReturn } from '../../src'
import { button, byTestId, renderScenario, useScenarioStyles } from './setup'

useScenarioStyles()

const userPositionerStyle = 'z-index: 7; position: fixed; --user-var: 1'
const userArrowStyle = 'width: 10px; height: 10px; position: relative; --user-var: 2'

const styleOf = (id: string) => (byTestId(id).element() as HTMLElement).style

async function expectPositionerMerged(id = 'positioner') {
  await expect.element(byTestId(id)).toBeVisible()
  await expect.poll(() => styleOf(id).getPropertyValue('--anchor-width')).toMatch(/px$/)
  const style = styleOf(id)
  expect(style.zIndex).toBe('7')
  expect(style.position).toBe('fixed')
  expect(style.getPropertyValue('--user-var')).toBe('1')
  expect(style.top).not.toBe('')
}

async function expectArrowMerged(id = 'arrow') {
  await expect.element(byTestId(id)).toBeInTheDocument()
  await expect.poll(() => styleOf(id).left || styleOf(id).top).toMatch(/px$/)
  const style = styleOf(id)
  expect(style.width).toBe('10px')
  expect(style.position).toBe('relative')
  expect(style.getPropertyValue('--user-var')).toBe('2')
}

describe('Positioner and Arrow merge user style after the computed style', () => {
  it('Menu', async () => {
    await renderScenario(`
      <div style="padding: 100px">
        <MenuRoot>
          <MenuTrigger>Menu</MenuTrigger>
          <MenuPortal>
            <MenuPositioner data-testid="positioner" style="${userPositionerStyle}">
              <MenuPopup class="popup">
                <MenuArrow data-testid="arrow" style="${userArrowStyle}" />
                <MenuItem class="item">Item</MenuItem>
              </MenuPopup>
            </MenuPositioner>
          </MenuPortal>
        </MenuRoot>
      </div>`)
    await userEvent.click(button('Menu'))
    await expectPositionerMerged()
    await expectArrowMerged()
  })

  it('Popover', async () => {
    await renderScenario(`
      <div style="padding: 100px">
        <PopoverRoot>
          <PopoverTrigger>Popover</PopoverTrigger>
          <PopoverPortal>
            <PopoverPositioner data-testid="positioner" style="${userPositionerStyle}">
              <PopoverPopup class="popup">
                <PopoverArrow data-testid="arrow" style="${userArrowStyle}" />
                Content
              </PopoverPopup>
            </PopoverPositioner>
          </PopoverPortal>
        </PopoverRoot>
      </div>`)
    await userEvent.click(button('Popover'))
    await expectPositionerMerged()
    await expectArrowMerged()
  })

  const selectTemplate = (alignItemWithTrigger: boolean, style = userPositionerStyle) => `
    <div style="padding: 100px">
      <SelectRoot :items="items">
        <SelectTrigger data-testid="trigger"><SelectValue /></SelectTrigger>
        <SelectPortal>
          <SelectPositioner
            data-testid="positioner"
            :align-item-with-trigger="${alignItemWithTrigger}"
            style="${style}"
          >
            <SelectPopup class="popup">
              <SelectArrow data-testid="arrow" style="${userArrowStyle}" />
              <SelectItem v-for="item in items" :key="item.value" :value="item.value" class="item">
                <SelectItemText>{{ item.label }}</SelectItemText>
              </SelectItem>
            </SelectPopup>
          </SelectPositioner>
        </SelectPortal>
      </SelectRoot>
    </div>`
  const items = [
    { value: 'a', label: 'Apple' },
    { value: 'b', label: 'Banana' },
  ]

  it('Select', async () => {
    await renderScenario(selectTemplate(false), () => ({ items }))
    await userEvent.click(byTestId('trigger'))
    await expectPositionerMerged()
    await expectArrowMerged()
  })

  it('Select aligned with the trigger', async () => {
    await renderScenario(
      selectTemplate(true, 'z-index: 7; position: absolute; --user-var: 1'),
      () => ({ items }),
    )
    await userEvent.click(byTestId('trigger'))
    await expect.element(byTestId('positioner')).toBeVisible()
    await expect.poll(() => styleOf('positioner').getPropertyValue('--anchor-width')).toMatch(/px$/)
    const style = styleOf('positioner')
    expect(style.zIndex).toBe('7')
    expect(style.getPropertyValue('--user-var')).toBe('1')
    expect(style.position).toBe('absolute')
  })

  it('NavigationMenu', async () => {
    await renderScenario(`
      <NavigationMenuRoot>
        <NavigationMenuList style="display: flex; list-style: none; padding: 60px">
          <NavigationMenuItem value="overview">
            <NavigationMenuTrigger>Overview</NavigationMenuTrigger>
            <NavigationMenuContent style="width: 200px; height: 80px">
              <NavigationMenuLink href="#a">Link</NavigationMenuLink>
            </NavigationMenuContent>
          </NavigationMenuItem>
        </NavigationMenuList>
        <NavigationMenuPortal>
          <NavigationMenuPositioner data-testid="positioner" style="${userPositionerStyle}">
            <NavigationMenuPopup>
              <NavigationMenuArrow data-testid="arrow" style="${userArrowStyle}" />
              <NavigationMenuViewport />
            </NavigationMenuPopup>
          </NavigationMenuPositioner>
        </NavigationMenuPortal>
      </NavigationMenuRoot>`)
    await userEvent.click(page.getByRole('button', { name: 'Overview' }))
    await expectPositionerMerged()
    await expect
      .poll(() => styleOf('positioner').getPropertyValue('--positioner-width'))
      .toBe('200px')
    await expectArrowMerged()
  })

  it('Toast', async () => {
    let manager!: UseToastManagerReturn
    const Capture = defineComponent({
      setup() {
        manager = useToastManager()
        return () => null
      },
    })
    const AnchoredList = defineComponent({
      components: {
        ToastPositioner: Toast.Positioner,
        ToastRoot: Toast.Root,
        ToastArrow: Toast.Arrow,
        ToastTitle: Toast.Title,
      },
      setup: () => ({ toasts: useToastManager().toasts, userPositionerStyle, userArrowStyle }),
      template: `
        <ToastPositioner v-for="t in toasts" :key="t.id" :toast="t" data-testid="positioner" :style="userPositionerStyle">
          <ToastRoot :toast="t"><ToastTitle /><ToastArrow data-testid="arrow" :style="userArrowStyle" /></ToastRoot>
        </ToastPositioner>`,
    })
    const anchor = ref<HTMLElement>()
    await renderScenario(
      `
      <div style="padding: 200px"><button ref="anchor">Copy</button></div>
      <ToastProvider><Capture /><ToastViewport><AnchoredList /></ToastViewport></ToastProvider>`,
      () => ({ anchor }),
      { Capture, AnchoredList },
    )
    manager.add({ title: 'Copied', positionerProps: { anchor: anchor.value } })
    await nextTick()
    await expectPositionerMerged()
    await expectArrowMerged()
  })
})
