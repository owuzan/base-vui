import { afterAll, beforeAll, describe, expect, expectTypeOf, it, vi } from 'vitest'
import { page, userEvent } from 'vitest/browser'
import { render } from 'vitest-browser-vue'
import { ref } from 'vue'
import * as Menu from '.'
import * as Dialog from '../dialog'
import TestPopup from '../../../tests/fixtures/TestPopup.vue'
import DirectionProvider from '../direction-provider/DirectionProvider.vue'

const components = Object.fromEntries(
  Object.entries(Menu).map(([name, component]) => [`Menu${name}`, component]),
)

const style = document.createElement('style')
style.textContent = `
  .fade { transition: opacity 80ms linear; }
  .fade[data-starting-style], .fade[data-ending-style] { opacity: 0; }
`
beforeAll(() => document.head.appendChild(style))
afterAll(() => style.remove())

const DEFAULT_ITEMS = `
  <MenuItem @click="onItemClick('apple')">Apple</MenuItem>
  <MenuItem disabled>Banana</MenuItem>
  <MenuItem>Cherry</MenuItem>
  <MenuItem>Date</MenuItem>`

function renderMenu(
  options: {
    root?: string
    trigger?: string
    portal?: string
    positioner?: string
    popup?: string
    items?: string
    before?: string
    setup?: () => Record<string, unknown>
  } = {},
) {
  const onItemClick = vi.fn()
  const onOpenChange = vi.fn()
  const result = render({
    components: { ...components, DirectionProvider },
    setup: () => ({ onItemClick, onOpenChange, ...options.setup?.() }),
    template: `
      ${options.before ?? ''}
      <MenuRoot ${options.root ?? ''} @open-change="onOpenChange">
        <MenuTrigger ${options.trigger ?? ''}>Open</MenuTrigger>
        <MenuPortal ${options.portal ?? ''}>
          <MenuPositioner data-testid="positioner" ${options.positioner ?? ''}>
            <MenuPopup data-testid="popup" ${options.popup ?? ''}>
              ${options.items ?? DEFAULT_ITEMS}
            </MenuPopup>
          </MenuPositioner>
        </MenuPortal>
      </MenuRoot>
      <button data-testid="outside">outside</button>`,
  })
  return { result, onItemClick, onOpenChange }
}

const trigger = () => page.getByRole('button', { name: 'Open' })
const popup = () => page.getByTestId('popup')
const item = (name: string) => page.getByRole('menuitem', { name })
const active = () => document.activeElement

