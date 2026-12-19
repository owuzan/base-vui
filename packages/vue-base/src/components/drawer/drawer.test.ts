import { beforeAll, describe, expect, it, vi } from 'vitest'
import { page, userEvent } from 'vitest/browser'
import { render } from 'vitest-browser-vue'
import { nextTick, ref } from 'vue'
import * as Drawer from '.'

const components = {
  DrawerProvider: Drawer.Provider,
  DrawerIndent: Drawer.Indent,
  DrawerIndentBackground: Drawer.IndentBackground,
  DrawerRoot: Drawer.Root,
  DrawerTrigger: Drawer.Trigger,
  DrawerSwipeArea: Drawer.SwipeArea,
  DrawerPortal: Drawer.Portal,
  DrawerBackdrop: Drawer.Backdrop,
  DrawerViewport: Drawer.Viewport,
  DrawerPopup: Drawer.Popup,
  DrawerContent: Drawer.Content,
  DrawerTitle: Drawer.Title,
  DrawerDescription: Drawer.Description,
  DrawerClose: Drawer.Close,
  DrawerVirtualKeyboardProvider: Drawer.VirtualKeyboardProvider,
}

beforeAll(() => {
  const style = document.createElement('style')
  style.textContent = `
    .drawer-popup { position: fixed; bottom: 0; left: 0; width: 300px; height: 400px; }
    .swipe-area { position: fixed; bottom: 0; left: 0; width: 300px; height: 40px; }`
  document.head.appendChild(style)
})

function pointer(type: string, target: EventTarget, x: number, y: number, pointerType = 'touch') {
  target.dispatchEvent(
    new PointerEvent(type, {
      bubbles: true,
      cancelable: true,
      clientX: x,
      clientY: y,
      pointerId: 7,
      pointerType,
      button: 0,
      isPrimary: true,
    }),
  )
}

async function drag(el: Element, dy: number, options: { release?: boolean; type?: string } = {}) {
  const { release = true, type = 'touch' } = options
  pointer('pointerdown', el, 100, 500, type)
  const steps = 5
  for (let i = 1; i <= steps; i++) {
    pointer('pointermove', el, 100, 500 + (dy * i) / steps, type)
    await new Promise((resolve) => setTimeout(resolve, 16))
  }
  if (release) pointer('pointerup', el, 100, 500 + dy, type)
  await nextTick()
}

function touch(type: string, target: Element, x: number, y: number) {
  const point = new Touch({ identifier: 1, target, clientX: x, clientY: y })
  const active = type === 'touchend' || type === 'touchcancel' ? [] : [point]
  target.dispatchEvent(
    new TouchEvent(type, {
      bubbles: true,
      cancelable: true,
      touches: active,
      targetTouches: active,
      changedTouches: [point],
    }),
  )
}

const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms))

const swipeAreaDrawer = (extra = '') => `
  <DrawerRoot ${extra}>
    <DrawerSwipeArea class="swipe-area" data-testid="area" />
    <DrawerPortal>
      <DrawerBackdrop data-testid="backdrop" />
      <DrawerPopup class="drawer-popup" data-testid="popup">x</DrawerPopup>
    </DrawerPortal>
  </DrawerRoot>`

const drawer = (extra = '', popup = '') => `
  <DrawerRoot ${extra}>
    <DrawerTrigger>Open</DrawerTrigger>
    <DrawerPortal>
      <DrawerBackdrop data-testid="backdrop" />
      <DrawerViewport data-testid="viewport">
        <DrawerPopup class="drawer-popup" data-testid="popup" ${popup}>
          <DrawerContent data-testid="content">
            <DrawerTitle>Title</DrawerTitle>
            <DrawerDescription>Desc</DrawerDescription>
            <DrawerClose>Close</DrawerClose>
          </DrawerContent>
        </DrawerPopup>
      </DrawerViewport>
    </DrawerPortal>
  </DrawerRoot>`

