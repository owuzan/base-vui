import { describe, expect, it, vi } from 'vitest'
import { page, userEvent } from 'vitest/browser'
import { render } from 'vitest-browser-vue'
import { ref } from 'vue'
import * as Menu from '../menu'
import { Menubar, MenubarDataAttributes } from '.'

const components = {
  Menubar,
  ...Object.fromEntries(Object.entries(Menu).map(([name, c]) => [`Menu${name}`, c])),
}

const menu = (name: string, items: string[], trigger = '') => `
  <MenuRoot @open-change="(open, details) => onOpenChange('${name}', open, details)">
    <MenuTrigger ${trigger}>${name}</MenuTrigger>
    <MenuPortal>
      <MenuPositioner data-testid="${name}-positioner">
        <MenuPopup data-testid="${name}-popup">
          ${items.map((item) => `<MenuItem>${item}</MenuItem>`).join('')}
        </MenuPopup>
      </MenuPositioner>
    </MenuPortal>
  </MenuRoot>`

async function renderMenubar(
  options: { bar?: string; edit?: string; setup?: () => Record<string, unknown> } = {},
) {
  const onOpenChange = vi.fn()
  await render({
    components,
    setup: () => ({ onOpenChange, ...options.setup?.() }),
    template: `
      <Menubar data-testid="bar" ${options.bar ?? ''}>
        ${menu('File', ['New', 'Open file'])}
        ${menu('Edit', ['Undo', 'Redo'], options.edit)}
        ${menu('View', ['Zoom'])}
      </Menubar>
      <button data-testid="outside">outside</button>`,
  })
  return { onOpenChange }
}

const trigger = (name: string) => page.getByRole('menuitem', { name, exact: true })
const popup = (name: string) => page.getByTestId(`${name}-popup`)
const active = () => document.activeElement
const isOpen = (name: string) => !!document.querySelector(`[data-testid="${name}-popup"]`)