describe('Menu', () => {
  it('stays open when focus moves into a toast viewport', async () => {
    await renderMenu({
      root: 'default-open',
      before:
        '<div data-base-ui-toast-viewport><button data-testid="toast-action">Undo</button></div>',
    })
    await expect.element(page.getByTestId('popup')).toBeVisible()
    ;(page.getByTestId('popup').element() as HTMLElement).focus()
    ;(page.getByTestId('toast-action').element() as HTMLElement).focus()
    await new Promise((resolve) => setTimeout(resolve, 30))
    await expect.element(page.getByTestId('popup')).toBeVisible()
  })

  describe('rendering and ARIA', () => {
    it('wires trigger and popup ARIA attributes', async () => {
      await renderMenu()
      await expect.element(trigger()).toHaveAttribute('aria-haspopup', 'menu')
      await expect.element(trigger()).toHaveAttribute('aria-expanded', 'false')
      await expect.element(trigger()).toHaveAttribute('type', 'button')
      expect(document.querySelector('[data-testid="popup"]')).toBeNull()

      await userEvent.click(trigger())
      const menu = page.getByRole('menu')
      await expect.element(menu).toBeVisible()
      await expect.element(trigger()).toHaveAttribute('aria-expanded', 'true')
      expect(trigger().element().getAttribute('aria-controls')).toBe(menu.element().id)
      expect(menu.element().getAttribute('aria-labelledby')).toBe(trigger().element().id)
      await expect.element(menu).toHaveAttribute('tabindex', '-1')
      await expect.element(page.getByTestId('positioner')).toHaveAttribute('role', 'presentation')
      await expect.element(item('Banana')).toHaveAttribute('aria-disabled', 'true')
      expect(item('Apple').element().tagName).toBe('DIV')
    })

    it('portals to body and renders groups, labels and separators', async () => {
      await renderMenu({
        root: 'default-open',
        items: `
          <MenuGroup data-testid="group">
            <MenuGroupLabel>Fruits</MenuGroupLabel>
            <MenuItem>Apple</MenuItem>
          </MenuGroup>
          <MenuSeparator />
          <MenuItem>Other</MenuItem>`,
      })
      expect(popup().element().parentElement?.parentElement).toBe(document.body)
      await expect.element(page.getByRole('group', { name: 'Fruits' })).toBeVisible()
      const separator = page.getByRole('separator')
      await expect.element(separator).toHaveAttribute('aria-orientation', 'horizontal')
      await expect.element(separator).toHaveAttribute('data-orientation', 'horizontal')
    })

    it('supports asChild on the trigger and `as` on items', async () => {
      await renderMenu({
        root: 'default-open',
        items: `<MenuItem as="button" native-button>Native</MenuItem>`,
      })
      const native = item('Native')
      expect(native.element().tagName).toBe('BUTTON')
      await expect.element(native).toHaveAttribute('type', 'button')
    })
  })

  describe('open state', () => {
    it('is uncontrolled with defaultOpen and toggles on trigger press', async () => {
      const { onOpenChange } = await renderMenu({ root: 'default-open' })
      await expect.element(popup()).toBeVisible()
      await userEvent.click(trigger())
      await expect.element(popup()).not.toBeInTheDocument()
      expect(onOpenChange).toHaveBeenLastCalledWith(
        false,
        expect.objectContaining({ reason: 'trigger-press' }),
      )
      await userEvent.click(trigger())
      await expect.element(popup()).toBeVisible()
      expect(onOpenChange).toHaveBeenLastCalledWith(
        true,
        expect.objectContaining({ reason: 'trigger-press' }),
      )
    })

    const mouse = (type: string, el: Element, init: MouseEventInit = {}) =>
      el.dispatchEvent(new MouseEvent(type, { bubbles: true, cancelable: true, ...init }))

    it('opens on mousedown and ignores the click that follows', async () => {
      const { onOpenChange } = await renderMenu()
      const el = trigger().element()
      mouse('mousedown', el)
      await expect.element(popup()).toBeVisible()
      expect(onOpenChange).toHaveBeenLastCalledWith(
        true,
        expect.objectContaining({ reason: 'trigger-press', event: expect.any(MouseEvent) }),
      )
      mouse('mouseup', el)
      mouse('click', el)
      await new Promise((r) => setTimeout(r, 50))
      await expect.element(popup()).toBeVisible()
      expect(onOpenChange).toHaveBeenCalledTimes(1)
    })

    it('releasing a press outside the trigger and menu closes with cancel-open', async () => {
      const { onOpenChange } = await renderMenu()
      mouse('mousedown', trigger().element())
      await expect.element(popup()).toBeVisible()
      const outside = page.getByTestId('outside').element()
      const { left, top } = outside.getBoundingClientRect()
      mouse('mouseup', outside, { clientX: left + 2, clientY: top + 2 })
      await expect.element(popup()).not.toBeInTheDocument()
      expect(onOpenChange).toHaveBeenLastCalledWith(
        false,
        expect.objectContaining({ reason: 'cancel-open', event: expect.any(MouseEvent) }),
      )
    })

    it('releasing a held press over an item selects it', async () => {
      const { onItemClick, onOpenChange } = await renderMenu()
      mouse('mousedown', trigger().element())
      await expect.element(popup()).toBeVisible()
      await new Promise((r) => setTimeout(r, 250))
      mouse('mouseup', item('Apple').element())
      expect(onItemClick).toHaveBeenCalledWith('apple')
      await expect.element(popup()).not.toBeInTheDocument()
      expect(onOpenChange).toHaveBeenLastCalledWith(
        false,
        expect.objectContaining({ reason: 'item-press' }),
      )
    })

    it('a quick release over an item does not select it', async () => {
      const { onItemClick } = await renderMenu()
      mouse('mousedown', trigger().element())
      await expect.element(popup()).toBeVisible()
      mouse('mouseup', item('Apple').element())
      await new Promise((r) => setTimeout(r, 50))
      expect(onItemClick).not.toHaveBeenCalled()
      await expect.element(popup()).toBeVisible()
    })

    it('supports v-model:open', async () => {
      const open = ref(false)
      await renderMenu({ root: 'v-model:open="open"', setup: () => ({ open }) })
      open.value = true
      await expect.element(popup()).toBeVisible()
      await userEvent.click(trigger())
      expect(open.value).toBe(false)
      await expect.element(popup()).not.toBeInTheDocument()
    })

    it('stays open when controlled and the parent ignores changes', async () => {
      const { onOpenChange } = await renderMenu({ root: ':open="true"' })
      await userEvent.click(item('Apple'))
      expect(onOpenChange).toHaveBeenCalledWith(
        false,
        expect.objectContaining({ reason: 'item-press' }),
      )
      await expect.element(popup()).toBeVisible()
    })

    it('closes on item press, outside press and Escape with reasons', async () => {
      const { onOpenChange, onItemClick } = await renderMenu()
      await userEvent.click(trigger())
      await userEvent.click(item('Apple'))
      expect(onItemClick).toHaveBeenCalledWith('apple')
      await expect.element(popup()).not.toBeInTheDocument()
      expect(onOpenChange).toHaveBeenLastCalledWith(
        false,
        expect.objectContaining({ reason: 'item-press' }),
      )
      await expect.poll(active).toBe(trigger().element())

      await userEvent.click(trigger())
      await userEvent.click(page.getByTestId('outside'))
      await expect.element(popup()).not.toBeInTheDocument()
      expect(onOpenChange).toHaveBeenLastCalledWith(
        false,
        expect.objectContaining({ reason: 'outside-press' }),
      )

      await userEvent.click(trigger())
      await userEvent.keyboard('{Escape}')
      await expect.element(popup()).not.toBeInTheDocument()
      expect(onOpenChange).toHaveBeenLastCalledWith(
        false,
        expect.objectContaining({ reason: 'escape-key' }),
      )
      await expect.poll(active).toBe(trigger().element())
    })

    it('closeOnClick=false keeps the menu open', async () => {
      await renderMenu({ items: `<MenuItem :close-on-click="false">Stay</MenuItem>` })
      await userEvent.click(trigger())
      await userEvent.click(item('Stay'))
      await expect.element(popup()).toBeVisible()
    })

    it('emits openChangeComplete after the transitions', async () => {
      const onComplete = vi.fn()
      await renderMenu({
        root: '@open-change-complete="onComplete"',
        popup: 'class="fade"',
        setup: () => ({ onComplete }),
      })
      await userEvent.click(trigger())
      await expect.element(popup()).toHaveAttribute('data-open', '')
      await expect.poll(() => onComplete.mock.calls).toEqual([[true]])
      await userEvent.keyboard('{Escape}')
      await expect.element(popup()).toHaveAttribute('data-ending-style', '')
      await expect.element(popup()).toHaveAttribute('data-closed', '')
      await expect.element(popup()).not.toBeInTheDocument()
      expect(onComplete).toHaveBeenLastCalledWith(false)
    })

    it('keepMounted keeps the popup hidden in the DOM', async () => {
      await renderMenu({ portal: 'keep-mounted' })
      await expect.element(popup()).toBeInTheDocument()
      await expect.element(popup()).not.toBeVisible()
      await expect.element(popup()).toHaveAttribute('data-closed', '')
      await userEvent.click(trigger())
      await expect.element(popup()).toBeVisible()
    })

    it('modal menus lock scroll; modal=false does not', async () => {
      const modal = ref(true)
      await renderMenu({ root: ':modal="modal"', setup: () => ({ modal }) })
      await userEvent.click(trigger())
      await expect
        .poll(() => document.documentElement.hasAttribute('data-base-ui-scroll-locked'))
        .toBe(true)
      await userEvent.keyboard('{Escape}')
      await expect
        .poll(() => document.documentElement.hasAttribute('data-base-ui-scroll-locked'))
        .toBe(false)
      modal.value = false
      await userEvent.click(trigger())
      await expect.element(popup()).toBeVisible()
      expect(document.documentElement.hasAttribute('data-base-ui-scroll-locked')).toBe(false)
    })

    it('exposes the open state to the root slot', async () => {
      await render({
        components,
        template: `
          <MenuRoot v-slot="{ open }">
            <MenuTrigger>Open</MenuTrigger>
            <span data-testid="state">{{ open ? 'open' : 'closed' }}</span>
          </MenuRoot>`,
      })
      await expect.element(page.getByTestId('state')).toHaveTextContent('closed')
      await userEvent.click(trigger())
      await expect.element(page.getByTestId('state')).toHaveTextContent('open')
    })
  })

  describe('keyboard', () => {
    it('Enter on the trigger opens and highlights the first item', async () => {
      await renderMenu()
      ;(trigger().element() as HTMLElement).focus()
      await userEvent.keyboard('{Enter}')
      await expect.element(item('Apple')).toHaveAttribute('data-highlighted', '')
      await expect.poll(active).toBe(item('Apple').element())
    })

    it('ArrowDown / ArrowUp open and highlight first / last', async () => {
      await renderMenu()
      ;(trigger().element() as HTMLElement).focus()
      await userEvent.keyboard('{ArrowDown}')
      await expect.poll(active).toBe(item('Apple').element())
      await userEvent.keyboard('{Escape}')
      await expect.poll(active).toBe(trigger().element())
      await userEvent.keyboard('{ArrowUp}')
      await expect.poll(active).toBe(item('Date').element())
    })

    it('navigates with arrows, skips disabled items, loops and supports Home/End', async () => {
      await renderMenu()
      ;(trigger().element() as HTMLElement).focus()
      await userEvent.keyboard('{ArrowDown}')
      await expect.poll(active).toBe(item('Apple').element())
      await userEvent.keyboard('{ArrowDown}')
      expect(active()).toBe(item('Cherry').element())
      await expect.element(item('Cherry')).toHaveAttribute('tabindex', '0')
      await expect.element(item('Apple')).toHaveAttribute('tabindex', '-1')
      await userEvent.keyboard('{ArrowDown}{ArrowDown}')
      expect(active()).toBe(item('Apple').element())
      await userEvent.keyboard('{ArrowUp}')
      expect(active()).toBe(item('Date').element())
      await userEvent.keyboard('{Home}')
      expect(active()).toBe(item('Apple').element())
      await userEvent.keyboard('{End}')
      expect(active()).toBe(item('Date').element())
    })

    it('loopFocus=false stops at the ends', async () => {
      await renderMenu({ root: ':loop-focus="false"' })
      ;(trigger().element() as HTMLElement).focus()
      await userEvent.keyboard('{ArrowUp}')
      await expect.poll(active).toBe(item('Date').element())
      await userEvent.keyboard('{ArrowDown}')
      expect(active()).toBe(item('Date').element())
    })

    it('horizontal orientation uses ArrowLeft / ArrowRight', async () => {
      await renderMenu({ root: 'orientation="horizontal"' })
      ;(trigger().element() as HTMLElement).focus()
      await userEvent.keyboard('{ArrowDown}')
      await expect.poll(active).toBe(item('Apple').element())
      await expect.element(popup()).toHaveAttribute('aria-orientation', 'horizontal')
      await userEvent.keyboard('{ArrowDown}')
      expect(active()).toBe(item('Apple').element())
      await userEvent.keyboard('{ArrowRight}')
      expect(active()).toBe(item('Cherry').element())
      await userEvent.keyboard('{ArrowLeft}')
      expect(active()).toBe(item('Apple').element())
    })

    it('typeahead highlights matching items (using label when given)', async () => {
      await renderMenu({
        items: `
          <MenuItem>Apple</MenuItem>
          <MenuItem>Banana</MenuItem>
          <MenuItem label="Grape"><span>*</span> Fruit</MenuItem>
          <MenuItem>Blueberry</MenuItem>`,
      })
      ;(trigger().element() as HTMLElement).focus()
      await userEvent.keyboard('{ArrowDown}')
      await expect.poll(active).toBe(item('Apple').element())
      await userEvent.keyboard('g')
      expect(active()?.textContent).toContain('Fruit')
      await new Promise((r) => setTimeout(r, 800))
      await userEvent.keyboard('bl')
      expect(active()).toBe(item('Blueberry').element())
    })

    it('Enter and Space activate the highlighted item', async () => {
      const { onItemClick } = await renderMenu()
      ;(trigger().element() as HTMLElement).focus()
      await userEvent.keyboard('{ArrowDown}')
      await expect.poll(active).toBe(item('Apple').element())
      await userEvent.keyboard('{Enter}')
      expect(onItemClick).toHaveBeenCalledTimes(1)
      await expect.element(popup()).not.toBeInTheDocument()
      await expect.poll(active).toBe(trigger().element())
      await userEvent.keyboard('{ArrowDown}')
      await expect.poll(active).toBe(item('Apple').element())
      await userEvent.keyboard(' ')
      expect(onItemClick).toHaveBeenCalledTimes(2)
      await expect.element(popup()).not.toBeInTheDocument()
    })

    it('Tab closes the menu and moves focus to the next tabbable after the trigger', async () => {
      const { onOpenChange } = await renderMenu()
      ;(trigger().element() as HTMLElement).focus()
      await userEvent.keyboard('{ArrowDown}')
      await expect.poll(active).toBe(item('Apple').element())
      await userEvent.keyboard('{Tab}')
      await expect.element(popup()).not.toBeInTheDocument()
      expect(onOpenChange).toHaveBeenLastCalledWith(
        false,
        expect.objectContaining({ reason: 'focus-out' }),
      )
      await expect.poll(active).toBe(page.getByTestId('outside').element())
    })

    it('Shift+Tab closes the menu and returns focus to the trigger', async () => {
      const { onOpenChange } = await renderMenu()
      ;(trigger().element() as HTMLElement).focus()
      await userEvent.keyboard('{ArrowDown}')
      await expect.poll(active).toBe(item('Apple').element())
      await userEvent.keyboard('{Shift>}{Tab}{/Shift}')
      await expect.element(popup()).not.toBeInTheDocument()
      expect(onOpenChange).toHaveBeenLastCalledWith(
        false,
        expect.objectContaining({ reason: 'focus-out' }),
      )
      await expect.poll(active).toBe(trigger().element())
    })

    it('pointer open focuses the popup without highlighting', async () => {
      await renderMenu()
      await userEvent.click(trigger())
      await expect.poll(active).toBe(popup().element())
      expect(document.querySelector('[data-highlighted]')).toBeNull()
      await userEvent.keyboard('{ArrowDown}')
      expect(active()).toBe(item('Apple').element())
    })
  })

  describe('pointer', () => {
    it('a modal menu blocks outside pointer interaction; modal=false does not', async () => {
      const onUnder = vi.fn()
      const under =
        '<button data-testid="under" style="position: fixed; bottom: 0; right: 0" @click="onUnder">under</button>'
      const { result } = renderMenu({ before: under, setup: () => ({ onUnder }) })
      await userEvent.click(trigger())
      await expect.element(popup()).toBeVisible()
      await userEvent.click(page.getByTestId('under'))
      await expect.element(popup()).not.toBeInTheDocument()
      expect(onUnder).not.toHaveBeenCalled()
      ;(await result).unmount()

      renderMenu({ root: ':modal="false"', before: under, setup: () => ({ onUnder }) })
      await userEvent.click(trigger())
      await expect.element(popup()).toBeVisible()
      await userEvent.click(page.getByTestId('under'))
      await expect.element(popup()).not.toBeInTheDocument()
      expect(onUnder).toHaveBeenCalledTimes(1)
    })

    it('highlights items on hover and clears it on leave', async () => {
      await renderMenu({ before: '<div style="height: 20px"></div>' })
      await userEvent.click(trigger())
      await userEvent.hover(item('Cherry'))
      await expect.element(item('Cherry')).toHaveAttribute('data-highlighted', '')
      expect(active()).toBe(item('Cherry').element())
      await userEvent.hover(item('Banana'))
      await expect.element(item('Cherry')).not.toHaveAttribute('data-highlighted')
      await expect.element(item('Banana')).not.toHaveAttribute('data-highlighted')
      expect(active()).toBe(popup().element())
    })

    it('focusing the popup on open does not scroll the page before it is positioned', async () => {
      await renderMenu({
        before: '<div style="height: 3000px"></div>',
        items: '<span>No items</span>',
      })
      trigger().element().scrollIntoView({ block: 'center' })
      const scrollY = window.scrollY
      expect(scrollY).toBeGreaterThan(1000)
      await userEvent.click(trigger())
      await expect.poll(active).toBe(popup().element())
      await new Promise((resolve) => requestAnimationFrame(resolve))
      expect(window.scrollY).toBe(scrollY)
    })

    it('focuses a hovered item without scrolling it into view', async () => {
      await renderMenu({ popup: 'style="max-height: 50px; overflow: auto"' })
      await userEvent.click(trigger())
      await expect.element(popup()).toBeVisible()
      const cherry = item('Cherry').element()
      cherry.dispatchEvent(new PointerEvent('pointermove', { pointerType: 'mouse', bubbles: true }))
      await expect.element(item('Cherry')).toHaveAttribute('data-highlighted', '')
      expect(active()).toBe(cherry)
      expect(popup().element().scrollTop).toBe(0)
    })

    it('highlightItemOnHover=false disables hover highlighting', async () => {
      await renderMenu({ root: ':highlight-item-on-hover="false"' })
      await userEvent.click(trigger())
      await userEvent.hover(item('Cherry'))
      await new Promise((r) => setTimeout(r, 30))
      await expect.element(item('Cherry')).not.toHaveAttribute('data-highlighted')
    })

    it('openOnHover opens after the delay and closes when the pointer leaves', async () => {
      const { onOpenChange } = await renderMenu({
        trigger: 'open-on-hover :delay="50"',
        before: '<div data-testid="far" style="height: 300px">far</div>',
      })
      await userEvent.hover(trigger())
      await expect.element(popup()).toBeVisible()
      expect(onOpenChange).toHaveBeenLastCalledWith(
        true,
        expect.objectContaining({ reason: 'trigger-hover' }),
      )
      await expect.element(trigger()).toHaveAttribute('data-popup-open', '')
      await expect.element(trigger()).not.toHaveAttribute('data-pressed')
      expect(active()).not.toBe(popup().element())
      await userEvent.hover(item('Apple'))
      await expect.element(popup()).toBeVisible()
      await userEvent.hover(page.getByTestId('far'))
      await expect.element(popup()).not.toBeInTheDocument()
      expect(onOpenChange).toHaveBeenLastCalledWith(
        false,
        expect.objectContaining({ reason: 'trigger-hover' }),
      )
    })

    it('clicking a hover-opened trigger keeps the menu open', async () => {
      await renderMenu({
        trigger: 'open-on-hover :delay="0"',
        before: '<div data-testid="far" style="height: 300px">far</div>',
      })
      await userEvent.hover(trigger())
      await expect.element(popup()).toBeVisible()
      await userEvent.click(trigger())
      await expect.element(trigger()).toHaveAttribute('data-pressed', '')
      await userEvent.hover(page.getByTestId('far'))
      await new Promise((r) => setTimeout(r, 50))
      await expect.element(popup()).toBeVisible()
    })
  })

  describe('disabled', () => {
    it('a disabled root blocks opening', async () => {
      const { onOpenChange } = await renderMenu({ root: 'disabled' })
      await expect.element(trigger()).toBeDisabled()
      await expect.element(trigger()).toHaveAttribute('data-disabled', '')
      await userEvent.click(trigger(), { force: true })
      expect(onOpenChange).not.toHaveBeenCalled()
      expect(document.querySelector('[data-testid="popup"]')).toBeNull()
    })

    it('a disabled non-native trigger blocks keyboard opening', async () => {
      await renderMenu({ trigger: 'as="span" :native-button="false" disabled' })
      const el = page.getByRole('button', { name: 'Open' })
      await expect.element(el).toHaveAttribute('aria-disabled', 'true')
      ;(el.element() as HTMLElement).focus()
      await userEvent.keyboard('{ArrowDown}{Enter} ')
      await new Promise((r) => setTimeout(r, 30))
      expect(document.querySelector('[data-testid="popup"]')).toBeNull()
    })

    it('disabled items cannot be activated', async () => {
      const onClick = vi.fn()
      await renderMenu({
        root: 'default-open',
        items: `<MenuItem disabled @click="onClick">Off</MenuItem>`,
        setup: () => ({ onClick }),
      })
      await expect.element(item('Off')).toHaveAttribute('data-disabled', '')
      await userEvent.click(item('Off'), { force: true })
      expect(onClick).not.toHaveBeenCalled()
      await expect.element(popup()).toBeVisible()
    })
  })

  describe('positioning', () => {
    it('exposes side/align data attributes and CSS variables', async () => {
      await renderMenu({
        root: 'default-open',
        positioner: 'side="top" align="end"',
        before: '<div style="height: 200px"></div>',
      })
      const positioner = page.getByTestId('positioner')
      await expect.element(positioner).toHaveAttribute('data-side', 'top')
      await expect.element(positioner).toHaveAttribute('data-align', 'end')
      await expect.element(popup()).toHaveAttribute('data-side', 'top')
      await expect.element(popup()).toHaveAttribute('data-align', 'end')
      await expect.element(positioner).toHaveAttribute('data-open', '')
      const el = positioner.element() as HTMLElement
      expect(el.style.getPropertyValue('--anchor-width')).toMatch(/px$/)
      expect(el.style.getPropertyValue('--transform-origin')).not.toBe('')
    })

    it('defaults to bottom/center and renders an arrow', async () => {
      await renderMenu({
        root: 'default-open',
        before: '<div style="height: 100px"></div>',
        items: `<MenuArrow data-testid="arrow" /><MenuItem>One</MenuItem>`,
      })
      await expect.element(page.getByTestId('positioner')).toHaveAttribute('data-side', 'bottom')
      await expect.element(page.getByTestId('positioner')).toHaveAttribute('data-align', 'center')
      const arrow = page.getByTestId('arrow')
      await expect.element(arrow).toHaveAttribute('aria-hidden', 'true')
      await expect.element(arrow).toHaveAttribute('data-side', 'bottom')
      await expect.element(arrow).toHaveAttribute('data-open', '')
    })
  })

  describe('checkbox and radio items', () => {
    it('toggles checkbox items (uncontrolled and v-model)', async () => {
      const checked = ref(false)
      const onCheckedChange = vi.fn()
      await renderMenu({
        root: 'default-open',
        items: `
          <MenuCheckboxItem default-checked>
            <MenuCheckboxItemIndicator data-testid="ind-a">✓</MenuCheckboxItemIndicator>A
          </MenuCheckboxItem>
          <MenuCheckboxItem v-model:checked="checked" @checked-change="onCheckedChange">
            <MenuCheckboxItemIndicator data-testid="ind-b" keep-mounted>✓</MenuCheckboxItemIndicator>B
          </MenuCheckboxItem>`,
        setup: () => ({ checked, onCheckedChange }),
      })
      const a = page.getByRole('menuitemcheckbox', { name: 'A' })
      const b = page.getByRole('menuitemcheckbox', { name: 'B' })
      await expect.element(a).toHaveAttribute('aria-checked', 'true')
      await expect.element(a).toHaveAttribute('data-checked', '')
      await expect.element(page.getByTestId('ind-a')).toHaveAttribute('data-checked', '')
      await userEvent.click(a)
      await expect.element(a).toHaveAttribute('aria-checked', 'false')
      await expect.element(a).toHaveAttribute('data-unchecked', '')
      await expect.element(page.getByTestId('ind-a')).not.toBeInTheDocument()
      await expect.element(popup()).toBeVisible()

      await expect.element(page.getByTestId('ind-b')).toHaveAttribute('data-unchecked', '')
      await expect.element(page.getByTestId('ind-b')).not.toBeVisible()
      await userEvent.click(b)
      expect(checked.value).toBe(true)
      expect(onCheckedChange).toHaveBeenCalledWith(
        true,
        expect.objectContaining({ reason: 'item-press' }),
      )
      await expect.element(b).toHaveAttribute('aria-checked', 'true')
      await expect.element(page.getByTestId('ind-b')).toBeVisible()
    })

    it('selects radio items in a group with v-model', async () => {
      const value = ref('a')
      const onValueChange = vi.fn()
      await renderMenu({
        root: 'default-open',
        items: `
          <MenuRadioGroup v-model="value" @value-change="onValueChange">
            <MenuGroupLabel>Choice</MenuGroupLabel>
            <MenuRadioItem value="a"><MenuRadioItemIndicator data-testid="ind-a" />A</MenuRadioItem>
            <MenuRadioItem value="b"><MenuRadioItemIndicator data-testid="ind-b" />B</MenuRadioItem>
            <MenuRadioItem value="c" disabled>C</MenuRadioItem>
          </MenuRadioGroup>`,
        setup: () => ({ value, onValueChange }),
      })
      await expect.element(page.getByRole('group', { name: 'Choice' })).toBeVisible()
      const a = page.getByRole('menuitemradio', { name: 'A' })
      const b = page.getByRole('menuitemradio', { name: 'B' })
      await expect.element(a).toHaveAttribute('aria-checked', 'true')
      await expect.element(page.getByTestId('ind-a')).toBeInTheDocument()
      await userEvent.click(b)
      expect(value.value).toBe('b')
      expect(onValueChange).toHaveBeenCalledWith(
        'b',
        expect.objectContaining({ reason: 'item-press' }),
      )
      await expect.element(b).toHaveAttribute('data-checked', '')
      await expect.element(a).toHaveAttribute('data-unchecked', '')
      await expect.element(page.getByTestId('ind-a')).not.toBeInTheDocument()
      await userEvent.click(page.getByRole('menuitemradio', { name: 'C' }), { force: true })
      expect(value.value).toBe('b')
    })

    it('radio items work uncontrolled and can close on click', async () => {
      await renderMenu({
        portal: 'keep-mounted',
        items: `
          <MenuRadioGroup default-value="x">
            <MenuRadioItem value="x">X</MenuRadioItem>
            <MenuRadioItem value="y" close-on-click>Y</MenuRadioItem>
          </MenuRadioGroup>`,
      })
      await userEvent.click(trigger())
      await userEvent.click(page.getByRole('menuitemradio', { name: 'Y' }))
      await expect.element(popup()).not.toBeVisible()
      await userEvent.click(trigger())
      await expect
        .element(page.getByRole('menuitemradio', { name: 'Y' }))
        .toHaveAttribute('aria-checked', 'true')
    })
  })

  describe('link items', () => {
    it('renders anchors with menuitem role', async () => {
      await renderMenu({
        root: 'default-open',
        items: `<MenuLinkItem href="#docs">Docs</MenuLinkItem>`,
      })
      const link = item('Docs')
      expect(link.element().tagName).toBe('A')
      await expect.element(link).toHaveAttribute('href', '#docs')
      await userEvent.hover(link)
      await expect.element(link).toHaveAttribute('data-highlighted', '')
    })
  })

  describe('submenus', () => {
    const SUBMENU = `
      <MenuItem>Before</MenuItem>
      <MenuSubmenuRoot ${'${submenuRoot}'}>
        <MenuSubmenuTrigger ${'${submenuTrigger}'}>More</MenuSubmenuTrigger>
        <MenuPortal>
          <MenuPositioner data-testid="sub-positioner">
            <MenuPopup data-testid="sub-popup" style="padding: 8px">
              <MenuItem @click="onItemClick('sub')">Sub one</MenuItem>
              <MenuItem>Sub two</MenuItem>
            </MenuPopup>
          </MenuPositioner>
        </MenuPortal>
      </MenuSubmenuRoot>
      <MenuItem>After</MenuItem>`
    const submenu = (submenuRoot = '', submenuTrigger = '') =>
      SUBMENU.replace('${submenuRoot}', submenuRoot).replace('${submenuTrigger}', submenuTrigger)
    const subPopup = () => page.getByTestId('sub-popup')
    const subTrigger = () => item('More')

    it('wires ARIA and opens with ArrowRight, closes with ArrowLeft', async () => {
      await renderMenu({ items: submenu() })
      ;(trigger().element() as HTMLElement).focus()
      await userEvent.keyboard('{ArrowDown}{ArrowDown}')
      await expect.poll(active).toBe(subTrigger().element())
      await expect.element(subTrigger()).toHaveAttribute('aria-haspopup', 'menu')
      await expect.element(subTrigger()).toHaveAttribute('aria-expanded', 'false')
      await userEvent.keyboard('{ArrowRight}')
      await expect.poll(active).toBe(item('Sub one').element())
      await expect.element(subTrigger()).toHaveAttribute('aria-expanded', 'true')
      await expect.element(subTrigger()).toHaveAttribute('data-popup-open', '')
      await expect.element(subTrigger()).toHaveAttribute('data-highlighted', '')
      await expect.element(subPopup()).toHaveAttribute('data-nested', '')
      await expect
        .element(page.getByTestId('sub-positioner'))
        .toHaveAttribute('data-side', 'inline-end')
      expect(subTrigger().element().getAttribute('aria-controls')).toBe(subPopup().element().id)
      await userEvent.keyboard('{ArrowLeft}')
      await expect.element(subPopup()).not.toBeInTheDocument()
      await expect.poll(active).toBe(subTrigger().element())
      await expect.element(popup()).toBeVisible()
    })

    it('opens with Enter and mirrors keys in RTL', async () => {
      await render({
        components: { ...components, DirectionProvider },
        setup: () => ({ onItemClick: () => {} }),
        template: `
          <DirectionProvider direction="rtl">
            <MenuRoot>
              <MenuTrigger>Open</MenuTrigger>
              <MenuPortal><MenuPositioner><MenuPopup data-testid="popup">${submenu()}</MenuPopup></MenuPositioner></MenuPortal>
            </MenuRoot>
          </DirectionProvider>`,
      })
      ;(trigger().element() as HTMLElement).focus()
      await userEvent.keyboard('{ArrowDown}{ArrowDown}')
      await expect.poll(active).toBe(subTrigger().element())
      await userEvent.keyboard('{ArrowRight}')
      await new Promise((r) => setTimeout(r, 30))
      expect(document.querySelector('[data-testid="sub-popup"]')).toBeNull()
      await userEvent.keyboard('{ArrowLeft}')
      await expect.poll(active).toBe(item('Sub one').element())
      await userEvent.keyboard('{ArrowRight}')
      await expect.poll(active).toBe(subTrigger().element())
      await userEvent.keyboard('{Enter}')
      await expect.poll(active).toBe(item('Sub one').element())
    })

    it('Escape closes only the submenu; closeParentOnEsc closes all', async () => {
      const { onOpenChange } = await renderMenu({ items: submenu() })
      ;(trigger().element() as HTMLElement).focus()
      await userEvent.keyboard('{ArrowDown}{ArrowDown}{ArrowRight}')
      await expect.poll(active).toBe(item('Sub one').element())
      await userEvent.keyboard('{Escape}')
      await expect.element(subPopup()).not.toBeInTheDocument()
      await expect.element(popup()).toBeVisible()
      await expect.poll(active).toBe(subTrigger().element())
      expect(onOpenChange).not.toHaveBeenCalledWith(false, expect.anything())
    })

    it('closeParentOnEsc closes the whole tree', async () => {
      await renderMenu({ items: submenu('close-parent-on-esc') })
      ;(trigger().element() as HTMLElement).focus()
      await userEvent.keyboard('{ArrowDown}{ArrowDown}{ArrowRight}')
      await expect.poll(active).toBe(item('Sub one').element())
      await userEvent.keyboard('{Escape}')
      await expect.element(popup()).not.toBeInTheDocument()
      await expect.poll(active).toBe(trigger().element())
    })

    it('opens on hover after the delay and closes when hovering a sibling', async () => {
      await renderMenu({ items: submenu() })
      await userEvent.click(trigger())
      await userEvent.hover(subTrigger())
      await expect.element(subTrigger()).toHaveAttribute('data-highlighted', '')
      await expect.element(subPopup()).toBeVisible()
      expect(active()).toBe(subTrigger().element())
      await userEvent.hover(item('Sub two'))
      await expect.element(item('Sub two')).toHaveAttribute('data-highlighted', '')
      await expect.element(subTrigger()).toHaveAttribute('data-highlighted', '')
      await userEvent.hover(item('After'))
      await expect.element(subPopup()).not.toBeInTheDocument()
      await expect.element(item('After')).toHaveAttribute('data-highlighted', '')
    })

    it('openOnHover=false requires a click', async () => {
      await renderMenu({ items: submenu('', ':open-on-hover="false"') })
      await userEvent.click(trigger())
      await userEvent.hover(subTrigger())
      await new Promise((r) => setTimeout(r, 200))
      expect(document.querySelector('[data-testid="sub-popup"]')).toBeNull()
      await userEvent.click(subTrigger())
      await expect.element(subPopup()).toBeVisible()
      await userEvent.hover(item('After'))
      await expect.element(subPopup()).not.toBeInTheDocument()
    })

    it('hovering a sibling item closes a pressed-open submenu with sibling-open', async () => {
      const onSubOpenChange = vi.fn()
      await renderMenu({
        items: submenu('@open-change="onSubOpenChange"', ':open-on-hover="false"'),
        setup: () => ({ onSubOpenChange }),
      })
      await userEvent.click(trigger())
      await userEvent.click(subTrigger())
      await expect.element(subPopup()).toBeVisible()
      await userEvent.hover(item('After'))
      await expect.element(subPopup()).not.toBeInTheDocument()
      expect(onSubOpenChange).toHaveBeenLastCalledWith(
        false,
        expect.objectContaining({ reason: 'sibling-open' }),
      )
    })

    it('item press inside a submenu closes the whole tree', async () => {
      const { onItemClick } = await renderMenu({ items: submenu() })
      await userEvent.click(trigger())
      await userEvent.click(subTrigger())
      await userEvent.click(item('Sub one'))
      expect(onItemClick).toHaveBeenCalledWith('sub')
      await expect.element(popup()).not.toBeInTheDocument()
      expect(document.querySelector('[data-testid="sub-popup"]')).toBeNull()
      await expect.poll(active).toBe(trigger().element())
    })

    it('pressing inside the submenu does not dismiss the parent; outside closes both', async () => {
      await renderMenu({ items: submenu() })
      await userEvent.click(trigger())
      await userEvent.click(subTrigger())
      await userEvent.click(subPopup(), { position: { x: 2, y: 2 } })
      await expect.element(popup()).toBeVisible()
      await expect.element(subPopup()).toBeVisible()
      await userEvent.click(page.getByTestId('outside'))
      await expect.element(popup()).not.toBeInTheDocument()
      expect(document.querySelector('[data-testid="sub-popup"]')).toBeNull()
    })

    it('a disabled submenu trigger does not open', async () => {
      await renderMenu({ items: submenu('', 'disabled') })
      await userEvent.click(trigger())
      await expect.element(subTrigger()).toHaveAttribute('data-disabled', '')
      await userEvent.click(subTrigger(), { force: true })
      await new Promise((r) => setTimeout(r, 150))
      expect(document.querySelector('[data-testid="sub-popup"]')).toBeNull()
    })

    it('supports a controlled submenu', async () => {
      const subOpen = ref(false)
      await renderMenu({
        root: 'default-open',
        items: submenu('v-model:open="subOpen"'),
        setup: () => ({ subOpen }),
      })
      subOpen.value = true
      await expect.element(subPopup()).toBeVisible()
      await userEvent.keyboard('{Escape}')
      expect(subOpen.value).toBe(false)
      await expect.element(subPopup()).not.toBeInTheDocument()
    })
  })

  describe('nesting with other layers', () => {
    it('Escape and outside press close the menu before the outer layer', async () => {
      await render({
        components: { ...components, TestPopup },
        template: `
          <button data-testid="outside">outside</button>
          <TestPopup name="outer" default-open>
            <MenuRoot default-open>
              <MenuTrigger>Open</MenuTrigger>
              <MenuPortal><MenuPositioner><MenuPopup data-testid="popup">
                <MenuItem>One</MenuItem>
              </MenuPopup></MenuPositioner></MenuPortal>
            </MenuRoot>
          </TestPopup>`,
      })
      await expect.element(page.getByTestId('outer-popup')).toBeInTheDocument()
      await userEvent.keyboard('{Escape}')
      await expect.element(popup()).not.toBeInTheDocument()
      await expect.element(page.getByTestId('outer-popup')).toBeInTheDocument()
      await userEvent.click(trigger())
      await expect.element(popup()).toBeVisible()
      await userEvent.click(page.getByTestId('outside'))
      await expect.element(popup()).not.toBeInTheDocument()
      await expect.element(page.getByTestId('outer-popup')).toBeInTheDocument()
    })
  })

  describe('Viewport', () => {
    it('wraps the popup content in a current container', async () => {
      await render({
        components: components,
        template: `<MenuRoot default-open><MenuTrigger>T</MenuTrigger><MenuPortal><MenuPositioner><MenuPopup><MenuViewport data-testid="viewport"><MenuItem>Body</MenuItem></MenuViewport></MenuPopup></MenuPositioner></MenuPortal></MenuRoot>`,
      })
      const viewport = page.getByTestId('viewport')
      await expect.element(viewport).toBeInTheDocument()
      expect(viewport.element().querySelector('[data-current]')?.textContent).toBe('Body')
    })

    it('throws outside Root', async () => {
      await expect(render(Menu.Viewport)).rejects.toThrow(/Menu.Root/)
    })
  })

  describe('detached triggers and handle', () => {
    it('types the root slot payload from the handle', () => {
      type Member = { name: string }
      type Root = typeof Menu.Root<Member>
      type Slots = NonNullable<ReturnType<Root>['__ctx']>['slots']
      type SlotState = Parameters<NonNullable<Slots['default']>>[0]
      expectTypeOf<SlotState['payload']>().toEqualTypeOf<Member | undefined>()
    })
    async function renderDetached(root = '', setup: () => Record<string, unknown> = () => ({})) {
      const handle = Menu.createHandle<{ items: string[] }>()
      const onOpenChange = vi.fn()
      const screen = await render({
        components,
        setup: () => ({ handle, onOpenChange, ...setup() }),
        template: `
          <MenuTrigger :handle="handle" id="file" :payload="{ items: ['New', 'Open'] }">File</MenuTrigger>
          <MenuTrigger :handle="handle" id="edit" :payload="{ items: ['Undo', 'Redo', 'Cut'] }">Edit</MenuTrigger>
          <MenuRoot :handle="handle" ${root} @open-change="onOpenChange" v-slot="{ payload }">
            <MenuPortal><MenuPositioner data-testid="positioner"><MenuPopup data-testid="popup">
              <MenuViewport data-testid="viewport">
                <MenuItem v-for="name in payload?.items ?? []" :key="name">{{ name }}</MenuItem>
              </MenuViewport>
            </MenuPopup></MenuPositioner></MenuPortal>
          </MenuRoot>`,
      })
      return { handle, onOpenChange, screen }
    }
    const file = () => page.getByRole('button', { name: 'File' })
    const edit = () => page.getByRole('button', { name: 'Edit' })

    it('opens from a trigger outside the Root and renders its payload', async () => {
      const { onOpenChange } = await renderDetached()
      await userEvent.click(file())
      await expect.element(item('New')).toBeVisible()
      expect(page.getByRole('menuitem').elements()).toHaveLength(2)
      await expect.element(file()).toHaveAttribute('aria-expanded', 'true')
      await expect.element(file()).toHaveAttribute('data-popup-open', '')
      await expect.element(edit()).toHaveAttribute('aria-expanded', 'false')
      expect(page.getByRole('menu').element().getAttribute('aria-labelledby')).toBe('file')
      expect(onOpenChange).toHaveBeenLastCalledWith(
        true,
        expect.objectContaining({ reason: 'trigger-press', trigger: file().element() }),
      )
    })

    it('switches to another trigger while open, moving the anchor and payload', async () => {
      const { onOpenChange } = await renderDetached()
      await userEvent.click(file())
      await expect.element(item('New')).toBeVisible()
      await userEvent.click(edit())
      await expect.element(item('Cut')).toBeVisible()
      await expect.element(popup()).toHaveAttribute('data-instant', 'trigger-change')
      await expect.element(edit()).toHaveAttribute('aria-expanded', 'true')
      await expect.element(file()).toHaveAttribute('aria-expanded', 'false')
      expect(onOpenChange).toHaveBeenLastCalledWith(
        true,
        expect.objectContaining({ trigger: edit().element() }),
      )
      const editRect = edit().element().getBoundingClientRect()
      await expect
        .poll(() =>
          Math.round(page.getByTestId('positioner').element().getBoundingClientRect().left),
        )
        .toBeGreaterThanOrEqual(Math.floor(editRect.left - 60))
      await userEvent.click(edit())
      await expect.element(popup()).not.toBeInTheDocument()
    })

    it('handle.open(id), handle.close() and handle.isOpen control the menu', async () => {
      const { handle } = await renderDetached()
      expect(handle.isOpen).toBe(false)
      handle.open('edit')
      await expect.element(item('Undo')).toBeVisible()
      expect(handle.isOpen).toBe(true)
      await expect.element(edit()).toHaveAttribute('aria-expanded', 'true')
      handle.close()
      await expect.element(popup()).not.toBeInTheDocument()
      expect(handle.isOpen).toBe(false)
    })

    it('supports v-model:trigger-id with controlled open', async () => {
      const open = ref(false)
      const triggerId = ref<string | null>('edit')
      await renderDetached('v-model:open="open" v-model:trigger-id="triggerId"', () => ({
        open,
        triggerId,
      }))
      open.value = true
      await expect.element(item('Undo')).toBeVisible()
      await userEvent.click(file())
      await expect.poll(() => triggerId.value).toBe('file')
      await expect.element(item('New')).toBeVisible()
    })

    it('defaultTriggerId anchors an initially open menu', async () => {
      await renderDetached('default-open default-trigger-id="edit"')
      await expect.element(item('Redo')).toBeVisible()
      await expect.element(edit()).toHaveAttribute('aria-expanded', 'true')
    })

    it('several triggers inside one Root each open the menu', async () => {
      await render({
        components,
        template: `
          <MenuRoot v-slot="{ payload }">
            <MenuTrigger :payload="'row'">Row actions</MenuTrigger>
            <MenuTrigger :payload="'quick'">Quick actions</MenuTrigger>
            <MenuPortal><MenuPositioner><MenuPopup data-testid="popup">
              <MenuItem>{{ payload }}</MenuItem>
            </MenuPopup></MenuPositioner></MenuPortal>
          </MenuRoot>`,
      })
      await userEvent.click(page.getByRole('button', { name: 'Quick actions' }))
      await expect.element(item('quick')).toBeVisible()
      await userEvent.keyboard('{Escape}')
      await expect.element(popup()).not.toBeInTheDocument()
      await expect
        .poll(() => document.activeElement)
        .toBe(page.getByRole('button', { name: 'Quick actions' }).element())
      await userEvent.click(page.getByRole('button', { name: 'Row actions' }))
      await expect.element(item('row')).toBeVisible()
    })

    it('a detached trigger works for a menu inside a Dialog', async () => {
      const handle = Menu.createHandle()
      await render({
        components: {
          ...components,
          DialogRoot: Dialog.Root,
          DialogPortal: Dialog.Portal,
          DialogPopup: Dialog.Popup,
        },
        setup: () => ({ handle }),
        template: `
          <DialogRoot default-open>
            <DialogPortal><DialogPopup data-testid="dialog">
              <MenuTrigger :handle="handle">Actions</MenuTrigger>
              <MenuRoot :handle="handle">
                <MenuPortal><MenuPositioner><MenuPopup data-testid="popup">
                  <MenuItem>Rename</MenuItem>
                </MenuPopup></MenuPositioner></MenuPortal>
              </MenuRoot>
            </DialogPopup></DialogPortal>
          </DialogRoot>`,
      })
      await userEvent.click(page.getByRole('button', { name: 'Actions' }))
      await expect.element(item('Rename')).toBeVisible()
      await userEvent.keyboard('{Escape}')
      await expect.element(popup()).not.toBeInTheDocument()
      await expect.element(page.getByTestId('dialog')).toBeInTheDocument()
      await userEvent.keyboard('{Escape}')
      await expect.element(page.getByTestId('dialog')).not.toBeInTheDocument()
    })
  })

  describe('events, actions and instant', () => {
    it('emits itemHighlighted for keyboard, pointer and close', async () => {
      const onItemHighlighted = vi.fn()
      await renderMenu({
        root: '@item-highlighted="onItemHighlighted"',
        items: `<MenuItem>Apple</MenuItem><MenuItem label="Cherry pie">Cherry</MenuItem>`,
        setup: () => ({ onItemHighlighted }),
      })
      trigger().element().focus()
      await userEvent.keyboard('{Enter}')
      await expect.poll(() => onItemHighlighted.mock.calls.length).toBeGreaterThan(0)
      await userEvent.keyboard('{ArrowDown}')
      await expect
        .poll(() => onItemHighlighted.mock.lastCall)
        .toEqual([
          item('Cherry').element(),
          expect.objectContaining({ reason: 'keyboard', label: 'Cherry pie' }),
        ])
      await userEvent.hover(item('Apple'))
      await expect
        .poll(() => onItemHighlighted.mock.lastCall)
        .toEqual([item('Apple').element(), expect.objectContaining({ reason: 'pointer' })])
      await userEvent.keyboard('{Escape}')
      await expect
        .poll(() => onItemHighlighted.mock.lastCall)
        .toEqual([undefined, expect.objectContaining({ reason: 'none', label: undefined })])
    })

    it('openChange details can be canceled', async () => {
      const onOpenChange = vi.fn((open: boolean, details: Menu.MenuOpenChangeDetails) => {
        if (open) details.cancel()
      })
      await render({
        components,
        setup: () => ({ onOpenChange }),
        template: `<MenuRoot @open-change="onOpenChange"><MenuTrigger>Open</MenuTrigger>
          <MenuPortal><MenuPositioner><MenuPopup data-testid="popup"><MenuItem>A</MenuItem></MenuPopup></MenuPositioner></MenuPortal></MenuRoot>`,
      })
      await userEvent.click(trigger())
      expect(onOpenChange).toHaveBeenCalledTimes(1)
      expect(onOpenChange.mock.calls[0][1].isCanceled).toBe(true)
      expect(document.querySelector('[data-testid="popup"]')).toBeNull()
      await expect.element(trigger()).toHaveAttribute('aria-expanded', 'false')
    })

    it('preventUnmountOnClose keeps the popup until the exposed unmount() runs', async () => {
      const root = ref<Menu.MenuRootActions | null>(null)
      const onOpenChange = vi.fn((open: boolean, details: Menu.MenuOpenChangeDetails) => {
        if (!open) details.preventUnmountOnClose()
      })
      const onOpenChangeComplete = vi.fn()
      await render({
        components,
        setup: () => ({ root, onOpenChange, onOpenChangeComplete }),
        template: `<MenuRoot ref="root" @open-change="onOpenChange" @open-change-complete="onOpenChangeComplete">
          <MenuTrigger>Open</MenuTrigger>
          <MenuPortal><MenuPositioner><MenuPopup data-testid="popup"><MenuItem>A</MenuItem></MenuPopup></MenuPositioner></MenuPortal></MenuRoot>`,
      })
      await userEvent.click(trigger())
      await expect.element(popup()).toBeVisible()
      root.value!.close()
      await expect.element(popup()).toHaveAttribute('data-closed', '')
      await new Promise((r) => setTimeout(r, 50))
      expect(document.querySelector('[data-testid="popup"]')).not.toBeNull()
      expect(onOpenChangeComplete).not.toHaveBeenCalledWith(false)
      root.value!.unmount()
      await expect.element(popup()).not.toBeInTheDocument()
      expect(onOpenChangeComplete).toHaveBeenLastCalledWith(false)
    })

    it('sets data-instant from the interaction and exposes it in the popup state', async () => {
      await renderMenu({
        portal: 'keep-mounted',
        popup: 'v-slot="{ instant }"',
        items: `<MenuItem>Apple</MenuItem><span data-testid="state">{{ instant }}</span>`,
      })
      await userEvent.click(trigger())
      await expect.element(popup()).toHaveAttribute('data-instant', 'click')
      await expect.element(page.getByTestId('state')).toHaveTextContent('click')
      await expect.element(page.getByTestId('positioner')).toHaveAttribute('data-instant', 'click')
      await userEvent.keyboard('{Escape}')
      await expect.element(popup()).toHaveAttribute('data-instant', 'dismiss')
      await expect.element(popup()).not.toBeVisible()
    })

    it('exposes anchorHidden and instant in the positioner state', async () => {
      await renderMenu({
        root: 'default-open',
        positioner: 'v-slot="{ anchorHidden, nested }"',
        items: `<span data-testid="state">{{ String(anchorHidden) }}-{{ String(nested) }}</span>`,
      })
      await expect.element(page.getByTestId('state')).toHaveTextContent('false-false')
    })

    it('checkbox and radio changes can be canceled', async () => {
      await renderMenu({
        root: 'default-open',
        items: `
          <MenuCheckboxItem @checked-change="(v, d) => d.cancel()">Bold</MenuCheckboxItem>
          <MenuRadioGroup default-value="a" @value-change="(v, d) => d.cancel()">
            <MenuRadioItem value="a">A</MenuRadioItem>
            <MenuRadioItem value="b">B</MenuRadioItem>
          </MenuRadioGroup>`,
      })
      await userEvent.click(page.getByRole('menuitemcheckbox', { name: 'Bold' }))
      await expect
        .element(page.getByRole('menuitemcheckbox', { name: 'Bold' }))
        .toHaveAttribute('aria-checked', 'false')
      await userEvent.click(page.getByRole('menuitemradio', { name: 'B' }))
      await expect
        .element(page.getByRole('menuitemradio', { name: 'A' }))
        .toHaveAttribute('aria-checked', 'true')
    })
    it('checkbox and radio change details carry a no-op preventUnmountOnClose', async () => {
      const seen: unknown[] = []
      const record = (_: unknown, d: Menu.MenuCheckboxItemChangeEventDetails) => {
        seen.push(typeof d.preventUnmountOnClose)
        d.preventUnmountOnClose()
      }
      await renderMenu({
        root: 'default-open',
        setup: () => ({ record }),
        items: `
          <MenuRadioGroup default-value="a" @value-change="record">
            <MenuRadioItem value="a">A</MenuRadioItem>
            <MenuRadioItem value="b">B</MenuRadioItem>
          </MenuRadioGroup>
          <MenuCheckboxItem close-on-click @checked-change="record">Bold</MenuCheckboxItem>`,
      })
      await userEvent.click(page.getByRole('menuitemradio', { name: 'B' }))
      await expect
        .element(page.getByRole('menuitemradio', { name: 'B' }))
        .toHaveAttribute('aria-checked', 'true')
      await userEvent.click(page.getByRole('menuitemcheckbox', { name: 'Bold' }))
      await expect.element(popup()).not.toBeInTheDocument()
      expect(seen).toEqual(['function', 'function'])
    })
    it('a touch-opened modal menu does not lock page scroll unless nearly full-width', async () => {
      await renderMenu()
      document.dispatchEvent(new PointerEvent('pointerdown', { pointerType: 'touch' }))
      ;(trigger().element() as HTMLElement).click()
      await expect.element(popup()).toBeVisible()
      await new Promise((r) => setTimeout(r, 30))
      expect(document.documentElement.hasAttribute('data-base-ui-scroll-locked')).toBe(false)
      await userEvent.keyboard('{Escape}')
      await expect.element(popup()).not.toBeInTheDocument()
      await userEvent.click(trigger())
      await expect
        .poll(() => document.documentElement.hasAttribute('data-base-ui-scroll-locked'))
        .toBe(true)
    })

    it('exposes Base UI state on arrow, indicator, backdrop and separator slots', async () => {
      await renderMenu({
        root: 'default-open',
        before: '',
        items: `
          <MenuArrow v-slot="{ uncentered }"><span data-testid="arrow">{{ String(uncentered) }}</span></MenuArrow>
          <MenuCheckboxItem default-checked>
            <MenuCheckboxItemIndicator v-slot="{ transitionStatus }">
              <span data-testid="indicator">{{ transitionStatus }}</span>
            </MenuCheckboxItemIndicator>
            Bold
          </MenuCheckboxItem>
          <MenuSeparator orientation="vertical" v-slot="{ orientation }"><span data-testid="sep">{{ orientation }}</span></MenuSeparator>`,
      })
      await expect.element(popup()).toBeVisible()
      const text = (id: string) =>
        popup().element().querySelector(`[data-testid="${id}"]`)?.textContent
      expect(text('arrow')).toMatch(/^(true|false)$/)
      expect(text('indicator')).toBe('idle')
      expect(text('sep')).toBe('vertical')
    })
  })

  describe('filtering', () => {
    async function renderFilter(
      provider = '',
      setup: () => Record<string, unknown> = () => ({}),
      items = `
        <MenuGroup data-testid="edit-group">
          <MenuGroupLabel>Edit</MenuGroupLabel>
          <MenuItem @click="onItemClick('rename')">Rename</MenuItem>
          <MenuItem label="Duplicate file">Copy</MenuItem>
        </MenuGroup>
        <MenuGroup data-testid="danger-group">
          <MenuItem>Délete</MenuItem>
        </MenuGroup>`,
    ) {
      const onItemClick = vi.fn()
      const onValueChange = vi.fn()
      await render({
        components,
        setup: () => ({ onItemClick, onValueChange, ...setup() }),
        template: `
          <MenuFilterProvider ${provider} @value-change="onValueChange">
            <MenuRoot>
              <MenuTrigger>Open</MenuTrigger>
              <MenuPortal><MenuPositioner><MenuPopup data-testid="popup">
                <MenuInput aria-label="Filter actions" />
                <MenuClear>Clear</MenuClear>
                <MenuEmpty data-testid="empty">No results.</MenuEmpty>
                <MenuList data-testid="list">${items}</MenuList>
              </MenuPopup></MenuPositioner></MenuPortal>
            </MenuRoot>
          </MenuFilterProvider>`,
      })
      return { onItemClick, onValueChange }
    }
    const input = () => page.getByRole('searchbox', { name: 'Filter actions' })
    const visibleItems = () =>
      page
        .getByRole('menuitem')
        .elements()
        .map((el) => el.textContent?.trim())

    it('renders dialog, searchbox and menu roles and focuses the input on click', async () => {
      await renderFilter()
      await userEvent.click(trigger())
      await expect.element(page.getByRole('dialog')).toBeVisible()
      await expect.element(page.getByRole('menu')).toBeVisible()
      await expect.poll(() => document.activeElement).toBe(input().element())
      await expect.element(input()).toHaveAttribute('data-highlighted', '')
      expect(input().element().getAttribute('aria-controls')).toBe(
        page.getByRole('menu').element().id,
      )
    })

    it('typing filters items by text or label, ignoring case and accents, and hides groups', async () => {
      const { onValueChange } = await renderFilter()
      await userEvent.click(trigger())
      await userEvent.type(input(), 'DUP')
      await expect.poll(visibleItems).toEqual(['Copy'])
      await expect.element(page.getByTestId('danger-group')).not.toBeVisible()
      expect(page.getByTestId('danger-group').element().hasAttribute('hidden')).toBe(true)
      expect(onValueChange).toHaveBeenLastCalledWith(
        'DUP',
        expect.objectContaining({ reason: 'input-change' }),
      )
      await userEvent.clear(input())
      await userEvent.type(input(), 'dele')
      await expect.poll(visibleItems).toEqual(['Délete'])
      await expect.element(page.getByTestId('edit-group')).not.toBeVisible()
    })

    it('shows Empty when nothing matches and Clear resets the query', async () => {
      const { onValueChange } = await renderFilter()
      await userEvent.click(trigger())
      expect(document.querySelector('button')?.textContent).not.toBe('Clear')
      await expect.element(page.getByTestId('empty')).toHaveTextContent('')
      await userEvent.type(input(), 'zzz')
      await expect.element(page.getByTestId('empty')).toHaveTextContent('No results.')
      await userEvent.click(page.getByRole('button', { name: 'Clear' }))
      expect(onValueChange).toHaveBeenLastCalledWith(
        '',
        expect.objectContaining({ reason: 'clear-press' }),
      )
      await expect.poll(visibleItems).toHaveLength(3)
      await expect.element(input()).toHaveValue('')
      await expect.poll(() => document.activeElement).toBe(input().element())
      await expect.element(page.getByRole('button', { name: 'Clear' })).not.toBeInTheDocument()
    })

    it('arrow keys move a virtual highlight; Enter activates; arrows return to the input', async () => {
      const { onItemClick } = await renderFilter()
      await userEvent.click(trigger())
      await userEvent.keyboard('{ArrowDown}')
      await expect.element(item('Rename')).toHaveAttribute('data-highlighted', '')
      expect(document.activeElement).toBe(input().element())
      expect(input().element().getAttribute('aria-activedescendant')).toBe(
        item('Rename').element().id,
      )
      await expect.element(input()).not.toHaveAttribute('data-highlighted')
      await userEvent.keyboard('{ArrowUp}')
      await expect.element(item('Rename')).not.toHaveAttribute('data-highlighted')
      expect(input().element().hasAttribute('aria-activedescendant')).toBe(false)
      await userEvent.keyboard('{ArrowDown}')
      await userEvent.keyboard('{Enter}')
      expect(onItemClick).toHaveBeenCalledWith('rename')
      await expect.element(popup()).not.toBeInTheDocument()
    })

    it('arrow keys scroll the highlighted item into a scrolling list', async () => {
      const names = Array.from({ length: 20 }, (_, i) => `Item ${i + 1}`)
      await renderFilter(
        '',
        () => ({ names }),
        `<MenuItem v-for="name in names" :key="name">{{ name }}</MenuItem>`,
      )
      await userEvent.click(trigger())
      const list = page.getByTestId('list').element() as HTMLElement
      list.style.cssText = 'display: block; max-height: 80px; overflow-y: auto'
      for (let i = 0; i < 12; i++) await userEvent.keyboard('{ArrowDown}')
      await expect.element(item('Item 12')).toHaveAttribute('data-highlighted', '')
      expect(document.activeElement).toBe(input().element())
      const itemBox = item('Item 12').element().getBoundingClientRect()
      const listBox = list.getBoundingClientRect()
      expect(list.scrollTop).toBeGreaterThan(0)
      expect(itemBox.bottom).toBeLessThanOrEqual(listBox.bottom + 1)
      expect(itemBox.top).toBeGreaterThanOrEqual(listBox.top - 1)
    })

    it('typeahead is disabled while the input has focus', async () => {
      await renderFilter()
      await userEvent.click(trigger())
      await userEvent.keyboard('c')
      await expect.element(input()).toHaveValue('c')
      expect(document.activeElement).toBe(input().element())
    })

    it('autoHighlight highlights the first match while the query is not empty', async () => {
      await renderFilter('auto-highlight')
      await userEvent.click(trigger())
      expect(
        page
          .getByRole('menuitem')
          .elements()
          .some((el) => el.hasAttribute('data-highlighted')),
      ).toBe(false)
      await userEvent.type(input(), 'e')
      await expect.element(item('Rename')).toHaveAttribute('data-highlighted', '')
      await userEvent.type(input(), 'l')
      await expect.element(item('Délete')).toHaveAttribute('data-highlighted', '')
      await userEvent.keyboard('{ArrowDown}')
      await expect.element(item('Délete')).toHaveAttribute('data-highlighted', '')
    })

    it('autoHighlight="always" highlights the first item with an empty query', async () => {
      await renderFilter('auto-highlight="always"')
      await userEvent.click(trigger())
      await expect.element(item('Rename')).toHaveAttribute('data-highlighted', '')
    })

    it('resets the query after the menu closes; supports v-model and custom filters', async () => {
      const query = ref('')
      const { startsWith } = Menu.useFilter()
      const { onValueChange } = await renderFilter(
        'v-model="query" :filter="(text, q) => startsWith(text, q)"',
        () => ({ query, startsWith }),
      )
      await userEvent.click(trigger())
      await userEvent.type(input(), 'du')
      await expect.poll(() => query.value).toBe('du')
      await expect.poll(visibleItems).toEqual(['Copy'])
      query.value = 're'
      await expect.poll(visibleItems).toEqual(['Rename'])
      await userEvent.keyboard('{Escape}')
      await expect.element(popup()).not.toBeInTheDocument()
      await expect.poll(() => query.value).toBe('')
      expect(onValueChange).toHaveBeenLastCalledWith(
        '',
        expect.objectContaining({ reason: 'popup-close' }),
      )
    })

    it('filter=null leaves filtering to the consumer', async () => {
      await renderFilter(':filter="null"')
      await userEvent.click(trigger())
      await userEvent.type(input(), 'zzz')
      await expect.poll(visibleItems).toHaveLength(3)
    })

    it('submenus filter only with their own provider', async () => {
      await render({
        components,
        template: `
          <MenuFilterProvider>
            <MenuRoot default-open>
              <MenuTrigger>Open</MenuTrigger>
              <MenuPortal><MenuPositioner><MenuPopup data-testid="popup">
                <MenuInput aria-label="Filter" />
                <MenuList>
                  <MenuItem>Alpha</MenuItem>
                  <MenuSubmenuRoot default-open>
                    <MenuSubmenuTrigger>More</MenuSubmenuTrigger>
                    <MenuPortal><MenuPositioner><MenuPopup data-testid="sub">
                      <MenuItem>Beta</MenuItem>
                    </MenuPopup></MenuPositioner></MenuPortal>
                  </MenuSubmenuRoot>
                </MenuList>
              </MenuPopup></MenuPositioner></MenuPortal>
            </MenuRoot>
          </MenuFilterProvider>`,
      })
      await expect.element(item('Beta')).toBeVisible()
      expect(page.getByTestId('sub').element().getAttribute('role')).toBe('menu')
      expect(page.getByTestId('popup').element().getAttribute('role')).toBe('dialog')
    })

    it('Input, Clear and Empty require a FilterProvider', async () => {
      for (const part of ['Input', 'Clear', 'Empty']) {
        await expect(
          render({
            components,
            template: `<MenuRoot default-open><MenuPortal><MenuPositioner><MenuPopup><Menu${part} /></MenuPopup></MenuPositioner></MenuPortal></MenuRoot>`,
          }),
        ).rejects.toThrow(/FilterProvider/)
      }
    })

    it('Escape inside a Dialog closes only the filtered menu', async () => {
      await render({
        components: {
          ...components,
          DialogRoot: Dialog.Root,
          DialogPortal: Dialog.Portal,
          DialogPopup: Dialog.Popup,
        },
        template: `
          <DialogRoot default-open>
            <DialogPortal><DialogPopup data-testid="dialog">
              <MenuFilterProvider>
                <MenuRoot>
                  <MenuTrigger>Open</MenuTrigger>
                  <MenuPortal><MenuPositioner><MenuPopup data-testid="popup">
                    <MenuInput aria-label="Filter" /><MenuList><MenuItem>One</MenuItem></MenuList>
                  </MenuPopup></MenuPositioner></MenuPortal>
                </MenuRoot>
              </MenuFilterProvider>
            </DialogPopup></DialogPortal>
          </DialogRoot>`,
      })
      await userEvent.click(trigger())
      await expect.poll(() => document.activeElement?.getAttribute('aria-label')).toBe('Filter')
      await userEvent.keyboard('o')
      await userEvent.keyboard('{Escape}')
      await expect.element(popup()).not.toBeInTheDocument()
      await expect.element(page.getByTestId('dialog')).toBeInTheDocument()
    })
  })

  describe('data attribute and CSS variable enums', () => {
    it('match the attributes the parts render', async () => {
      await renderMenu({
        root: 'default-open',
        items: `
          <MenuArrow data-testid="arrow" />
          <MenuItem>Plain</MenuItem>
          <MenuLinkItem href="#x">Link</MenuLinkItem>
          <MenuCheckboxItem default-checked disabled data-testid="check">
            <MenuCheckboxItemIndicator data-testid="check-ind" />Check
          </MenuCheckboxItem>
          <MenuRadioGroup default-value="a" disabled data-testid="radio-group">
            <MenuRadioItem value="a" data-testid="radio"><MenuRadioItemIndicator data-testid="radio-ind" />A</MenuRadioItem>
          </MenuRadioGroup>
          <MenuSeparator data-testid="sep" />
          <MenuSubmenuRoot>
            <MenuSubmenuTrigger data-testid="sub">More</MenuSubmenuTrigger>
          </MenuSubmenuRoot>`,
      })
      await expect.element(popup()).toBeVisible()
      const el = (id: string) => page.getByTestId(id).element()
      const has = (id: string, name: string) => el(id).hasAttribute(name)
      expect(trigger().element().hasAttribute(Menu.MenuTriggerDataAttributes.popupOpen)).toBe(true)
      expect(has('positioner', Menu.MenuPositionerDataAttributes.open)).toBe(true)
      expect(el('positioner').getAttribute(Menu.MenuPositionerDataAttributes.side)).toBe('bottom')
      expect(has('popup', Menu.MenuPopupDataAttributes.open)).toBe(true)
      expect(has('popup', Menu.MenuPopupDataAttributes.align)).toBe(true)
      expect(has('arrow', Menu.MenuArrowDataAttributes.side)).toBe(true)
      expect(has('check', Menu.MenuCheckboxItemDataAttributes.checked)).toBe(true)
      expect(has('check', Menu.MenuCheckboxItemDataAttributes.disabled)).toBe(true)
      expect(has('check-ind', Menu.MenuCheckboxItemIndicatorDataAttributes.checked)).toBe(true)
      expect(has('radio-group', Menu.MenuRadioGroupDataAttributes.disabled)).toBe(true)
      expect(has('radio', Menu.MenuRadioItemDataAttributes.checked)).toBe(true)
      expect(has('radio-ind', Menu.MenuRadioItemIndicatorDataAttributes.checked)).toBe(true)
      expect(el('sep').getAttribute(Menu.MenuSeparatorDataAttributes.orientation)).toBe(
        'horizontal',
      )

      await userEvent.hover(item('Plain'))
      await expect.element(item('Plain')).toHaveAttribute(Menu.MenuItemDataAttributes.highlighted)
      await userEvent.hover(item('Link'))
      await expect
        .element(item('Link'))
        .toHaveAttribute(Menu.MenuLinkItemDataAttributes.highlighted)
      await userEvent.click(page.getByTestId('sub'))
      await expect
        .element(page.getByTestId('sub'))
        .toHaveAttribute(Menu.MenuSubmenuTriggerDataAttributes.popupOpen)
    })

    it('expose Base UI names and values', () => {
      expect(Menu.MenuPopupDataAttributes).toEqual({
        open: 'data-open',
        closed: 'data-closed',
        nested: 'data-nested',
        startingStyle: 'data-starting-style',
        endingStyle: 'data-ending-style',
        side: 'data-side',
        align: 'data-align',
        instant: 'data-instant',
      })
      expect(Menu.MenuPositionerCssVariables.positionerHeight).toBe('--positioner-height')
      expect(Menu.MenuViewportCssVariables).toEqual({
        popupWidth: '--popup-width',
        popupHeight: '--popup-height',
      })
      expect(Menu.MenuViewportDataAttributes.activationDirection).toBe('data-activation-direction')
      expect(Menu.MenuBackdropDataAttributes.endingStyle).toBe('data-ending-style')
      expect(Menu.MenuInputDataAttributes.highlighted).toBe('data-highlighted')
      expect(Menu.MenuClearDataAttributes.disabled).toBe('data-disabled')
      expect(Menu.MenuTriggerDataAttributes.pressed).toBe('data-pressed')
    })
  })

  describe('public types', () => {
    it('exports the documented part state and event types', () => {
      const arrow: Menu.MenuArrowState = {
        open: true,
        side: 'top',
        align: 'center',
        uncentered: false,
      }
      const backdrop: Menu.MenuBackdropState = { open: true, transitionStatus: 'idle' }
      const indicator: Menu.MenuCheckboxItemIndicatorState & Menu.MenuRadioItemIndicatorState = {
        checked: true,
        disabled: false,
        highlighted: false,
        transitionStatus: 'idle',
      }
      const empty: Menu.MenuPortalState & Menu.MenuGroupState & Menu.MenuGroupLabelState = {}
      const separator: Menu.MenuSeparatorState = { orientation: 'vertical' }
      const radioGroup: Menu.MenuRadioGroupState = { value: 'a', disabled: false }
      const submenu: Menu.MenuSubmenuRootState = { open: false }
      const reasons: [
        Menu.MenuRootChangeEventReason,
        Menu.MenuSubmenuRootChangeEventReason,
        Menu.MenuCheckboxItemChangeEventReason,
        Menu.MenuRadioGroupChangeEventReason,
        Menu.MenuRootHighlightEventReason,
        Menu.MenuFilterProviderChangeEventReason,
        Menu.MenuRootOrientation,
      ] = [
        'escape-key',
        'sibling-open',
        'item-press',
        'item-press',
        'pointer',
        'input-clear',
        'vertical',
      ]
      const handle: Menu.Handle<{ id: number }> = Menu.createHandle<{ id: number }>()
      const details: [
        Partial<Menu.MenuRootChangeEventDetails>,
        Partial<Menu.MenuSubmenuRootChangeEventDetails>,
        Partial<Menu.MenuCheckboxItemChangeEventDetails>,
        Partial<Menu.MenuRadioGroupChangeEventDetails>,
        Partial<Menu.MenuRootHighlightEventDetails>,
        Partial<Menu.MenuFilterProviderChangeEventDetails>,
      ] = [{}, {}, {}, {}, {}, {}]
      expect([arrow, backdrop, indicator, empty, separator, radioGroup, submenu]).toHaveLength(7)
      expect(reasons).toHaveLength(7)
      expect(handle.isOpen).toBe(false)
      expect(details).toHaveLength(6)
    })

    it('popup slot state carries the resolved side and align', async () => {
      await renderMenu({
        root: 'default-open',
        popup: 'v-slot="{ side, align }"',
        items: `<span data-testid="placement">{{ side }} {{ align }}</span>`,
      })
      await expect.element(page.getByTestId('placement')).toHaveTextContent('bottom center')
    })
  })

  it('accepts closeParentOnEsc on Root without leaking it to the DOM', async () => {
    await render({
      components,
      template: `<MenuRoot close-parent-on-esc><MenuTrigger>Open</MenuTrigger></MenuRoot>`,
    })
    await expect.element(trigger()).toBeVisible()
    expect(trigger().element().hasAttribute('close-parent-on-esc')).toBe(false)
  })
})
