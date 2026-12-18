import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { page } from 'vitest/browser'
import { render } from 'vitest-browser-vue'
import { nextTick, ref } from 'vue'
import { setPlatformOverride } from '../../internal/platform'
import * as Drawer from '.'

const components = {
  DrawerRoot: Drawer.Root,
  DrawerPortal: Drawer.Portal,
  DrawerViewport: Drawer.Viewport,
  DrawerPopup: Drawer.Popup,
  DrawerContent: Drawer.Content,
  DrawerVirtualKeyboardProvider: Drawer.VirtualKeyboardProvider,
}

class FakeVisualViewport extends EventTarget {
  height = window.innerHeight
  offsetTop = 0
  scale = 1
  resize(height: number) {
    this.height = height
    this.dispatchEvent(new Event('resize'))
  }
}

let visualViewport: FakeVisualViewport

function touchEvent(type: string, point: { clientX: number; clientY: number } | null) {
  const event = new Event(type, { bubbles: true, cancelable: true })
  const list = point ? [point] : []
  Object.defineProperties(event, {
    touches: { value: type === 'touchstart' || type === 'touchmove' ? list : [] },
    changedTouches: { value: list },
  })
  return event
}

function center(el: Element) {
  const rect = el.getBoundingClientRect()
  return {
    clientX: Math.round(rect.left + rect.width / 2),
    clientY: Math.round(rect.top + rect.height / 2),
  }
}

function tap(el: Element, start = center(el), end = start) {
  el.dispatchEvent(touchEvent('touchstart', start))
  const touchEnd = touchEvent('touchend', end)
  el.dispatchEvent(touchEnd)
  return touchEnd
}

function keyboardInset() {
  return (page.getByTestId('viewport').element() as HTMLElement).style.getPropertyValue(
    '--drawer-keyboard-inset',
  )
}

const frames = (count: number) =>
  new Promise<void>((resolve) => {
    const step = (left: number) =>
      left === 0 ? resolve() : requestAnimationFrame(() => step(left - 1))
    step(count)
  })

function drawer(rootAttrs: string, body: string) {
  return `
    <DrawerRoot default-open ${rootAttrs}>
      <DrawerVirtualKeyboardProvider>
        <DrawerPortal>
          <DrawerViewport data-testid="viewport">
            <DrawerPopup data-testid="popup">${body}</DrawerPopup>
          </DrawerViewport>
        </DrawerPortal>
      </DrawerVirtualKeyboardProvider>
    </DrawerRoot>`
}

