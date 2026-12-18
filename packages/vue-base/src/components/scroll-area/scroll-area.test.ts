import { describe, expect, it } from 'vitest'
import { page, userEvent } from 'vitest/browser'
import { render } from 'vitest-browser-vue'
import * as ScrollArea from '.'
import DirectionProvider from '../direction-provider/DirectionProvider.vue'

const components = {
  SaRoot: ScrollArea.Root,
  SaViewport: ScrollArea.Viewport,
  SaContent: ScrollArea.Content,
  SaScrollbar: ScrollArea.Scrollbar,
  SaThumb: ScrollArea.Thumb,
  SaCorner: ScrollArea.Corner,
  DirectionProvider,
}

interface FixtureOptions {
  width?: number
  height?: number
  rootProps?: string
  scrollbars?: string
}

function renderArea({
  width = 100,
  height = 500,
  rootProps = '',
  scrollbars = `
    <SaScrollbar data-testid="scrollbar-y" style="width: 10px">
      <SaThumb data-testid="thumb-y" />
    </SaScrollbar>`,
}: FixtureOptions = {}) {
  return render({
    components,
    template: `
      <SaRoot data-testid="root" ${rootProps} style="width: 100px; height: 100px">
        <SaViewport data-testid="viewport" style="width: 100%; height: 100%">
          <SaContent data-testid="content">
            <div style="width: ${width}px; height: ${height}px">Scrollable</div>
          </SaContent>
        </SaViewport>
        ${scrollbars}
        <SaCorner data-testid="corner" />
      </SaRoot>`,
  })
}

const el = (id: string) => page.getByTestId(id).element() as HTMLElement
const viewport = () => el('viewport')