describe('Menubar', () => {
  it('renders a menubar with menuitem triggers and roving tabindex', async () => {
    await renderMenubar()
    const bar = page.getByRole('menubar')
    await expect.element(bar).toHaveAttribute('aria-orientation', 'horizontal')
    await expect.element(bar).toHaveAttribute('data-orientation', 'horizontal')
    await expect.element(bar).toHaveAttribute('data-modal', '')
    await expect.element(bar).not.toHaveAttribute('data-has-submenu-open')
    await expect.element(trigger('File')).toHaveAttribute('aria-haspopup', 'menu')
    await expect.element(trigger('File')).toHaveAttribute('tabindex', '0')
    await expect.element(trigger('Edit')).toHaveAttribute('tabindex', '-1')
  })

  it('moves focus between triggers with arrow keys and loops', async () => {
    await renderMenubar()
    ;(trigger('File').element() as HTMLElement).focus()
    await userEvent.keyboard('{ArrowRight}')
    expect(active()).toBe(trigger('Edit').element())
    await expect.element(trigger('Edit')).toHaveAttribute('tabindex', '0')
    await userEvent.keyboard('{ArrowRight}{ArrowRight}')
    expect(active()).toBe(trigger('File').element())
    await userEvent.keyboard('{ArrowLeft}')
    expect(active()).toBe(trigger('View').element())
    await userEvent.keyboard('{End}{Home}')
    expect(active()).toBe(trigger('File').element())
  })

  it('loopFocus=false stops at the ends', async () => {
    await renderMenubar({ bar: ':loop-focus="false"' })
    ;(trigger('View').element() as HTMLElement).focus()
    await userEvent.keyboard('{ArrowRight}')
    expect(active()).toBe(trigger('View').element())
  })

  it('ArrowDown opens a menu and ArrowRight/Left move to the adjacent menu', async () => {
    const { onOpenChange } = await renderMenubar()
    ;(trigger('File').element() as HTMLElement).focus()
    await userEvent.keyboard('{ArrowDown}')
    await expect.poll(active).toBe(page.getByRole('menuitem', { name: 'New' }).element())
    await expect.element(page.getByRole('menubar')).toHaveAttribute('data-has-submenu-open', '')
    await userEvent.keyboard('{ArrowRight}')
    await expect.poll(active).toBe(page.getByRole('menuitem', { name: 'Undo' }).element())
    await expect.poll(() => isOpen('File')).toBe(false)
    expect(onOpenChange).toHaveBeenCalledWith(
      'File',
      false,
      expect.objectContaining({ reason: 'sibling-open' }),
    )
    await userEvent.keyboard('{ArrowLeft}{ArrowLeft}')
    await expect.poll(active).toBe(page.getByRole('menuitem', { name: 'Zoom' }).element())
    await userEvent.keyboard('{Escape}')
    await expect.poll(() => isOpen('View')).toBe(false)
    await expect.poll(active).toBe(trigger('View').element())
  })

  it('switches menus on hover once one is open', async () => {
    const { onOpenChange } = await renderMenubar()
    await userEvent.hover(trigger('Edit'))
    await new Promise((r) => setTimeout(r, 50))
    expect(isOpen('Edit')).toBe(false)
    await userEvent.click(trigger('File'))
    await expect.element(popup('File')).toBeVisible()
    await expect.element(trigger('File')).toHaveAttribute('data-popup-open', '')
    await userEvent.hover(trigger('Edit'))
    await expect.element(popup('Edit')).toBeVisible()
    await expect.poll(() => isOpen('File')).toBe(false)
    expect(onOpenChange).toHaveBeenCalledWith(
      'Edit',
      true,
      expect.objectContaining({ reason: 'trigger-hover' }),
    )
    expect(active()).toBe(trigger('Edit').element())
    await userEvent.click(page.getByTestId('outside'))
    await expect.poll(() => isOpen('Edit')).toBe(false)
  })

  it('keeps switching on hover across several triggers', async () => {
    await renderMenubar()
    await userEvent.click(trigger('File'))
    await expect.element(popup('File')).toBeVisible()
    await userEvent.hover(trigger('Edit'))
    await expect.element(popup('Edit')).toBeVisible()
    await userEvent.hover(trigger('View'))
    await expect.element(popup('View')).toBeVisible()
    await expect.poll(() => isOpen('Edit')).toBe(false)
    await userEvent.hover(trigger('File'))
    await expect.element(popup('File')).toBeVisible()
  })

  it('clicking another trigger switches menus', async () => {
    await renderMenubar()
    await userEvent.click(trigger('File'))
    await expect.element(popup('File')).toBeVisible()
    await userEvent.click(trigger('View'))
    await expect.element(popup('View')).toBeVisible()
    await expect.poll(() => isOpen('File')).toBe(false)
  })

  it('positions menus below the trigger aligned to start', async () => {
    await renderMenubar()
    await userEvent.click(trigger('Edit'))
    const positioner = page.getByTestId('Edit-positioner')
    await expect.element(positioner).toHaveAttribute('data-side', 'bottom')
    await expect.element(positioner).toHaveAttribute('data-align', 'start')
  })

  it('disabled disables every trigger; modal=false does not lock scroll', async () => {
    const disabled = ref(true)
    await renderMenubar({
      bar: ':disabled="disabled" :modal="false"',
      setup: () => ({ disabled }),
    })
    await expect.element(page.getByRole('menubar')).not.toHaveAttribute('data-modal')
    await expect.element(trigger('File')).toBeDisabled()
    await userEvent.click(trigger('File'), { force: true })
    expect(isOpen('File')).toBe(false)
    disabled.value = false
    await userEvent.click(trigger('File'))
    await expect.element(popup('File')).toBeVisible()
    expect(document.documentElement.hasAttribute('data-base-ui-scroll-locked')).toBe(false)
  })

  it('a disabled menu trigger is skipped by arrow navigation', async () => {
    await renderMenubar({ edit: 'disabled' })
    ;(trigger('File').element() as HTMLElement).focus()
    await userEvent.keyboard('{ArrowRight}')
    expect(active()).toBe(trigger('View').element())
  })

  it('vertical orientation uses ArrowUp/ArrowDown between triggers and ArrowRight to open', async () => {
    await renderMenubar({ bar: 'orientation="vertical"' })
    await expect.element(page.getByRole('menubar')).toHaveAttribute('aria-orientation', 'vertical')
    ;(trigger('File').element() as HTMLElement).focus()
    await userEvent.keyboard('{ArrowDown}')
    expect(active()).toBe(trigger('Edit').element())
    await userEvent.keyboard('{ArrowRight}')
    await expect.poll(active).toBe(page.getByRole('menuitem', { name: 'Undo' }).element())
    await expect
      .element(page.getByTestId('Edit-positioner'))
      .toHaveAttribute('data-side', 'inline-end')
  })

  it('menus switched within the menubar get data-instant="group"', async () => {
    await renderMenubar()
    await userEvent.click(trigger('File'))
    await expect.element(popup('File')).toHaveAttribute('data-instant', 'click')
    await expect.element(page.getByRole('menubar')).toHaveAttribute('data-has-submenu-open', '')
    await userEvent.hover(trigger('Edit'))
    await expect.element(popup('Edit')).toHaveAttribute('data-instant', 'group')
    await userEvent.keyboard('{Escape}')
    await expect.poll(() => isOpen('Edit')).toBe(false)
    await expect.element(page.getByRole('menubar')).not.toHaveAttribute('data-has-submenu-open')
  })

  it('exports MenubarDataAttributes matching the rendered attributes', async () => {
    await renderMenubar()
    const bar = page.getByRole('menubar').element()
    expect(MenubarDataAttributes).toEqual({
      modal: 'data-modal',
      orientation: 'data-orientation',
      hasSubmenuOpen: 'data-has-submenu-open',
    })
    expect(bar.hasAttribute(MenubarDataAttributes.modal)).toBe(true)
    expect(bar.getAttribute(MenubarDataAttributes.orientation)).toBe('horizontal')
    await userEvent.click(trigger('File'))
    await expect
      .element(page.getByRole('menubar'))
      .toHaveAttribute(MenubarDataAttributes.hasSubmenuOpen)
  })

  it('renders only the Base UI data attributes when disabled', async () => {
    await renderMenubar({ bar: 'disabled' })
    const bar = page.getByRole('menubar').element()
    const dataAttributes = bar.getAttributeNames().filter((name) => name.startsWith('data-'))
    expect(dataAttributes.sort()).toEqual(['data-modal', 'data-orientation', 'data-testid'])
    await expect.element(trigger('File')).toHaveAttribute('data-disabled', '')
  })
})