describe('Drawer.VirtualKeyboardProvider (iOS)', () => {
  beforeEach(() => {
    setPlatformOverride({ ios: true, android: false })
    visualViewport = new FakeVisualViewport()
    vi.stubGlobal('visualViewport', visualViewport)
  })

  afterEach(() => {
    setPlatformOverride(null)
    vi.unstubAllGlobals()
    vi.restoreAllMocks()
  })

  it('sets the keyboard inset, adds scroll slack and centers the focused field', async () => {
    const H = window.innerHeight
    await render({
      components,
      template: drawer(
        ':modal="false"',
        `<DrawerContent data-testid="scroll" style="height: 420px; overflow-y: auto; overflow-anchor: auto; padding-bottom: 20px">
          <div style="height: 900px"></div>
          <input data-testid="input" type="text" />
        </DrawerContent>`,
      ),
    })
    const scroll = page.getByTestId('scroll').element() as HTMLElement
    const input = page.getByTestId('input').element() as HTMLInputElement
    Object.defineProperties(scroll, {
      clientHeight: { configurable: true, value: 420 },
      scrollHeight: { configurable: true, value: 1200 },
    })
    scroll.getBoundingClientRect = () => new DOMRect(0, H - 500, 320, 420)
    input.getBoundingClientRect = () => new DOMRect(0, H - 150 - scroll.scrollTop, 320, 40)
    scroll.scrollTo = ((options: ScrollToOptions) => {
      if (options.top !== undefined) scroll.scrollTop = options.top
    }) as typeof scroll.scrollTo

    expect(keyboardInset()).toBe('')
    input.focus()
    scroll.scrollTop = 0
    const keyboardTop = H - 300
    visualViewport.resize(keyboardTop)

    await expect.poll(keyboardInset).toBe('300px')
    await expect.poll(() => scroll.style.paddingBottom).toBe('240px')
    expect(scroll.style.scrollPaddingBottom).toBe('16px')
    expect(scroll.style.overflowAnchor).toBe('none')
    await expect
      .poll(() => {
        const rect = input.getBoundingClientRect()
        return Math.round((rect.top + rect.bottom) / 2)
      })
      .toBe(Math.round((H - 500 + keyboardTop) / 2))

    input.blur()
    await expect.poll(() => scroll.style.paddingBottom).toBe('20px')
    expect(scroll.style.scrollPaddingBottom).toBe('')
    expect(scroll.style.overflowAnchor).toBe('auto')
    await expect.poll(keyboardInset).toBe('0px')
  })

  it('keeps the scroll slack when the scroll container re-renders with the keyboard open', async () => {
    const H = window.innerHeight
    const containerStyle = ref<Record<string, string>>({
      height: '420px',
      overflowY: 'auto',
      overflowAnchor: 'auto',
      paddingBottom: '20px',
    })
    await render({
      components,
      setup: () => ({ containerStyle }),
      template: drawer(
        ':modal="false"',
        `<DrawerContent data-testid="scroll" :style="containerStyle">
          <div style="height: 900px"></div>
          <input data-testid="input" type="text" />
        </DrawerContent>`,
      ),
    })
    const scroll = page.getByTestId('scroll').element() as HTMLElement
    const input = page.getByTestId('input').element() as HTMLInputElement
    Object.defineProperties(scroll, {
      clientHeight: { configurable: true, value: 420 },
      scrollHeight: { configurable: true, value: 1200 },
    })
    scroll.getBoundingClientRect = () => new DOMRect(0, H - 500, 320, 420)
    input.getBoundingClientRect = () => new DOMRect(0, H - 150, 320, 40)
    scroll.scrollTo = () => {}

    input.focus()
    visualViewport.resize(H - 300)
    await expect.poll(() => scroll.style.paddingBottom).toBe('240px')

    containerStyle.value = { ...containerStyle.value, color: 'red' }
    await nextTick()
    await expect.poll(() => scroll.style.color).toBe('red')
    await frames(1)
    expect(scroll.style.paddingBottom).toBe('240px')
    expect(scroll.style.scrollPaddingBottom).toBe('16px')
    expect(scroll.style.overflowAnchor).toBe('none')

    containerStyle.value = { ...containerStyle.value, paddingBottom: '30px' }
    await nextTick()
    await expect.poll(() => scroll.style.paddingBottom).toBe('250px')
    expect(scroll.style.overflowAnchor).toBe('none')

    input.blur()
    await expect.poll(() => scroll.style.paddingBottom).toBe('30px')
    expect(scroll.style.overflowAnchor).toBe('auto')
    expect(scroll.style.scrollPaddingBottom).toBe('')
    expect(scroll.style.color).toBe('red')
  })

  it('keeps a container style rewritten in the same task that releases the slack', async () => {
    const H = window.innerHeight
    const open = ref(true)
    await render({
      components,
      setup: () => ({ open }),
      template: `
        <DrawerRoot v-model:open="open" :modal="false">
          <DrawerVirtualKeyboardProvider>
            <DrawerPortal keep-mounted>
              <DrawerViewport data-testid="viewport">
                <DrawerPopup>
                  <div data-testid="scroll" style="height: 420px; overflow-y: auto; padding-bottom: 20px">
                    <div style="height: 900px"></div>
                    <input data-testid="input" type="text" />
                  </div>
                </DrawerPopup>
              </DrawerViewport>
            </DrawerPortal>
          </DrawerVirtualKeyboardProvider>
        </DrawerRoot>`,
    })
    const scroll = page.getByTestId('scroll').element() as HTMLElement
    const input = page.getByTestId('input').element() as HTMLInputElement
    Object.defineProperties(scroll, {
      clientHeight: { configurable: true, value: 420 },
      scrollHeight: { configurable: true, value: 1200 },
    })
    scroll.getBoundingClientRect = () => new DOMRect(0, H - 500, 320, 420)
    input.getBoundingClientRect = () => new DOMRect(0, H - 150, 320, 40)
    scroll.scrollTo = () => {}

    input.focus()
    visualViewport.resize(H - 300)
    await expect.poll(() => scroll.style.paddingBottom).toBe('240px')

    open.value = false
    scroll.style.paddingBottom = '30px'
    await nextTick()
    await frames(2)
    expect(scroll.style.paddingBottom).toBe('30px')
    expect(scroll.style.scrollPaddingBottom).toBe('')
    expect(scroll.style.overflowAnchor).toBe('')
  })

  it('releases the slack when the scroll container is removed with the keyboard open', async () => {
    const H = window.innerHeight
    const showScroll = ref(true)
    await render({
      components,
      setup: () => ({ showScroll }),
      template: drawer(
        ':modal="false"',
        `<input data-testid="outer" type="text" />
        <div v-if="showScroll">
          <DrawerContent data-testid="scroll" style="height: 420px; overflow-y: auto; padding-bottom: 20px">
            <div style="height: 900px"></div>
            <input data-testid="input" type="text" />
          </DrawerContent>
        </div>`,
      ),
    })
    const scroll = page.getByTestId('scroll').element() as HTMLElement
    const input = page.getByTestId('input').element() as HTMLInputElement
    Object.defineProperties(scroll, {
      clientHeight: { configurable: true, value: 420 },
      scrollHeight: { configurable: true, value: 1200 },
    })
    scroll.getBoundingClientRect = () => new DOMRect(0, H - 500, 320, 420)
    input.getBoundingClientRect = () => new DOMRect(0, H - 150, 320, 40)
    scroll.scrollTo = () => {}

    input.focus()
    visualViewport.resize(H - 300)
    await expect.poll(() => scroll.style.paddingBottom).toBe('240px')

    showScroll.value = false
    await nextTick()
    await Promise.resolve()
    expect(scroll.isConnected).toBe(false)
    expect(scroll.style.paddingBottom).toBe('20px')
    expect(scroll.style.scrollPaddingBottom).toBe('')
    expect(scroll.style.overflowAnchor).toBe('')

    scroll.style.paddingBottom = '5px'
    await frames(2)
    expect(scroll.style.paddingBottom).toBe('5px')
  })

  it('removes the inset variable and slack when the drawer closes', async () => {
    const open = ref(true)
    await render({
      components,
      setup: () => ({ open }),
      template: `
        <DrawerRoot v-model:open="open" :modal="false">
          <DrawerVirtualKeyboardProvider v-slot="{ inset }">
            <i data-testid="slot">{{ inset }}</i>
            <DrawerPortal keep-mounted>
              <DrawerViewport data-testid="viewport">
                <DrawerPopup><input data-testid="input" type="text" /></DrawerPopup>
              </DrawerViewport>
            </DrawerPortal>
          </DrawerVirtualKeyboardProvider>
        </DrawerRoot>`,
    })
    const input = page.getByTestId('input').element() as HTMLInputElement
    input.focus()
    visualViewport.resize(window.innerHeight - 280)
    await expect.poll(keyboardInset).toBe('280px')
    await expect.element(page.getByTestId('slot')).toHaveTextContent('280')
    open.value = false
    await expect.poll(keyboardInset).toBe('')
  })

  it('ignores a small visual viewport reduction and a pinch zoom', async () => {
    await render({
      components,
      template: drawer(':modal="false"', '<input data-testid="input" type="text" />'),
    })
    const input = page.getByTestId('input').element() as HTMLInputElement
    input.focus()
    visualViewport.resize(window.innerHeight - 40)
    await expect.poll(keyboardInset).toBe('0px')
    visualViewport.scale = 2
    visualViewport.resize(window.innerHeight - 300)
    await frames(3)
    expect(keyboardInset()).toBe('0px')
  })

  it('focuses a tapped input synchronously with its geometry overridden and re-dispatches the click', async () => {
    await render({
      components,
      template: drawer(
        ':modal="false"',
        `<input data-testid="input" type="text" style="opacity: 0.5; transform: scale(1); transition: opacity 1s" />`,
      ),
    })
    const input = page.getByTestId('input').element() as HTMLInputElement
    const focusSpy = vi.spyOn(input, 'focus')
    let geometryDuringFocus = ''
    input.addEventListener('focus', () => {
      geometryDuringFocus = `${input.style.opacity} ${input.style.transform} ${input.style.transition}`
    })
    const clicks: MouseEvent[] = []
    input.addEventListener('click', (event) => clicks.push(event))

    const point = center(input)
    const touchEnd = tap(input, point)

    expect(touchEnd.defaultPrevented).toBe(true)
    expect(document.activeElement).toBe(input)
    expect(focusSpy).toHaveBeenCalledWith({ preventScroll: true })
    expect(geometryDuringFocus).toBe('0 translateY(-2000px) none')
    expect(clicks).toHaveLength(1)
    expect(clicks[0]!.isTrusted).toBe(false)
    expect(clicks[0]!.clientX).toBe(point.clientX)
    expect(clicks[0]!.clientY).toBe(point.clientY)
    expect(clicks[0]!.detail).toBe(1)
    expect(input.style.opacity).toBe('0.5')
    expect(input.style.transform).toBe('scale(1)')
    expect(input.style.transition).toBe('opacity 1s')
  })

  it('focuses the control of a tapped label and the editing host of a contentEditable', async () => {
    await render({
      components,
      template: drawer(
        ':modal="false"',
        `<label data-testid="label" style="display: block; padding: 20px">Name <input data-testid="input" type="text" /></label>
         <div contenteditable="true" data-testid="editor" style="padding: 20px"><b data-testid="bold">bold</b></div>`,
      ),
    })
    const label = page.getByTestId('label').element()
    const input = page.getByTestId('input').element()
    const labelClick = vi.fn()
    label.addEventListener('click', labelClick)
    const labelPoint = {
      clientX: label.getBoundingClientRect().left + 5,
      clientY: center(label).clientY,
    }
    expect(tap(label, labelPoint).defaultPrevented).toBe(true)
    expect(document.activeElement).toBe(input)
    expect(labelClick).toHaveBeenCalled()

    const bold = page.getByTestId('bold').element()
    expect(tap(bold).defaultPrevented).toBe(true)
    expect(document.activeElement).toBe(page.getByTestId('editor').element())
  })

  it('probes nearby points when the lift point misses the input', async () => {
    await render({
      components,
      template: drawer(
        ':modal="false"',
        `<input data-testid="input" type="text" style="display: block; height: 30px" />
         <div data-testid="gap" style="height: 40px"></div>`,
      ),
    })
    const input = page.getByTestId('input').element() as HTMLInputElement
    const gap = page.getByTestId('gap').element()
    const rect = input.getBoundingClientRect()
    const lift = { clientX: rect.left + 10, clientY: rect.bottom + 8 }
    expect(document.elementFromPoint(lift.clientX, lift.clientY)).toBe(gap)
    const touchEnd = tap(gap, lift)
    expect(touchEnd.defaultPrevented).toBe(true)
    expect(document.activeElement).toBe(input)
  })

  it('leaves native taps alone for pickers, disabled fields, neighbors, drags and cancels', async () => {
    await render({
      components,
      template: drawer(
        ':modal="false"',
        `<input data-testid="date" type="date" style="display: block; margin: 40px 0" />
         <input data-testid="disabled" type="text" disabled style="display: block; margin: 40px 0" />
         <input data-testid="input" type="text" style="display: block; margin: 40px 0" />
         <button data-testid="button" style="display: block; margin: 40px 0">Action</button>`,
      ),
    })
    const input = page.getByTestId('input').element()
    for (const id of ['date', 'disabled']) {
      const el = page.getByTestId(id).element()
      expect(tap(el).defaultPrevented).toBe(false)
    }
    const button = page.getByTestId('button').element()
    expect(tap(input, center(input), center(button)).defaultPrevented).toBe(false)

    input.dispatchEvent(touchEvent('touchstart', center(input)))
    const moved = { clientX: center(input).clientX, clientY: center(input).clientY + 20 }
    input.dispatchEvent(touchEvent('touchmove', moved))
    const afterDrag = touchEvent('touchend', center(input))
    input.dispatchEvent(afterDrag)
    expect(afterDrag.defaultPrevented).toBe(false)

    input.dispatchEvent(touchEvent('touchstart', center(input)))
    input.dispatchEvent(touchEvent('touchcancel', center(input)))
    const afterCancel = touchEvent('touchend', center(input))
    input.dispatchEvent(afterCancel)
    expect(afterCancel.defaultPrevented).toBe(false)

    const withoutStart = touchEvent('touchend', center(input))
    input.dispatchEvent(withoutStart)
    expect(withoutStart.defaultPrevented).toBe(false)
    expect(document.activeElement).not.toBe(input)
  })

  it('ignores the touchstart that follows a pen pointerdown', async () => {
    await render({
      components,
      template: drawer(':modal="false"', '<input data-testid="input" type="text" />'),
    })
    const input = page.getByTestId('input').element() as HTMLInputElement
    const pointer = (type: string, pointerType: string) =>
      input.dispatchEvent(new PointerEvent(type, { bubbles: true, pointerType }))
    input.blur()
    // Vue skips events stamped in the same millisecond its listener was attached.
    await frames(1)

    pointer('pointerdown', 'pen')
    expect(tap(input).defaultPrevented).toBe(false)
    expect(document.activeElement).not.toBe(input)

    pointer('pointerdown', 'pen')
    pointer('pointerup', 'pen')
    expect(tap(input).defaultPrevented).toBe(true)
    expect(document.activeElement).toBe(input)
    input.blur()

    pointer('pointerdown', 'touch')
    expect(tap(input).defaultPrevented).toBe(true)
    expect(document.activeElement).toBe(input)
  })

  it('tracks drags on the viewport even when a descendant stops the touchmove', async () => {
    const addEventListener = vi.spyOn(EventTarget.prototype, 'addEventListener')
    await render({
      components,
      template: drawer(
        ':modal="false"',
        '<div data-testid="stopper" @touchmove.stop><input data-testid="input" type="text" /></div>',
      ),
    })
    const viewport = page.getByTestId('viewport').element()
    const input = page.getByTestId('input').element() as HTMLInputElement
    input.blur()
    const touchmoveListeners = addEventListener.mock.calls
      .map(([type, , options], i) => ({ type, options, target: addEventListener.mock.contexts[i] }))
      .filter(({ type }) => type === 'touchmove')
    expect(touchmoveListeners.some(({ target }) => target === document)).toBe(false)
    const onViewport = touchmoveListeners.find(({ target }) => target === viewport)
    expect(onViewport?.options).toMatchObject({ capture: true })
    expect((onViewport?.options as AddEventListenerOptions).passive).not.toBe(true)

    input.dispatchEvent(touchEvent('touchstart', center(input)))
    const moved = { clientX: center(input).clientX, clientY: center(input).clientY + 20 }
    const move = touchEvent('touchmove', moved)
    input.dispatchEvent(move)
    const touchEnd = touchEvent('touchend', center(input))
    input.dispatchEvent(touchEnd)
    expect(touchEnd.defaultPrevented).toBe(false)
    expect(document.activeElement).not.toBe(input)
  })

  it('lets a tap on the focused input through while the keyboard is open, refocuses it when closed', async () => {
    await render({
      components,
      template: drawer(':modal="false"', '<input data-testid="input" type="text" />'),
    })
    const input = page.getByTestId('input').element() as HTMLInputElement
    input.focus()
    visualViewport.resize(window.innerHeight - 300)
    await expect.poll(keyboardInset).toBe('300px')
    expect(tap(input).defaultPrevented).toBe(false)

    visualViewport.resize(window.innerHeight)
    await expect.poll(keyboardInset).toBe('0px')
    const blur = vi.fn()
    input.addEventListener('blur', blur)
    expect(tap(input).defaultPrevented).toBe(true)
    expect(blur).toHaveBeenCalledTimes(1)
    expect(document.activeElement).toBe(input)
  })

  it('overrides the incoming field geometry when focus moves natively with the keyboard open', async () => {
    await render({
      components,
      template: drawer(
        ':modal="false"',
        '<input data-testid="first" type="text" /><input data-testid="second" type="text" />',
      ),
    })
    const first = page.getByTestId('first').element() as HTMLInputElement
    const second = page.getByTestId('second').element() as HTMLInputElement
    first.focus()
    visualViewport.resize(window.innerHeight - 300)
    await expect.poll(keyboardInset).toBe('300px')

    let transformDuringFocusChange = ''
    let opacityDuringFocusChange = ''
    const onFocusOut = () => {
      transformDuringFocusChange = second.style.transform
      opacityDuringFocusChange = second.style.opacity
    }
    document.addEventListener('focusout', onFocusOut)
    const focusSpy = vi.spyOn(second, 'focus')
    const blurSpy = vi.spyOn(second, 'blur')
    let optionsDuringFocusIn: FocusOptions | undefined
    second.addEventListener('focusin', () => {
      optionsDuringFocusIn = focusSpy.mock.lastCall?.[0]
    })
    try {
      second.focus()
    } finally {
      document.removeEventListener('focusout', onFocusOut)
    }

    expect(transformDuringFocusChange).toMatch(/^translateY\(.+px\)$/)
    expect(opacityDuringFocusChange).toBe('0')
    expect(second.style.transform).toBe('')
    expect(second.style.opacity).toBe('')
    expect(optionsDuringFocusIn).toEqual({ preventScroll: true })
    expect(focusSpy).toHaveBeenCalledTimes(2)
    expect(blurSpy).not.toHaveBeenCalled()
    expect(document.activeElement).toBe(second)
    await frames(2)
    expect(keyboardInset()).toBe('300px')
  })

  it('does not override geometry or refocus for focus moves while the keyboard is closed', async () => {
    await render({
      components,
      template: drawer(
        ':modal="false"',
        '<input data-testid="first" type="text" /><input data-testid="second" type="text" />',
      ),
    })
    const first = page.getByTestId('first').element() as HTMLInputElement
    const second = page.getByTestId('second').element() as HTMLInputElement
    first.focus()
    let transform = 'unset'
    const onFocusOut = () => (transform = second.style.transform)
    document.addEventListener('focusout', onFocusOut)
    const focusSpy = vi.spyOn(second, 'focus')
    second.focus()
    document.removeEventListener('focusout', onFocusOut)
    expect(transform).toBe('')
    expect(focusSpy).toHaveBeenCalledTimes(1)
  })

  describe('window scroll restore', () => {
    let scrollY = 0
    beforeEach(() => {
      scrollY = 0
      vi.spyOn(window, 'scrollY', 'get').mockImplementation(() => scrollY)
    })

    it('pins the page of a modal drawer while the keyboard is open', async () => {
      await render({
        components,
        template: drawer('', '<input data-testid="input" type="text" />'),
      })
      const input = page.getByTestId('input').element() as HTMLInputElement
      input.focus()
      visualViewport.resize(window.innerHeight - 300)
      await expect.poll(keyboardInset).toBe('300px')

      const scrollTo = vi.spyOn(window, 'scrollTo').mockImplementation(() => {})
      scrollY = 120
      window.dispatchEvent(new Event('scroll'))
      expect(scrollTo).toHaveBeenCalledWith({ left: 0, top: 0, behavior: 'instant' })

      scrollTo.mockClear()
      input.blur()
      await frames(2)
      window.dispatchEvent(new Event('scroll'))
      expect(scrollTo).not.toHaveBeenCalled()
    })

    it('does not pin the page for a non-modal drawer or with the keyboard closed', async () => {
      await render({
        components,
        template: drawer(':modal="false"', '<input data-testid="input" type="text" />'),
      })
      const input = page.getByTestId('input').element() as HTMLInputElement
      input.focus()
      visualViewport.resize(window.innerHeight - 300)
      await expect.poll(keyboardInset).toBe('300px')
      const scrollTo = vi.spyOn(window, 'scrollTo').mockImplementation(() => {})
      scrollY = 120
      window.dispatchEvent(new Event('scroll'))
      expect(scrollTo).not.toHaveBeenCalled()
    })
  })
})