describe('ScrollArea', () => {
  describe('rendering & ARIA', () => {
    it('renders the parts with presentation roles and a focusable viewport when scrollable', async () => {
      await renderArea()
      await expect.element(page.getByTestId('thumb-y')).toBeInTheDocument()
      expect(el('root').getAttribute('role')).toBe('presentation')
      expect(viewport().getAttribute('role')).toBe('presentation')
      expect(el('content').getAttribute('role')).toBe('presentation')
      await expect.element(page.getByTestId('viewport')).toHaveAttribute('tabindex', '0')
      expect(getComputedStyle(viewport()).overflow).toBe('scroll')
      expect(getComputedStyle(viewport()).scrollbarWidth).toBe('none')
      expect(getComputedStyle(el('root')).position).toBe('relative')
    })

    it('does not render scrollbars without overflow unless keepMounted', async () => {
      await renderArea({
        height: 50,
        scrollbars: `
          <SaScrollbar data-testid="scrollbar-y"><SaThumb /></SaScrollbar>
          <SaScrollbar data-testid="scrollbar-x" orientation="horizontal" keep-mounted><SaThumb /></SaScrollbar>`,
      })
      await expect.element(page.getByTestId('scrollbar-x')).toBeInTheDocument()
      await expect.element(page.getByTestId('scrollbar-y')).not.toBeInTheDocument()
      await expect.element(page.getByTestId('viewport')).not.toHaveAttribute('tabindex')
      await expect.element(page.getByTestId('root')).not.toHaveAttribute('data-has-overflow-y')
      await expect.element(page.getByTestId('corner')).not.toBeInTheDocument()
    })

    it('supports as/asChild and exposes state to slots', async () => {
      await render({
        components,
        template: `
          <SaRoot as="section" data-testid="root" style="width: 100px; height: 100px" v-slot="{ hasOverflowY }">
            <SaViewport as-child>
              <ul data-testid="viewport" style="height: 100px; margin: 0"><li style="height: 300px">x</li></ul>
            </SaViewport>
            <span data-testid="state">{{ hasOverflowY ? 'overflow' : 'none' }}</span>
          </SaRoot>`,
      })
      expect(el('root').tagName).toBe('SECTION')
      expect(viewport().tagName).toBe('UL')
      await expect.element(page.getByTestId('state')).toHaveTextContent('overflow')
    })
  })

  describe('data attributes & CSS variables', () => {
    it('sets overflow attributes on root, viewport, content and scrollbar', async () => {
      await renderArea()
      for (const id of ['root', 'viewport', 'content', 'scrollbar-y']) {
        await expect.element(page.getByTestId(id)).toHaveAttribute('data-has-overflow-y', '')
        await expect.element(page.getByTestId(id)).toHaveAttribute('data-overflow-y-end', '')
        await expect.element(page.getByTestId(id)).not.toHaveAttribute('data-overflow-y-start')
        await expect.element(page.getByTestId(id)).not.toHaveAttribute('data-has-overflow-x')
      }
      await expect
        .element(page.getByTestId('scrollbar-y'))
        .toHaveAttribute('data-orientation', 'vertical')
    })

    it('updates overflow edges and CSS variables on scroll', async () => {
      await renderArea()
      await expect.element(page.getByTestId('viewport')).toHaveAttribute('data-overflow-y-end')
      expect(viewport().style.getPropertyValue('--scroll-area-overflow-y-end')).toBe('400px')
      viewport().scrollTop = 150
      await expect.element(page.getByTestId('root')).toHaveAttribute('data-overflow-y-start', '')
      await expect.element(page.getByTestId('root')).toHaveAttribute('data-overflow-y-end', '')
      expect(viewport().style.getPropertyValue('--scroll-area-overflow-y-start')).toBe('150px')
      expect(viewport().style.getPropertyValue('--scroll-area-overflow-y-end')).toBe('250px')
      viewport().scrollTop = 400
      await expect.element(page.getByTestId('root')).not.toHaveAttribute('data-overflow-y-end')
    })

    it('does not inherit overflow CSS variables into children unless they opt in', async () => {
      render({
        components,
        template: `
          <SaRoot style="width: 100px; height: 100px">
            <SaViewport data-testid="viewport" style="width: 100%; height: 100%">
              <SaContent data-testid="content">
                <div data-testid="plain" style="height: 500px">Scrollable</div>
                <div data-testid="opt-in" style="--scroll-area-overflow-y-end: inherit">x</div>
              </SaContent>
            </SaViewport>
          </SaRoot>`,
      })
      await expect.element(page.getByTestId('viewport')).toHaveAttribute('data-overflow-y-end')
      const read = (id: string) =>
        getComputedStyle(el(id)).getPropertyValue('--scroll-area-overflow-y-end')
      await expect.poll(() => read('viewport')).not.toBe('0px')
      expect(read('content')).toBe('0px')
      expect(read('plain')).toBe('0px')
      el('content').style.setProperty('--scroll-area-overflow-y-end', 'inherit')
      expect(read('content')).toBe(read('viewport'))
      expect(read('opt-in')).toBe(read('viewport'))
      expect(read('plain')).toBe('0px')
    })

    it('respects overflowEdgeThreshold', async () => {
      await renderArea({ rootProps: `:overflow-edge-threshold="{ yStart: 50 }"` })
      await expect.element(page.getByTestId('root')).toHaveAttribute('data-has-overflow-y')
      viewport().scrollTop = 40
      await expect
        .poll(() => viewport().style.getPropertyValue('--scroll-area-overflow-y-start'))
        .toBe('40px')
      expect(el('root').hasAttribute('data-overflow-y-start')).toBe(false)
      viewport().scrollTop = 60
      await expect.element(page.getByTestId('root')).toHaveAttribute('data-overflow-y-start', '')
    })

    it('sizes and positions the thumb', async () => {
      await renderArea()
      await expect
        .poll(() => el('scrollbar-y').style.getPropertyValue('--scroll-area-thumb-height'))
        .toBe('20px')
      expect(el('thumb-y').offsetHeight).toBe(20)
      viewport().scrollTop = 200
      await expect.poll(() => el('thumb-y').style.transform).toBe('translate3d(0px, 40px, 0px)')
      expect(el('thumb-y').getAttribute('data-orientation')).toBe('vertical')
    })

    it('renders the corner and corner variables when both scrollbars are visible', async () => {
      await renderArea({
        width: 300,
        scrollbars: `
          <SaScrollbar data-testid="scrollbar-y" style="width: 10px"><SaThumb /></SaScrollbar>
          <SaScrollbar data-testid="scrollbar-x" orientation="horizontal" style="height: 8px">
            <SaThumb data-testid="thumb-x" />
          </SaScrollbar>`,
      })
      await expect.element(page.getByTestId('corner')).toBeInTheDocument()
      expect(el('corner').offsetWidth).toBe(10)
      expect(el('corner').offsetHeight).toBe(8)
      expect(el('root').style.getPropertyValue('--scroll-area-corner-width')).toBe('10px')
      expect(el('root').style.getPropertyValue('--scroll-area-corner-height')).toBe('8px')
      expect(el('scrollbar-x').offsetWidth).toBe(90)
      await expect.element(page.getByTestId('root')).toHaveAttribute('data-has-overflow-x', '')
      await expect.element(page.getByTestId('root')).toHaveAttribute('data-overflow-x-end', '')
    })

    it('handles RTL horizontal scrolling', async () => {
      await render({
        components,
        template: `
          <DirectionProvider direction="rtl">
            <div dir="rtl">
              <SaRoot data-testid="root" style="width: 100px; height: 100px">
                <SaViewport data-testid="viewport" style="height: 100%">
                  <SaContent><div style="width: 400px; height: 50px">wide</div></SaContent>
                </SaViewport>
              </SaRoot>
            </div>
          </DirectionProvider>`,
      })
      await expect.element(page.getByTestId('root')).toHaveAttribute('data-overflow-x-end', '')
      expect(el('root').hasAttribute('data-overflow-x-start')).toBe(false)
      viewport().scrollLeft = -300
      await expect.element(page.getByTestId('root')).toHaveAttribute('data-overflow-x-start', '')
      await expect.element(page.getByTestId('root')).not.toHaveAttribute('data-overflow-x-end')
    })
  })

  describe('keyboard', () => {
    it('scrolls the focused viewport natively and sets data-scrolling temporarily', async () => {
      await renderArea()
      await expect.element(page.getByTestId('viewport')).toHaveAttribute('tabindex', '0')
      viewport().focus()
      await userEvent.keyboard('{End}')
      await expect.poll(() => viewport().scrollTop).toBe(400)
      await expect.element(page.getByTestId('root')).toHaveAttribute('data-scrolling', '')
      await expect.element(page.getByTestId('scrollbar-y')).toHaveAttribute('data-scrolling', '')
      await expect.element(page.getByTestId('thumb-y')).toHaveAttribute('data-scrolling', '')
      await expect.element(page.getByTestId('root')).not.toHaveAttribute('data-scrolling')
    })

    it('does not set data-scrolling for programmatic scrolls', async () => {
      await renderArea()
      viewport().scrollTop = 100
      await expect.element(page.getByTestId('root')).toHaveAttribute('data-overflow-y-start')
      expect(el('root').hasAttribute('data-scrolling')).toBe(false)
    })
  })

  describe('pointer', () => {
    it('sets data-hovering on scrollbars while the pointer is over the root', async () => {
      await renderArea()
      await userEvent.hover(page.getByTestId('viewport'))
      await expect.element(page.getByTestId('scrollbar-y')).toHaveAttribute('data-hovering', '')
      await userEvent.unhover(page.getByTestId('viewport'))
      await expect.element(page.getByTestId('scrollbar-y')).not.toHaveAttribute('data-hovering')
    })

    it('jumps to the pressed position on the track', async () => {
      await renderArea()
      await expect.element(page.getByTestId('thumb-y')).toBeInTheDocument()
      await userEvent.click(page.getByTestId('scrollbar-y'), { position: { x: 5, y: 95 } })
      await expect.poll(() => viewport().scrollTop).toBe(400)
      await userEvent.click(page.getByTestId('scrollbar-y'), { position: { x: 5, y: 2 } })
      await expect.poll(() => viewport().scrollTop).toBe(0)
    })

    it('scrolls by dragging the thumb', async () => {
      await renderArea()
      await expect
        .poll(() => el('scrollbar-y').style.getPropertyValue('--scroll-area-thumb-height'))
        .toBe('20px')
      await userEvent.dragAndDrop(page.getByTestId('thumb-y'), page.getByTestId('scrollbar-y'), {
        sourcePosition: { x: 5, y: 10 },
        targetPosition: { x: 5, y: 50 },
      })
      await expect.poll(() => viewport().scrollTop).toBe(200)
      await expect.element(page.getByTestId('root')).toHaveAttribute('data-overflow-y-start')
    })

    it('scrolls the viewport when wheeling over the scrollbar', async () => {
      await renderArea()
      await expect.element(page.getByTestId('thumb-y')).toBeInTheDocument()
      el('scrollbar-y').dispatchEvent(
        new WheelEvent('wheel', { deltaY: 120, bubbles: true, cancelable: true }),
      )
      await expect.poll(() => viewport().scrollTop).toBe(120)
    })
  })
  describe('parity additions', () => {
    it('exposes cornerHidden and overflow* names in slot state', async () => {
      await render({
        components,
        template: `
          <SaRoot style="width: 100px; height: 100px" v-slot="{ cornerHidden, overflowYEnd, hasOverflowY }">
            <SaViewport style="width: 100%; height: 100%"><div style="height: 300px">x</div></SaViewport>
            <SaScrollbar style="width: 10px"><SaThumb /></SaScrollbar>
            <i data-testid="state">{{ cornerHidden }}|{{ overflowYEnd }}|{{ hasOverflowY }}</i>
          </SaRoot>`,
      })
      await expect.element(page.getByTestId('state')).toHaveTextContent('true|true|true')
    })

    it('reports cornerHidden=false when both scrollbars are visible', async () => {
      await render({
        components,
        template: `
          <SaRoot style="width: 100px; height: 100px" v-slot="{ cornerHidden }">
            <SaViewport style="width: 100%; height: 100%"><div style="width: 300px; height: 300px">x</div></SaViewport>
            <SaScrollbar style="width: 10px"><SaThumb /></SaScrollbar>
            <SaScrollbar orientation="horizontal" style="height: 10px"><SaThumb /></SaScrollbar>
            <i data-testid="state">{{ cornerHidden }}</i>
          </SaRoot>`,
      })
      await expect.element(page.getByTestId('state')).toHaveTextContent('false')
    })

    it('uses Base UI class names for the scrollbar-hiding stylesheet', async () => {
      await renderArea()
      expect(viewport().classList.contains('base-ui-disable-scrollbar')).toBe(true)
      expect(el('content').classList.contains('base-ui-scroll-area-content')).toBe(true)
      const sheet = document.getElementById('data-base-ui-scroll-area-viewport')
      expect(sheet?.textContent).toContain('.base-ui-disable-scrollbar')
      expect(getComputedStyle(viewport()).scrollbarWidth).toBe('none')
    })

    it('exports the Base UI public types', () => {
      const hidden: ScrollArea.HiddenState = { x: true, y: false, corner: true }
      const size: ScrollArea.Size = { width: 1, height: 2 }
      const coords: ScrollArea.Coords = { x: 3, y: 4 }
      const corner: ScrollArea.ScrollAreaCornerState = {}
      expect([hidden, size, coords, corner]).toHaveLength(4)
    })

    it('exports Base UI data attribute and CSS variable maps', () => {
      expect(ScrollArea.ScrollAreaRootCssVariables.scrollAreaCornerHeight).toBe(
        '--scroll-area-corner-height',
      )
      expect(ScrollArea.ScrollAreaScrollbarDataAttributes.hovering).toBe('data-hovering')
    })
  })
})