describe('Drawer', () => {
  it('opens and closes like a dialog with drawer data attributes', async () => {
    const onOpenChange = vi.fn()
    await render({
      components,
      setup: () => ({ onOpenChange }),
      template: drawer('@open-change="onOpenChange"'),
    })
    await userEvent.click(page.getByRole('button', { name: 'Open' }))
    const popup = page.getByRole('dialog', { name: 'Title' })
    await expect.element(popup).toHaveAttribute('aria-modal', 'true')
    await expect.element(popup).toHaveAttribute('data-swipe-direction', 'down')
    await expect.element(popup).not.toHaveAttribute('data-expanded')
    await expect.element(popup).toHaveAttribute('data-open', '')
    await expect.element(page.getByTestId('viewport')).toHaveAttribute('data-open', '')
    expect(popup.element().style.getPropertyValue('--drawer-height')).toBe('')
    await userEvent.click(page.getByText('Close'))
    await expect.element(page.getByTestId('popup')).not.toBeInTheDocument()
    expect(onOpenChange).toHaveBeenLastCalledWith(
      false,
      expect.objectContaining({ reason: 'close-press' }),
    )
  })

  it('tracks swipe movement and dismisses past the threshold', async () => {
    const onOpenChange = vi.fn()
    await render({
      components,
      setup: () => ({ onOpenChange }),
      template: drawer('default-open @open-change="onOpenChange"'),
    })
    const popup = page.getByTestId('popup')
    await expect.element(popup).toBeVisible()
    await drag(popup.element(), 100, { release: false })
    await expect.element(popup).toHaveAttribute('data-swiping', '')
    expect(popup.element().style.getPropertyValue('--drawer-swipe-movement-y')).toBe('100px')
    expect(
      Number(
        page.getByTestId('backdrop').element().style.getPropertyValue('--drawer-swipe-progress'),
      ),
    ).toBeCloseTo(0.25)
    await new Promise((resolve) => setTimeout(resolve, 150))
    pointer('pointerup', popup.element(), 100, 600)
    await expect.element(popup).not.toHaveAttribute('data-swiping')
    await expect.element(popup).toBeVisible()
    expect(popup.element().style.getPropertyValue('--drawer-swipe-movement-y')).toBe('0px')
    expect(onOpenChange).not.toHaveBeenCalled()

    await drag(popup.element(), 300)
    await expect.element(page.getByTestId('popup')).not.toBeInTheDocument()
    expect(onOpenChange).toHaveBeenLastCalledWith(
      false,
      expect.objectContaining({ reason: 'swipe' }),
    )
  })

  it('ignores swipes against the dismiss direction and on ignored elements', async () => {
    await render({
      components,
      template: `
        <DrawerRoot default-open swipe-direction="right">
          <DrawerPortal><DrawerPopup class="drawer-popup" data-testid="popup">
            <div data-base-ui-swipe-ignore data-testid="ignore">x</div>
          </DrawerPopup></DrawerPortal>
        </DrawerRoot>`,
    })
    const popup = page.getByTestId('popup')
    await expect.element(popup).toHaveAttribute('data-swipe-direction', 'right')
    await drag(popup.element(), 300)
    await expect.element(popup).toBeVisible()
    await drag(page.getByTestId('ignore').element(), 300)
    await expect.element(popup).toBeVisible()
  })

  it('lets mouse users select text in Content without swiping', async () => {
    await render({ components, template: drawer('default-open') })
    await drag(page.getByTestId('content').element(), 300, { type: 'mouse' })
    await expect.element(page.getByTestId('popup')).toBeVisible()
    await drag(page.getByTestId('content').element(), 300)
    await expect.element(page.getByTestId('popup')).not.toBeInTheDocument()
  })

  it('snaps between snap points and dismisses below the smallest', async () => {
    const snap = ref<number | string | null>(200)
    const onSnapPointChange = vi.fn()
    await render({
      components,
      setup: () => ({ snap, onSnapPointChange }),
      template: drawer(
        `default-open :snap-points="[200, '400px']" v-model:snap-point="snap" @snap-point-change="onSnapPointChange"`,
      ),
    })
    const popup = page.getByTestId('popup')
    await expect
      .poll(() => popup.element().style.getPropertyValue('--drawer-snap-point-offset'))
      .toBe('200px')
    await expect.element(popup).not.toHaveAttribute('data-expanded')
    await drag(popup.element(), -200)
    await expect.poll(() => snap.value).toBe('400px')
    expect(onSnapPointChange).toHaveBeenCalledWith(
      '400px',
      expect.objectContaining({ reason: 'swipe' }),
    )
    await expect.element(popup).not.toHaveAttribute('data-expanded')
    snap.value = 200
    await drag(popup.element(), 150)
    await expect.element(page.getByTestId('popup')).not.toBeInTheDocument()
  })

  it('opens from a swipe area', async () => {
    await render({
      components,
      template: `
        <DrawerRoot>
          <DrawerSwipeArea class="swipe-area" data-testid="area" />
          <DrawerPortal><DrawerPopup class="drawer-popup" data-testid="popup">x</DrawerPopup></DrawerPortal>
        </DrawerRoot>`,
    })
    const area = page.getByTestId('area')
    await expect.element(area).toHaveAttribute('data-swipe-direction', 'up')
    await expect.element(area).toHaveAttribute('data-closed', '')
    await drag(area.element(), -60, { type: 'mouse' })
    await expect.element(page.getByTestId('popup')).toBeVisible()
    await expect.element(area).toHaveAttribute('data-open', '')
  })

  it('activates Indent and IndentBackground while a drawer is open', async () => {
    await render({
      components,
      template: `
        <DrawerProvider>
          <DrawerIndentBackground data-testid="bg" />
          <DrawerIndent data-testid="indent">${drawer()}</DrawerIndent>
        </DrawerProvider>`,
    })
    await expect.element(page.getByTestId('indent')).not.toHaveAttribute('data-active')
    await userEvent.click(page.getByRole('button', { name: 'Open' }))
    await expect.element(page.getByTestId('indent')).toHaveAttribute('data-active', '')
    await expect.element(page.getByTestId('bg')).toHaveAttribute('data-active', '')
    await userEvent.keyboard('{Escape}')
    await expect.element(page.getByTestId('indent')).not.toHaveAttribute('data-active')
  })

  it('exports enums for the Indent and Backdrop attributes and variables it renders', async () => {
    await render({
      components,
      template: `
        <DrawerProvider>
          <DrawerIndentBackground data-testid="bg" />
          <DrawerIndent data-testid="indent">
            <DrawerRoot default-open>
              <DrawerPortal><DrawerBackdrop data-testid="backdrop" /><DrawerPopup class="drawer-popup" /></DrawerPortal>
            </DrawerRoot>
          </DrawerIndent>
        </DrawerProvider>`,
    })
    const indent = page.getByTestId('indent')
    await expect.element(indent).toHaveAttribute(Drawer.DrawerIndentDataAttributes.active, '')
    await expect
      .element(page.getByTestId('bg'))
      .toHaveAttribute(Drawer.DrawerIndentBackgroundDataAttributes.active, '')
    expect(Drawer.DrawerIndentDataAttributes.inactive).toBe('data-inactive')
    expect(
      indent.element().style.getPropertyValue(Drawer.DrawerIndentCssVariables.swipeProgress),
    ).toBe('0')
    expect(Drawer.DrawerIndentCssVariables.height).toBe('--drawer-height')
    const backdrop = page.getByTestId('backdrop').element() as HTMLElement
    for (const name of ['swipeProgress', 'swipeStrength'] as const) {
      expect(backdrop.style.getPropertyValue(Drawer.DrawerBackdropCssVariables[name])).not.toBe('')
    }
    expect(Drawer.DrawerBackdropCssVariables.height).toBe('--drawer-height')
    expect(Drawer.DrawerBackdropDataAttributes).toMatchObject({
      swiping: 'data-swiping',
      swipeDismiss: 'data-swipe-dismiss',
    })
  })

  it('stacks nested drawers and closes only the topmost on Escape', async () => {
    await render({
      components,
      template: `
        <DrawerRoot default-open>
          <DrawerPortal>
            <DrawerPopup class="drawer-popup" data-testid="outer">
              <DrawerRoot>
                <DrawerTrigger>Inner</DrawerTrigger>
                <DrawerPortal><DrawerPopup class="drawer-popup" data-testid="inner">inner</DrawerPopup></DrawerPortal>
              </DrawerRoot>
            </DrawerPopup>
          </DrawerPortal>
        </DrawerRoot>`,
    })
    await userEvent.click(page.getByText('Inner'))
    const outer = page.getByTestId('outer')
    await expect.element(page.getByTestId('inner')).toBeVisible()
    await expect.element(outer).toHaveAttribute('data-nested-drawer-open', '')
    expect(outer.element().style.getPropertyValue('--nested-drawers')).toBe('1')
    expect(outer.element().style.getPropertyValue('--drawer-frontmost-height')).toBe('400px')
    await expect.element(page.getByTestId('inner')).toHaveAttribute('data-nested', '')
    await userEvent.keyboard('{Escape}')
    await expect.element(page.getByTestId('inner')).not.toBeInTheDocument()
    await expect.element(outer).not.toHaveAttribute('data-nested-drawer-open')
    await expect.element(outer).toBeVisible()
  })

  it('sets --drawer-height only while a nested drawer is mounted, so it can size the popup', async () => {
    const style = document.createElement('style')
    style.textContent = `
      .sized { position: fixed; bottom: 0; height: var(--drawer-height, auto); }
      .sized[data-nested-drawer-open] { height: var(--drawer-frontmost-height); }
      .tall { height: 300px; } .short { height: 120px; }`
    document.head.appendChild(style)
    await render({
      components,
      template: `
        <DrawerRoot default-open>
          <DrawerPortal>
            <DrawerPopup class="sized" data-testid="outer">
              <div class="short" />
              <DrawerRoot>
                <DrawerTrigger>Inner</DrawerTrigger>
                <DrawerPortal><DrawerPopup class="sized"><div class="tall" /></DrawerPopup></DrawerPortal>
              </DrawerRoot>
            </DrawerPopup>
          </DrawerPortal>
        </DrawerRoot>`,
    })
    const outer = page.getByTestId('outer')
    await expect.poll(() => (outer.element() as HTMLElement).offsetHeight).toBeGreaterThan(120)
    const natural = (outer.element() as HTMLElement).offsetHeight
    expect((outer.element() as HTMLElement).style.getPropertyValue('--drawer-height')).toBe('')
    await userEvent.click(page.getByText('Inner'))
    await expect.element(outer).toHaveAttribute('data-nested-drawer-open', '')
    await expect.poll(() => (outer.element() as HTMLElement).offsetHeight).toBe(300)
    expect((outer.element() as HTMLElement).style.getPropertyValue('--drawer-height')).toBe(
      `${natural}px`,
    )
    await userEvent.keyboard('{Escape}')
    await expect.element(outer).not.toHaveAttribute('data-nested-drawer-open')
    await expect.poll(() => (outer.element() as HTMLElement).offsetHeight).toBe(natural)
    style.remove()
  })

  it('throws when parts are outside Root', async () => {
    await expect(render(Drawer.Popup)).rejects.toThrow(/Drawer.Root/)
    await expect(render(Drawer.Indent)).rejects.toThrow(/Drawer.Provider/)
    await expect(render(Drawer.Title)).rejects.toThrow(/Drawer/)
  })
  describe('Base UI parity', () => {
    const watchers: FakeCloseWatcher[] = []
    class FakeCloseWatcher extends EventTarget {
      destroyed = false
      constructor() {
        super()
        watchers.push(this)
      }
      destroy() {
        this.destroyed = true
      }
    }
    const requestClose = (watcher: FakeCloseWatcher, cancelable = true) => {
      const event = new Event('cancel', { cancelable })
      watcher.dispatchEvent(event)
      return event
    }

    function stubAndroid() {
      watchers.length = 0
      vi.stubGlobal('CloseWatcher', FakeCloseWatcher)
      const descriptor = Object.getOwnPropertyDescriptor(Navigator.prototype, 'userAgent')!
      Object.defineProperty(navigator, 'userAgent', {
        configurable: true,
        get: () => 'Mozilla/5.0 (Linux; Android 14) Chrome/126',
      })
      return () => {
        vi.unstubAllGlobals()
        Object.defineProperty(navigator, 'userAgent', descriptor)
        delete (navigator as { userAgent?: string }).userAgent
      }
    }

    it('closes the topmost drawer on an Android back gesture (close-watcher)', async () => {
      const restore = stubAndroid()
      try {
        const onOpenChange = vi.fn()
        await render({
          components,
          setup: () => ({ onOpenChange }),
          template: `
            <DrawerRoot default-open @open-change="onOpenChange">
              <DrawerPopup class="drawer-popup" data-testid="popup">
                <DrawerRoot>
                  <DrawerTrigger>Inner</DrawerTrigger>
                  <DrawerPortal><DrawerPopup data-testid="inner">inner</DrawerPopup></DrawerPortal>
                </DrawerRoot>
              </DrawerPopup>
            </DrawerRoot>`,
        })
        await expect.element(page.getByTestId('popup')).toBeVisible()
        await expect.poll(() => watchers.length).toBe(1)
        await userEvent.click(page.getByRole('button', { name: 'Inner' }))
        await expect.element(page.getByTestId('inner')).toBeVisible()
        await expect.poll(() => watchers[0]!.destroyed).toBe(true)
        expect(watchers).toHaveLength(2)
        requestClose(watchers[1]!)
        await expect.element(page.getByTestId('inner')).not.toBeInTheDocument()
        await expect.poll(() => watchers.length).toBe(3)
        requestClose(watchers[2]!)
        await expect.element(page.getByTestId('popup')).not.toBeInTheDocument()
        expect(onOpenChange).toHaveBeenLastCalledWith(
          false,
          expect.objectContaining({ reason: 'close-watcher' }),
        )
      } finally {
        restore()
      }
    })

    it('lets openChange cancel a cancelable close request only', async () => {
      const restore = stubAndroid()
      try {
        const onOpenChange = (_open: boolean, details: Drawer.DrawerOpenChangeDetails) =>
          details.cancel()
        await render({
          components,
          setup: () => ({ onOpenChange }),
          template: `<DrawerRoot default-open @open-change="onOpenChange">
              <DrawerPopup data-testid="popup">x</DrawerPopup>
            </DrawerRoot>`,
        })
        await expect.poll(() => watchers.length).toBe(1)
        expect(requestClose(watchers[0]!).defaultPrevented).toBe(true)
        await new Promise((r) => setTimeout(r, 30))
        await expect.element(page.getByTestId('popup')).toBeInTheDocument()
        requestClose(watchers[0]!, false)
        await expect.element(page.getByTestId('popup')).not.toBeInTheDocument()
      } finally {
        restore()
      }
    })

    it('creates no close watcher outside Android', async () => {
      watchers.length = 0
      vi.stubGlobal('CloseWatcher', FakeCloseWatcher)
      try {
        await render({
          components,
          template: `<DrawerRoot default-open><DrawerPopup data-testid="popup">x</DrawerPopup></DrawerRoot>`,
        })
        await expect.element(page.getByTestId('popup')).toBeInTheDocument()
        await new Promise((r) => setTimeout(r, 30))
        expect(watchers).toHaveLength(0)
      } finally {
        vi.unstubAllGlobals()
      }
    })

    it('Handle opens with a payload and exposes isOpen', async () => {
      const handle = new Drawer.Handle<string>()
      expect(handle).toBeInstanceOf(Drawer.DrawerHandle)
      await render({
        components,
        setup: () => ({ handle }),
        template: `
          <DrawerTrigger :handle="handle" payload="from trigger">Open</DrawerTrigger>
          <DrawerRoot :handle="handle" v-slot="{ payload }">
            <DrawerPortal>
              <DrawerPopup data-testid="popup"><span data-testid="payload">{{ payload }}</span></DrawerPopup>
            </DrawerPortal>
          </DrawerRoot>`,
      })
      handle.openWithPayload('imperative')
      await expect.element(page.getByTestId('payload')).toHaveTextContent('imperative')
      expect(handle.isOpen).toBe(true)
      handle.close()
      await expect.element(page.getByTestId('popup')).not.toBeInTheDocument()
      await userEvent.click(page.getByRole('button', { name: 'Open' }))
      await expect.element(page.getByTestId('payload')).toHaveTextContent('from trigger')
    })

    it('marks data-expanded only at the full-height snap point 1', async () => {
      const snap = ref<number | string | null>(0.5)
      await render({
        components,
        setup: () => ({ snap }),
        template: drawer(`default-open :snap-points="[0.5, '400px', 1]" v-model:snap-point="snap"`),
      })
      const popup = page.getByTestId('popup')
      await expect.element(popup).not.toHaveAttribute('data-expanded')
      snap.value = '400px'
      await expect.poll(() => snap.value).toBe('400px')
      await expect.element(popup).not.toHaveAttribute('data-expanded')
      snap.value = 1
      await expect.element(popup).toHaveAttribute('data-expanded', '')
    })

    it('Viewport, Popup and Backdrop omit the Dialog-only nested dialog attribute and variable', async () => {
      await render({
        components,
        template: `
          <DrawerRoot default-open>
            <DrawerPortal>
              <DrawerBackdrop data-testid="backdrop" />
              <DrawerViewport data-testid="viewport">
                <DrawerPopup class="drawer-popup" data-testid="popup">
                  <DrawerRoot default-open>
                    <DrawerPortal>
                      <DrawerViewport data-testid="inner-viewport">
                        <DrawerPopup class="drawer-popup" data-testid="inner">x</DrawerPopup>
                      </DrawerViewport>
                    </DrawerPortal>
                  </DrawerRoot>
                </DrawerPopup>
              </DrawerViewport>
            </DrawerPortal>
          </DrawerRoot>`,
      })
      const popup = page.getByTestId('popup')
      await expect.element(popup).toHaveAttribute('data-nested-drawer-open', '')
      await expect.element(page.getByTestId('inner')).toHaveAttribute('data-nested', '')
      await expect.element(page.getByTestId('inner-viewport')).toHaveAttribute('data-nested', '')
      await expect.element(popup).not.toHaveAttribute('data-nested-dialog-open')
      await expect
        .element(page.getByTestId('viewport'))
        .not.toHaveAttribute('data-nested-dialog-open')
      await expect
        .element(page.getByTestId('backdrop'))
        .not.toHaveAttribute('data-nested-dialog-open')
      expect(popup.element().getAttribute('style')).toContain('--nested-drawers: 1')
      expect(popup.element().getAttribute('style')).not.toContain('--nested-dialogs')
    })

    it('Viewport and Backdrop ignore pointer events while closing', async () => {
      const open = ref(true)
      await render({
        components,
        setup: () => ({ open }),
        template: `
          <DrawerRoot v-model:open="open">
            <DrawerPortal keep-mounted>
              <DrawerBackdrop data-testid="backdrop" />
              <DrawerViewport data-testid="viewport">
                <DrawerPopup class="drawer-popup" data-testid="popup">x</DrawerPopup>
              </DrawerViewport>
            </DrawerPortal>
          </DrawerRoot>`,
      })
      const style = (id: string) => (page.getByTestId(id).element() as HTMLElement).style
      expect(style('viewport').pointerEvents).toBe('')
      expect(style('backdrop').pointerEvents).toBe('')
      open.value = false
      await expect.poll(() => style('viewport').pointerEvents).toBe('none')
      expect(style('backdrop').pointerEvents).toBe('none')
    })

    it('SwipeArea sets touch-action by axis and ignores pointers when disabled or open', async () => {
      const open = ref(false)
      const disabled = ref(true)
      await render({
        components,
        setup: () => ({ open, disabled }),
        template: `
          <DrawerRoot v-model:open="open" swipe-direction="right">
            <DrawerSwipeArea data-testid="x-area" :disabled="disabled" />
            <DrawerSwipeArea data-testid="y-area" swipe-direction="up" />
            <DrawerPortal><DrawerPopup class="drawer-popup">x</DrawerPopup></DrawerPortal>
          </DrawerRoot>`,
      })
      const style = (id: string) => (page.getByTestId(id).element() as HTMLElement).style
      expect(style('x-area').touchAction).toBe('pan-y')
      expect(style('y-area').touchAction).toBe('pan-x')
      expect(style('x-area').pointerEvents).toBe('none')
      expect(style('y-area').pointerEvents).toBe('')
      disabled.value = false
      await expect.poll(() => style('x-area').pointerEvents).toBe('')
      open.value = true
      await expect.poll(() => style('y-area').pointerEvents).toBe('none')
    })

    it('falls back to the default snap point when the uncontrolled one leaves snapPoints', async () => {
      const points = ref<(number | string)[]>(['400px', 200])
      await render({
        components,
        setup: () => ({ points }),
        template: drawer('default-open :snap-points="points"'),
      })
      const popup = page.getByTestId('popup')
      await expect
        .poll(() => popup.element().style.getPropertyValue('--drawer-snap-point-offset'))
        .toBe('0px')
      points.value = [200, 300]
      await expect
        .poll(() => popup.element().style.getPropertyValue('--drawer-snap-point-offset'))
        .toBe('200px')
    })

    it('holds the closing popup with preventUnmountOnClose() until unmount()', async () => {
      const root = ref<Drawer.DrawerRootActions | null>(null)
      const onOpenChange = (open: boolean, details: Drawer.DrawerOpenChangeDetails) => {
        if (!open) details.preventUnmountOnClose()
      }
      await render({
        components,
        setup: () => ({ root, onOpenChange }),
        template: drawer('ref="root" default-open @open-change="onOpenChange"'),
      })
      await userEvent.click(page.getByText('Close'))
      await new Promise((r) => setTimeout(r, 60))
      await expect.element(page.getByTestId('popup')).toHaveAttribute('data-closed', '')
      root.value!.unmount()
      await expect.element(page.getByTestId('popup')).not.toBeInTheDocument()
    })

    it('closes a non-modal drawer when focus leaves it', async () => {
      const onOpenChange = vi.fn()
      await render({
        components,
        setup: () => ({ onOpenChange }),
        template: `<button data-testid="outside">outside</button>${drawer(
          ':modal="false" @open-change="onOpenChange"',
        )}`,
      })
      await userEvent.click(page.getByRole('button', { name: 'Open' }))
      await expect.element(page.getByText('Close')).toHaveFocus()
      page.getByTestId('outside').element().focus()
      await expect.element(page.getByTestId('popup')).not.toBeInTheDocument()
      expect(onOpenChange).toHaveBeenLastCalledWith(
        false,
        expect.objectContaining({ reason: 'focus-out' }),
      )
    })

    it('VirtualKeyboardProvider sets the inset and scrolls the focused field above the keyboard', async () => {
      class FakeViewport extends EventTarget {
        height = window.innerHeight
        offsetTop = 0
        scale = 1
      }
      const fake = new FakeViewport()
      vi.stubGlobal('visualViewport', fake)
      try {
        await render({
          components,
          template: `
            <DrawerVirtualKeyboardProvider>
              <DrawerRoot default-open :modal="false">
                <DrawerViewport data-testid="viewport">
                  <DrawerPopup data-testid="popup">
                    <div data-testid="scroller" style="height: 200px; overflow-y: auto">
                      <div style="height: 180px"></div>
                      <input data-testid="field" />
                      <div style="height: 400px"></div>
                    </div>
                  </DrawerPopup>
                </DrawerViewport>
              </DrawerRoot>
            </DrawerVirtualKeyboardProvider>`,
        })
        const scroller = page.getByTestId('scroller').element() as HTMLElement
        const field = page.getByTestId('field').element() as HTMLInputElement
        field.focus()
        const fieldBottom = field.getBoundingClientRect().bottom
        fake.height = fieldBottom - 60
        fake.dispatchEvent(new Event('resize'))
        await expect
          .poll(() => page.getByTestId('viewport').element().getAttribute('style'))
          .toContain(`--drawer-keyboard-inset: ${Math.ceil(window.innerHeight - fake.height)}px`)
        await expect.poll(() => scroller.scrollTop).toBeGreaterThan(0)
        await expect
          .poll(() => field.getBoundingClientRect().bottom)
          .toBeLessThanOrEqual(fake.height)
      } finally {
        vi.unstubAllGlobals()
      }
    })

    it('Portal renders a wrapper element; keepMounted keeps it while closed', async () => {
      const open = ref(true)
      await render({
        components,
        setup: () => ({ open }),
        template: `
          <DrawerRoot v-model:open="open">
            <DrawerPortal keep-mounted as="section" class="portal" style="z-index: 4" data-testid="portal">
              <DrawerPopup class="drawer-popup" data-testid="popup"><DrawerClose>Close</DrawerClose></DrawerPopup>
            </DrawerPortal>
          </DrawerRoot>`,
      })
      const portal = page.getByTestId('portal').element() as HTMLElement
      expect(portal.tagName).toBe('SECTION')
      expect(portal.parentElement).toBe(document.body)
      expect(portal.className).toBe('portal')
      expect(portal.style.zIndex).toBe('4')
      expect(portal.contains(page.getByTestId('popup').element())).toBe(true)
      await userEvent.click(page.getByRole('button', { name: 'Close' }))
      expect(open.value).toBe(false)
      await expect.element(page.getByTestId('popup')).not.toBeVisible()
      expect(page.getByTestId('portal').element().isConnected).toBe(true)
    })

    describe('SwipeArea', () => {
      it('opens after 1px, makes the popup and backdrop follow the drag, and closes when released short', async () => {
        const onOpenChange = vi.fn()
        await render({
          components,
          setup: () => ({ onOpenChange }),
          template: swipeAreaDrawer('@open-change="onOpenChange"'),
        })
        const area = page.getByTestId('area').element()
        pointer('pointerdown', area, 100, 500, 'mouse')
        pointer('pointermove', area, 100, 499, 'mouse')
        await nextTick()
        expect(onOpenChange).toHaveBeenCalledTimes(1)
        expect(onOpenChange).toHaveBeenLastCalledWith(
          true,
          expect.objectContaining({ reason: 'swipe', trigger: area }),
        )
        const popup = page.getByTestId('popup')
        await expect.element(popup).toBeVisible()
        pointer('pointermove', area, 100, 400, 'mouse')
        await expect
          .poll(() => popup.element().style.getPropertyValue('--drawer-swipe-movement-y'))
          .toBe('300px')
        await expect.element(popup).toHaveAttribute('data-swiping', '')
        expect((popup.element() as HTMLElement).style.transition).toBe('none')
        const backdrop = page.getByTestId('backdrop')
        await expect.element(backdrop).toHaveAttribute('data-swiping', '')
        expect(
          Number(backdrop.element().style.getPropertyValue('--drawer-swipe-progress')),
        ).toBeCloseTo(0.75)
        await expect.element(area).toHaveAttribute('data-swiping', '')

        await wait(150)
        pointer('pointerup', area, 100, 400, 'mouse')
        expect(onOpenChange).toHaveBeenLastCalledWith(
          false,
          expect.objectContaining({ reason: 'swipe', trigger: area }),
        )
        await expect.element(page.getByTestId('popup')).not.toBeInTheDocument()
        await expect.element(page.getByTestId('area')).not.toHaveAttribute('data-swiping')
      })

      it('stays open when released past half the popup size or with enough velocity', async () => {
        const onOpenChange = vi.fn()
        await render({
          components,
          setup: () => ({ onOpenChange }),
          template: swipeAreaDrawer('@open-change="onOpenChange"'),
        })
        const area = page.getByTestId('area').element()
        const popup = page.getByTestId('popup')
        await drag(area, -250, { type: 'mouse', release: false })
        await wait(150)
        pointer('pointerup', area, 100, 250, 'mouse')
        await nextTick()
        expect(onOpenChange).toHaveBeenCalledTimes(1)
        await expect.element(popup).toBeVisible()
        await expect.element(popup).not.toHaveAttribute('data-swiping')
        expect(popup.element().style.getPropertyValue('--drawer-swipe-movement-y')).toBe('0px')

        await userEvent.keyboard('{Escape}')
        await expect.element(page.getByTestId('popup')).not.toBeInTheDocument()
        onOpenChange.mockClear()
        await drag(area, -30, { type: 'mouse' })
        expect(onOpenChange).toHaveBeenCalledTimes(1)
        expect(onOpenChange).toHaveBeenLastCalledWith(true, expect.anything())
        await expect.element(page.getByTestId('popup')).toBeVisible()
      })

      it('handles touch through touch events and ignores touch pointer events', async () => {
        await render({ components, template: swipeAreaDrawer() })
        const area = page.getByTestId('area').element()
        await drag(area, -250, { type: 'touch' })
        await wait(50)
        expect(page.getByTestId('popup').query()).toBeNull()

        touch('touchstart', area, 100, 500)
        for (let i = 1; i <= 5; i++) {
          touch('touchmove', area, 100, 500 - i * 50)
          await wait(16)
        }
        const popup = page.getByTestId('popup')
        await expect.element(popup).toHaveAttribute('data-swiping', '')
        touch('touchend', area, 100, 250)
        await expect.element(popup).toBeVisible()
        await expect.element(popup).not.toHaveAttribute('data-swiping')
      })

      it('registers as a trigger with an id', async () => {
        await render({
          components,
          template: `
            <DrawerRoot>
              <DrawerSwipeArea id="edge" data-testid="named" />
              <DrawerSwipeArea data-testid="generated" />
            </DrawerRoot>`,
        })
        await expect.element(page.getByTestId('named')).toHaveAttribute('id', 'edge')
        expect(page.getByTestId('generated').element().id).not.toBe('')
      })

      it('turns off outside-press dismissal during the swipe and for its release click', async () => {
        const onOpenChange = vi.fn()
        await render({
          components,
          setup: () => ({ onOpenChange }),
          template: `<button data-testid="outside">outside</button>${swipeAreaDrawer(
            ':modal="false" @open-change="onOpenChange"',
          )}`,
        })
        const area = page.getByTestId('area').element()
        const outside = page.getByTestId('outside').element()
        await drag(area, -250, { type: 'mouse', release: false })
        pointer('pointerdown', outside, 5, 5, 'mouse')
        await nextTick()
        expect(onOpenChange).toHaveBeenLastCalledWith(true, expect.anything())
        pointer('pointerup', area, 100, 250, 'mouse')
        outside.dispatchEvent(new MouseEvent('click', { bubbles: true, detail: 1 }))
        await nextTick()
        await expect.element(page.getByTestId('popup')).toBeVisible()
        pointer('pointerdown', outside, 5, 5, 'mouse')
        await expect.element(page.getByTestId('popup')).not.toBeInTheDocument()
        expect(onOpenChange).toHaveBeenLastCalledWith(
          false,
          expect.objectContaining({ reason: 'outside-press' }),
        )
      })
    })

    it('Backdrop sets default --drawer-swipe-progress and --drawer-swipe-strength', async () => {
      await render({ components, template: drawer('default-open') })
      const backdrop = page.getByTestId('backdrop')
      await expect.element(backdrop).toHaveAttribute('data-open', '')
      expect(backdrop.element().style.getPropertyValue('--drawer-swipe-progress')).toBe('0')
      expect(backdrop.element().style.getPropertyValue('--drawer-swipe-strength')).toBe('1')
      await expect.element(backdrop).not.toHaveAttribute('data-swiping')
      await drag(page.getByTestId('popup').element(), 100, { release: false })
      await expect.element(backdrop).toHaveAttribute('data-swiping', '')
      expect(backdrop.element().style.getPropertyValue('--drawer-height')).toBe('400px')
      pointer('pointerup', page.getByTestId('popup').element(), 100, 600)
      await expect.element(backdrop).not.toHaveAttribute('data-swiping')
    })

    it('Indent mirrors swipe progress and frontmost height from the Provider', async () => {
      await render({
        components,
        template: `
          <DrawerProvider>
            <DrawerIndentBackground data-testid="bg" />
            <DrawerIndent data-testid="indent">${swipeAreaDrawer()}</DrawerIndent>
          </DrawerProvider>`,
      })
      const indent = page.getByTestId('indent')
      const indentVar = (name: string) => indent.element().style.getPropertyValue(name)
      expect(indentVar('--drawer-swipe-progress')).toBe('0')
      expect(indentVar('--drawer-height')).toBe('')
      await expect.element(indent).toHaveAttribute('data-inactive', '')
      await expect.element(page.getByTestId('bg')).toHaveAttribute('data-inactive', '')

      const area = page.getByTestId('area').element()
      await drag(area, -100, { type: 'mouse', release: false })
      await expect.poll(() => Number(indentVar('--drawer-swipe-progress'))).toBeCloseTo(0.25)
      expect(indentVar('--drawer-height')).toBe('400px')
      await expect.element(indent).toHaveAttribute('data-active', '')
      await expect.element(indent).not.toHaveAttribute('data-inactive')
      await drag(area, -250, { type: 'mouse', release: false })
      await wait(150)
      pointer('pointerup', area, 100, 250, 'mouse')
      await expect.poll(() => indentVar('--drawer-swipe-progress')).toBe('0')
      expect(indentVar('--drawer-height')).toBe('')

      const popup = page.getByTestId('popup').element()
      await drag(popup, 100, { release: false })
      await expect.poll(() => Number(indentVar('--drawer-swipe-progress'))).toBeCloseTo(0.25)
      expect(indentVar('--drawer-height')).toBe('400px')
      pointer('pointerup', popup, 100, 600)
      await expect.poll(() => indentVar('--drawer-swipe-progress')).toBe('0')
    })

    it('exposes transitionStatus to slots and exports data attribute and CSS variable names', async () => {
      await render({
        components,
        template: `
          <DrawerRoot default-open>
            <DrawerBackdrop v-slot="{ transitionStatus }"><i data-testid="b">{{ transitionStatus }}</i></DrawerBackdrop>
            <DrawerViewport v-slot="{ transitionStatus, nestedDialogOpen }">
              <i data-testid="v">{{ transitionStatus }} {{ nestedDialogOpen }}</i>
              <DrawerPopup v-slot="{ transitionStatus }"><i data-testid="p">{{ transitionStatus }}</i></DrawerPopup>
            </DrawerViewport>
          </DrawerRoot>`,
      })
      await expect.element(page.getByTestId('b')).toHaveTextContent('idle')
      await expect.element(page.getByTestId('v')).toHaveTextContent('idle false')
      await expect.element(page.getByTestId('p')).toHaveTextContent('idle')
      expect(Drawer.DrawerPopupCssVariables.swipeStrength).toBe('--drawer-swipe-strength')
      expect(Drawer.DrawerBackdropCssVariables.swipeProgress).toBe('--drawer-swipe-progress')
      expect(Drawer.DrawerViewportCssVariables.keyboardInset).toBe('--drawer-keyboard-inset')
      expect(Drawer.DrawerPopupDataAttributes.nestedDrawerSwiping).toBe(
        'data-nested-drawer-swiping',
      )
      expect(Drawer.DrawerSwipeAreaDataAttributes.swiping).toBe('data-swiping')
      expect(Drawer.DrawerViewportDataAttributes.nested).toBe('data-nested')
      expect(Drawer.DrawerViewportDataAttributes).not.toHaveProperty('nestedDialogOpen')
    })
  })
})
