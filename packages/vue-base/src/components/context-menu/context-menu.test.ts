import { afterEach, describe, expect, expectTypeOf, it, vi } from 'vitest'
import { page, userEvent } from 'vitest/browser'
import { render } from 'vitest-browser-vue'
import { defineComponent, h, ref } from 'vue'
import { setPlatformOverride } from '../../internal/platform'
import * as ContextMenu from '.'

const components = Object.fromEntries(
  Object.entries(ContextMenu).map(([name, component]) => [`ContextMenu${name}`, component]),
)

async function renderContextMenu(
  options: { root?: string; items?: string; setup?: () => Record<string, unknown> } = {},
) {
  const onOpenChange = vi.fn()
  const onItemClick = vi.fn()
  await render({
    components,
    setup: () => ({ onOpenChange, onItemClick, ...options.setup?.() }),
    template: `
      <ContextMenuRoot ${options.root ?? ''} @open-change="onOpenChange">
        <ContextMenuTrigger
          data-testid="area"
          style="position: fixed; left: 0; top: 0; width: 300px; height: 300px"
        >
          Right click here
        </ContextMenuTrigger>
        <ContextMenuPortal>
          <ContextMenuPositioner data-testid="positioner">
            <ContextMenuPopup data-testid="popup">
              ${
                options.items ??
                `<ContextMenuItem @click="onItemClick">Copy</ContextMenuItem>
                 <ContextMenuItem>Paste</ContextMenuItem>`
              }
            </ContextMenuPopup>
          </ContextMenuPositioner>
        </ContextMenuPortal>
      </ContextMenuRoot>
      <button data-testid="outside" style="position: fixed; left: 320px; top: 10px">outside</button>`,
  })
  return { onOpenChange, onItemClick }
}

const area = () => page.getByTestId('area')
const popup = () => page.getByTestId('popup')
const item = (name: string) => page.getByRole('menuitem', { name })
const rect = (testId: string) => page.getByTestId(testId).element().getBoundingClientRect()
const wait = (ms: number) => new Promise((r) => setTimeout(r, ms))

function openWithContextmenu(x = 20, y = 20) {
  area()
    .element()
    .dispatchEvent(
      new MouseEvent('contextmenu', { bubbles: true, cancelable: true, clientX: x, clientY: y }),
    )
}

function releaseOver(name: string, button: number, point?: { x: number; y: number }) {
  const el = item(name).element()
  const box = el.getBoundingClientRect()
  const clientX = point?.x ?? box.left + box.width / 2
  const clientY = point?.y ?? box.top + box.height / 2
  el.dispatchEvent(new MouseEvent('mouseup', { bubbles: true, button, clientX, clientY }))
}

function touch(type: string, points: { x: number; y: number }[]) {
  const target = area().element()
  const touches = points.map(
    (p, i) => new Touch({ identifier: i, target, clientX: p.x, clientY: p.y }),
  )
  target.dispatchEvent(
    new TouchEvent(type, { bubbles: true, cancelable: true, touches, changedTouches: touches }),
  )
}