describe('Drawer.VirtualKeyboardProvider (Android)', () => {
  beforeEach(() => {
    setPlatformOverride({ ios: false, android: true })
    visualViewport = new FakeVisualViewport()
    vi.stubGlobal('visualViewport', visualViewport)
  })

  afterEach(() => {
    setPlatformOverride(null)
    vi.unstubAllGlobals()
    vi.restoreAllMocks()
  })

  it('lets a tap on the focused input through even with no keyboard detected', async () => {
    await render({
      components,
      template: drawer(':modal="false"', '<input data-testid="input" type="text" />'),
    })
    const input = page.getByTestId('input').element() as HTMLInputElement
    input.focus()
    expect(tap(input).defaultPrevented).toBe(false)
  })

  it('leaves a visible field in place instead of centering it', async () => {
    const H = window.innerHeight
    await render({
      components,
      template: drawer(
        ':modal="false"',
        `<DrawerContent data-testid="scroll" style="height: 420px; overflow-y: auto">
          <input data-testid="input" type="text" /><div style="height: 900px"></div>
        </DrawerContent>`,
      ),
    })
    const scroll = page.getByTestId('scroll').element() as HTMLElement
    const input = page.getByTestId('input').element() as HTMLInputElement
    const scrollTo = vi.spyOn(scroll, 'scrollTo')
    scroll.getBoundingClientRect = () => new DOMRect(0, H - 500, 320, 420)
    input.getBoundingClientRect = () => new DOMRect(0, H - 480, 320, 40)
    input.focus()
    visualViewport.resize(H - 300)
    await expect.poll(keyboardInset).toBe('300px')
    await frames(4)
    expect(scrollTo).not.toHaveBeenCalled()
  })
})