describe('ContextMenu', () => {
  afterEach(() => setPlatformOverride(null))

  it('opens at the pointer position on right click', async () => {
    const { onOpenChange } = await renderContextMenu()
    await userEvent.click(area(), { button: 'right', position: { x: 120, y: 80 } })
    await expect.element(page.getByRole('menu')).toBeVisible()
    expect(onOpenChange).toHaveBeenLastCalledWith(
      true,
      expect.objectContaining({ reason: 'trigger-press' }),
    )
    // Root context menus default to sideOffset -5 (alignOffset 2 is clamped by limitShift).
    await expect.poll(() => Math.round(rect('positioner').left)).toBe(120)
    expect(Math.round(rect('positioner').top)).toBe(75)
    await expect.element(page.getByTestId('positioner')).toHaveAttribute('data-side', 'bottom')
    await expect.element(page.getByTestId('positioner')).toHaveAttribute('data-align', 'start')
    await expect.element(area()).toHaveAttribute('data-popup-open', '')
    await expect.poll(() => document.activeElement).toBe(popup().element())
    expect(popup().element().hasAttribute('aria-labelledby')).toBe(false)
  })

  it('moves to the new position on another right click', async () => {
    await renderContextMenu()
    await userEvent.click(area(), { button: 'right', position: { x: 50, y: 50 } })
    await expect.poll(() => Math.round(rect('positioner').left)).toBe(50)
    await userEvent.click(area(), { button: 'right', position: { x: 200, y: 150 } })
    await expect.poll(() => Math.round(rect('positioner').left)).toBe(200)
    expect(Math.round(rect('positioner').top)).toBe(145)
    await expect.element(popup()).toBeVisible()
  })

  it('closes on item press, Escape and outside press', async () => {
    const { onOpenChange, onItemClick } = await renderContextMenu()
    await userEvent.click(area(), { button: 'right', position: { x: 10, y: 10 } })
    await userEvent.click(item('Copy'))
    expect(onItemClick).toHaveBeenCalledTimes(1)
    await expect.element(popup()).not.toBeInTheDocument()
    expect(onOpenChange).toHaveBeenLastCalledWith(
      false,
      expect.objectContaining({ reason: 'item-press' }),
    )

    await userEvent.click(area(), { button: 'right', position: { x: 10, y: 10 } })
    await userEvent.keyboard('{Escape}')
    await expect.element(popup()).not.toBeInTheDocument()

    await userEvent.click(area(), { button: 'right', position: { x: 10, y: 10 } })
    await userEvent.click(page.getByTestId('outside'))
    await expect.element(popup()).not.toBeInTheDocument()
    expect(onOpenChange).toHaveBeenLastCalledWith(
      false,
      expect.objectContaining({ reason: 'outside-press' }),
    )
  })

  it('releasing a held right press outside the menu closes with cancel-open', async () => {
    const { onOpenChange } = await renderContextMenu()
    const el = area().element()
    el.dispatchEvent(
      new MouseEvent('contextmenu', { bubbles: true, cancelable: true, clientX: 20, clientY: 20 }),
    )
    await expect.element(popup()).toBeVisible()
    await new Promise((r) => setTimeout(r, 550))
    el.dispatchEvent(new MouseEvent('mouseup', { bubbles: true, button: 2, clientX: 250 }))
    await expect.element(popup()).not.toBeInTheDocument()
    expect(onOpenChange).toHaveBeenLastCalledWith(
      false,
      expect.objectContaining({ reason: 'cancel-open', event: expect.any(MouseEvent) }),
    )
  })

  it('a quick release after opening keeps the menu open', async () => {
    await renderContextMenu()
    const el = area().element()
    el.dispatchEvent(
      new MouseEvent('contextmenu', { bubbles: true, cancelable: true, clientX: 20, clientY: 20 }),
    )
    await expect.element(popup()).toBeVisible()
    el.dispatchEvent(new MouseEvent('mouseup', { bubbles: true, button: 2, clientX: 250 }))
    await new Promise((r) => setTimeout(r, 50))
    await expect.element(popup()).toBeVisible()
  })

  it('a left click on the trigger area closes it', async () => {
    await renderContextMenu()
    await userEvent.click(area(), { button: 'right', position: { x: 10, y: 10 } })
    await expect.element(popup()).toBeVisible()
    await userEvent.click(area(), { position: { x: 280, y: 280 } })
    await expect.element(popup()).not.toBeInTheDocument()
  })

  it('supports keyboard navigation and typeahead', async () => {
    await renderContextMenu()
    await userEvent.click(area(), { button: 'right', position: { x: 10, y: 10 } })
    await expect.poll(() => document.activeElement).toBe(popup().element())
    await userEvent.keyboard('{ArrowDown}')
    await expect.element(item('Copy')).toHaveAttribute('data-highlighted', '')
    await userEvent.keyboard('p')
    expect(document.activeElement).toBe(item('Paste').element())
    await userEvent.keyboard('{ArrowDown}')
    expect(document.activeElement).toBe(item('Copy').element())
  })

  it('supports v-model:open and disabled', async () => {
    const open = ref(false)
    const disabled = ref(true)
    await renderContextMenu({
      root: 'v-model:open="open" :disabled="disabled"',
      setup: () => ({ open, disabled }),
    })
    await userEvent.click(area(), { button: 'right', position: { x: 10, y: 10 } })
    await new Promise((r) => setTimeout(r, 30))
    expect(open.value).toBe(false)
    expect(document.querySelector('[data-testid="popup"]')).toBeNull()
    disabled.value = false
    await userEvent.click(area(), { button: 'right', position: { x: 10, y: 10 } })
    expect(open.value).toBe(true)
    await expect.element(popup()).toBeVisible()
    open.value = false
    await expect.element(popup()).not.toBeInTheDocument()
  })

  it('checkbox and radio change details include preventUnmountOnClose', () => {
    expectTypeOf<
      ContextMenu.ContextMenuCheckboxItemChangeEventDetails['preventUnmountOnClose']
    >().toEqualTypeOf<() => void>()
    expectTypeOf<
      ContextMenu.ContextMenuRadioGroupChangeEventDetails['preventUnmountOnClose']
    >().toEqualTypeOf<() => void>()
  })

  it('reuses Menu parts: checkbox items and submenus', async () => {
    await renderContextMenu({
      items: `
        <ContextMenuCheckboxItem>Wrap</ContextMenuCheckboxItem>
        <ContextMenuSubmenuRoot>
          <ContextMenuSubmenuTrigger>Share</ContextMenuSubmenuTrigger>
          <ContextMenuPortal>
            <ContextMenuPositioner>
              <ContextMenuPopup data-testid="sub-popup">
                <ContextMenuItem>Email</ContextMenuItem>
              </ContextMenuPopup>
            </ContextMenuPositioner>
          </ContextMenuPortal>
        </ContextMenuSubmenuRoot>`,
    })
    await userEvent.click(area(), { button: 'right', position: { x: 10, y: 10 } })
    const wrap = page.getByRole('menuitemcheckbox', { name: 'Wrap' })
    await userEvent.click(wrap)
    await expect.element(wrap).toHaveAttribute('aria-checked', 'true')
    await userEvent.hover(item('Share'))
    await expect.element(page.getByTestId('sub-popup')).toBeVisible()
    await userEvent.click(item('Email'))
    await expect.element(popup()).not.toBeInTheDocument()
  })

  it('emits itemHighlighted and supports cancelable openChange details', async () => {
    const onItemHighlighted = vi.fn()
    const cancelNext = ref(true)
    await renderContextMenu({
      root: '@item-highlighted="onItemHighlighted" @open-change="(o, d) => { if (o && cancelNext) d.cancel() }"',
      setup: () => ({ onItemHighlighted, cancelNext }),
    })
    await userEvent.click(area(), { button: 'right', position: { x: 40, y: 40 } })
    expect(document.querySelector('[data-testid="popup"]')).toBeNull()
    cancelNext.value = false
    await userEvent.click(area(), { button: 'right', position: { x: 40, y: 40 } })
    await expect.element(popup()).toBeVisible()
    await userEvent.keyboard('{ArrowDown}')
    await expect
      .poll(() => onItemHighlighted.mock.lastCall)
      .toEqual([
        item('Copy').element(),
        expect.objectContaining({ reason: 'keyboard', label: 'Copy' }),
      ])
    await userEvent.hover(item('Paste'))
    await expect.poll(() => onItemHighlighted.mock.lastCall?.[1].reason).toBe('pointer')
  })

  it('exposes close() and unmount() actions', async () => {
    const root = ref<{ close: () => void; unmount: () => void } | null>(null)
    await renderContextMenu({
      root: 'ref="root" @open-change="(o, d) => { if (!o) d.preventUnmountOnClose() }"',
      setup: () => ({ root }),
    })
    await userEvent.click(area(), { button: 'right', position: { x: 40, y: 40 } })
    await expect.element(popup()).toBeVisible()
    root.value!.close()
    await expect.element(popup()).toHaveAttribute('data-closed', '')
    await new Promise((r) => setTimeout(r, 50))
    expect(document.querySelector('[data-testid="popup"]')).not.toBeNull()
    root.value!.unmount()
    await expect.element(popup()).not.toBeInTheDocument()
  })

  it('an explicit side drops the pointer offsets', async () => {
    await render({
      components,
      template: `
        <ContextMenuRoot>
          <ContextMenuTrigger data-testid="area" style="position: fixed; left: 0; top: 0; width: 300px; height: 300px">Area</ContextMenuTrigger>
          <ContextMenuPortal><ContextMenuPositioner side="bottom" data-testid="positioner">
            <ContextMenuPopup><ContextMenuItem>Copy</ContextMenuItem></ContextMenuPopup>
          </ContextMenuPositioner></ContextMenuPortal>
        </ContextMenuRoot>`,
    })
    await userEvent.click(area(), { button: 'right', position: { x: 60, y: 70 } })
    await expect.poll(() => Math.round(rect('positioner').top)).toBe(70)
  })

  it('exports the documented data attribute enums, matching rendered attributes', async () => {
    await renderContextMenu({
      items: `<ContextMenuArrow data-testid="arrow" /><ContextMenuSeparator data-testid="sep" />
        <ContextMenuItem>Copy</ContextMenuItem>`,
    })
    await userEvent.click(area(), { button: 'right', position: { x: 40, y: 40 } })
    await expect.element(popup()).toBeVisible()
    expect(
      area().element().hasAttribute(ContextMenu.ContextMenuTriggerDataAttributes.pressed),
    ).toBe(true)
    expect(ContextMenu.ContextMenuTriggerDataAttributes).toEqual({
      popupOpen: 'data-popup-open',
      pressed: 'data-pressed',
    })
    const positioner = page.getByTestId('positioner').element()
    expect(positioner.hasAttribute(ContextMenu.ContextMenuPositionerDataAttributes.open)).toBe(true)
    expect(popup().element().hasAttribute(ContextMenu.ContextMenuPopupDataAttributes.open)).toBe(
      true,
    )
    const arrow = page.getByTestId('arrow').element()
    expect(arrow.hasAttribute(ContextMenu.ContextMenuArrowDataAttributes.side)).toBe(true)
    expect(
      page
        .getByTestId('sep')
        .element()
        .getAttribute(ContextMenu.ContextMenuSeparatorDataAttributes.orientation),
    ).toBe('horizontal')
    expect(ContextMenu.ContextMenuPositionerCssVariables.anchorWidth).toBe('--anchor-width')
    expect(ContextMenu.ContextMenuBackdropDataAttributes.startingStyle).toBe('data-starting-style')
    expect(ContextMenu.ContextMenuItemDataAttributes.highlighted).toBe('data-highlighted')
    expect(ContextMenu.ContextMenuLinkItemDataAttributes.highlighted).toBe('data-highlighted')
    expect(ContextMenu.ContextMenuCheckboxItemDataAttributes.checked).toBe('data-checked')
    expect(ContextMenu.ContextMenuCheckboxItemIndicatorDataAttributes.endingStyle).toBe(
      'data-ending-style',
    )
    expect(ContextMenu.ContextMenuRadioGroupDataAttributes.disabled).toBe('data-disabled')
    expect(ContextMenu.ContextMenuRadioItemDataAttributes.unchecked).toBe('data-unchecked')
    expect(ContextMenu.ContextMenuRadioItemIndicatorDataAttributes.checked).toBe('data-checked')
    expect(ContextMenu.ContextMenuSubmenuTriggerDataAttributes.popupOpen).toBe('data-popup-open')
  })

  it('exports the documented part types and only the documented parts', () => {
    const root: ContextMenu.ContextMenuRootState = { open: false }
    const reason: ContextMenu.ContextMenuRootChangeEventReason = 'trigger-press'
    const details: Partial<ContextMenu.ContextMenuRootChangeEventDetails> = {}
    const arrow: ContextMenu.ContextMenuArrowState = {
      open: true,
      side: 'bottom',
      align: 'start',
      uncentered: false,
    }
    const states: [
      ContextMenu.ContextMenuPortalState,
      ContextMenu.ContextMenuGroupState,
      ContextMenu.ContextMenuGroupLabelState,
    ] = [{}, {}, {}]
    const indicator: ContextMenu.ContextMenuCheckboxItemIndicatorState &
      ContextMenu.ContextMenuRadioItemIndicatorState = {
      checked: false,
      disabled: false,
      highlighted: false,
      transitionStatus: 'idle',
    }
    const props: [
      ContextMenu.ContextMenuBackdropProps,
      ContextMenu.ContextMenuPositionerProps,
      ContextMenu.ContextMenuPopupProps,
      ContextMenu.ContextMenuItemProps,
      ContextMenu.ContextMenuLinkItemProps,
      ContextMenu.ContextMenuCheckboxItemProps,
      ContextMenu.ContextMenuRadioGroupProps,
      ContextMenu.ContextMenuRadioItemProps,
      ContextMenu.ContextMenuSubmenuRootProps,
      ContextMenu.ContextMenuSubmenuTriggerProps,
      ContextMenu.ContextMenuSeparatorProps,
    ] = [{}, {}, {}, {}, {}, {}, {}, { value: 1 }, {}, {}, {}]
    expect([root, reason, details, arrow, states, indicator, props]).toHaveLength(7)
    expect('Viewport' in ContextMenu).toBe(false)
  })

  it('uses fixed positioning for the whole tree regardless of positionMethod', async () => {
    await render({
      components,
      template: `
        <ContextMenuRoot>
          <ContextMenuTrigger data-testid="area" style="width: 200px; height: 200px">
            Area
          </ContextMenuTrigger>
          <ContextMenuPortal>
            <ContextMenuPositioner data-testid="positioner" position-method="absolute">
              <ContextMenuPopup>
                <ContextMenuSubmenuRoot>
                  <ContextMenuSubmenuTrigger>More</ContextMenuSubmenuTrigger>
                  <ContextMenuPortal>
                    <ContextMenuPositioner data-testid="sub-positioner" position-method="absolute">
                      <ContextMenuPopup><ContextMenuItem>Nested</ContextMenuItem></ContextMenuPopup>
                    </ContextMenuPositioner>
                  </ContextMenuPortal>
                </ContextMenuSubmenuRoot>
              </ContextMenuPopup>
            </ContextMenuPositioner>
          </ContextMenuPortal>
        </ContextMenuRoot>`,
    })
    await userEvent.click(area(), { button: 'right', position: { x: 20, y: 20 } })
    await expect.element(page.getByTestId('positioner')).toBeVisible()
    expect(page.getByTestId('positioner').element()).toHaveStyle({ position: 'fixed' })
    await userEvent.click(item('More'))
    await expect.element(page.getByTestId('sub-positioner')).toBeVisible()
    expect(page.getByTestId('sub-positioner').element()).toHaveStyle({ position: 'fixed' })
  })

  it('activates an item when the right button is released over it (macOS drag-release)', async () => {
    setPlatformOverride({ mac: true })
    const { onOpenChange, onItemClick } = await renderContextMenu()
    openWithContextmenu()
    await expect.element(popup()).toBeVisible()
    releaseOver('Copy', 2)
    expect(onItemClick).toHaveBeenCalledTimes(1)
    await expect.element(popup()).not.toBeInTheDocument()
    expect(onOpenChange).toHaveBeenLastCalledWith(
      false,
      expect.objectContaining({ reason: 'item-press' }),
    )
  })

  it('ignores a release at the opening point, a left-button release and non-macOS right releases', async () => {
    setPlatformOverride({ mac: true })
    const { onItemClick } = await renderContextMenu()
    openWithContextmenu(20, 20)
    await expect.element(popup()).toBeVisible()
    releaseOver('Copy', 2, { x: 21, y: 19 })
    releaseOver('Copy', 2)
    expect(onItemClick).not.toHaveBeenCalled()

    openWithContextmenu(20, 20)
    releaseOver('Copy', 0)
    expect(onItemClick).not.toHaveBeenCalled()

    setPlatformOverride({ mac: false })
    openWithContextmenu(20, 20)
    releaseOver('Copy', 2)
    expect(onItemClick).not.toHaveBeenCalled()
    await expect.element(popup()).toBeVisible()
  })

  it('anchors a touch long press to a 10px rect and ignores a later right release', async () => {
    setPlatformOverride({ mac: true })
    const { onOpenChange, onItemClick } = await renderContextMenu()
    touch('touchstart', [{ x: 100, y: 100 }])
    await wait(550)
    await expect.element(popup()).toBeVisible()
    expect(onOpenChange).toHaveBeenLastCalledWith(
      true,
      expect.objectContaining({ reason: 'trigger-press', event: expect.any(TouchEvent) }),
    )
    await expect.poll(() => Math.round(rect('positioner').top)).toBe(105)
    touch('touchend', [])
    releaseOver('Copy', 2)
    expect(onItemClick).not.toHaveBeenCalled()
  })

  it('cancels a long press on multi-touch or movement beyond 10px and stops touchstart propagation', async () => {
    const onParentTouchstart = vi.fn()
    document.addEventListener('touchstart', onParentTouchstart)
    try {
      await renderContextMenu()
      touch('touchstart', [
        { x: 50, y: 50 },
        { x: 80, y: 80 },
      ])
      await wait(550)
      expect(document.querySelector('[data-testid="popup"]')).toBeNull()

      touch('touchstart', [{ x: 50, y: 50 }])
      expect(onParentTouchstart).toHaveBeenCalledTimes(1)
      touch('touchmove', [
        { x: 50, y: 50 },
        { x: 60, y: 60 },
      ])
      await wait(550)
      expect(document.querySelector('[data-testid="popup"]')).toBeNull()

      touch('touchstart', [{ x: 50, y: 50 }])
      touch('touchmove', [{ x: 50, y: 61 }])
      await wait(550)
      expect(document.querySelector('[data-testid="popup"]')).toBeNull()

      touch('touchstart', [{ x: 50, y: 50 }])
      touch('touchmove', [{ x: 58, y: 58 }])
      await wait(550)
      await expect.element(popup()).toBeVisible()
    } finally {
      document.removeEventListener('touchstart', onParentTouchstart)
    }
  })

  it('disables the iOS touch callout on the trigger', async () => {
    let style: unknown
    const Probe = defineComponent({
      inheritAttrs: false,
      setup(_, { attrs, slots }) {
        return () => {
          style = attrs.style
          return h('div', slots.default?.())
        }
      },
    })
    await render({
      components,
      setup: () => ({ Probe }),
      template: `<ContextMenuRoot><ContextMenuTrigger :as="Probe" style="color: red">Area</ContextMenuTrigger></ContextMenuRoot>`,
    })
    expect(style).toEqual({ WebkitTouchCallout: 'none', color: 'red' })
  })
})
