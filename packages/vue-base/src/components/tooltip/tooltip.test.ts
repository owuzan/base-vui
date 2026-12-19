import { describe, expect, expectTypeOf, it, vi } from 'vitest'
import { page, userEvent } from 'vitest/browser'
import { render } from 'vitest-browser-vue'
import { ref } from 'vue'
import * as Popover from '../popover'
import * as Tooltip from '.'
import type {
  TooltipPortalState,
  TooltipProviderState,
  TooltipOpenChangeDetails,
  TooltipOpenChangeReason,
  TooltipRootChangeEventDetails,
  TooltipRootChangeEventReason,
} from '../../index'

const components = {
  TooltipProvider: Tooltip.Provider,
  TooltipRoot: Tooltip.Root,
  TooltipTrigger: Tooltip.Trigger,
  TooltipPortal: Tooltip.Portal,
  TooltipPositioner: Tooltip.Positioner,
  TooltipPopup: Tooltip.Popup,
  TooltipArrow: Tooltip.Arrow,
  TooltipViewport: Tooltip.Viewport,
}

const sleep = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms))

function tooltip(name: string, root = '', trigger = '', extra = '') {
  return `
    <TooltipRoot ${root}>
      <TooltipTrigger ${trigger}>${name}</TooltipTrigger>
      <TooltipPortal ${extra}>
        <TooltipPositioner data-testid="${name}-positioner" :side-offset="6">
          <TooltipPopup data-testid="${name}-popup">${name} tip<TooltipArrow data-testid="${name}-arrow" /></TooltipPopup>
        </TooltipPositioner>
      </TooltipPortal>
    </TooltipRoot>`
}

function renderTooltip(template: string, setup?: () => Record<string, unknown>) {
  return render({
    components,
    setup,
    template: `<div style="padding: 80px">${template}</div><button data-testid="outside">outside</button>`,
  })
}

const trigger = (name = 'A') => page.getByRole('button', { name, exact: true })
const popup = (name = 'A') => page.getByTestId(`${name}-popup`)

describe('Tooltip', () => {
  describe('rendering and ARIA', () => {
    it('renders role=tooltip described by the trigger while open', async () => {
      await renderTooltip(tooltip('A', '', ':delay="0"'))
      await expect.element(trigger()).not.toHaveAttribute('aria-describedby')
      await expect.element(trigger()).toHaveAttribute('type', 'button')
      await userEvent.hover(trigger())
      const tip = page.getByRole('tooltip')
      await expect.element(tip).toBeVisible()
      await expect.element(trigger()).toHaveAccessibleDescription('A tip')
      expect(trigger().element().getAttribute('aria-describedby')).toBe(tip.element().id)
    })
  })

  describe('hover', () => {
    it('opens after the delay and closes after closeDelay', async () => {
      const onOpenChange = vi.fn()
      await renderTooltip(
        tooltip('A', '@open-change="onOpenChange"', ':delay="250" :close-delay="250"'),
        () => ({ onOpenChange }),
      )
      await userEvent.hover(trigger())
      await sleep(20)
      expect(popup().query()).toBeNull()
      await expect.element(popup()).toBeVisible()
      expect(onOpenChange).toHaveBeenLastCalledWith(
        true,
        expect.objectContaining({ reason: 'trigger-hover', trigger: trigger().element() }),
      )
      await expect.element(trigger()).toHaveAttribute('data-popup-open', '')
      await userEvent.hover(page.getByTestId('outside'))
      await sleep(20)
      expect(popup().query()).not.toBeNull()
      await expect.element(popup()).not.toBeInTheDocument()
      expect(onOpenChange).toHaveBeenLastCalledWith(
        false,
        expect.objectContaining({ reason: 'trigger-hover' }),
      )
    })

    it('uses a 600ms default delay', async () => {
      await renderTooltip(tooltip('A'))
      await userEvent.hover(trigger())
      await sleep(300)
      expect(popup().query()).toBeNull()
      await expect.element(popup()).toBeVisible()
    })

    it('keeps a hoverable popup open while the pointer is over it', async () => {
      await renderTooltip(tooltip('A', '', ':delay="0"'))
      await userEvent.hover(trigger())
      await expect.element(popup()).toBeVisible()
      await userEvent.hover(popup())
      await sleep(50)
      await expect.element(popup()).toBeVisible()
      await userEvent.hover(page.getByTestId('outside'))
      await expect.element(popup()).not.toBeInTheDocument()
    })

    it('disableHoverablePopup closes when leaving the trigger', async () => {
      await renderTooltip(tooltip('A', 'disable-hoverable-popup', ':delay="0"'))
      await userEvent.hover(trigger())
      await expect.element(popup()).toBeVisible()
      await userEvent.hover(popup(), { force: true })
      await expect.element(popup()).not.toBeInTheDocument()
    })
    it('keeps the popup hoverable while tracking the cursor on one axis', async () => {
      await renderTooltip(tooltip('A', 'track-cursor-axis="x"', ':delay="0"'))
      await userEvent.hover(trigger())
      await expect.element(popup()).toBeVisible()
      await expect
        .element(page.getByTestId('A-positioner'))
        .toHaveAttribute('data-instant', 'tracking-cursor')
      await userEvent.hover(popup())
      await sleep(50)
      await expect.element(popup()).toBeVisible()
    })

    it('trackCursorAxis="both" closes when leaving the trigger', async () => {
      await renderTooltip(tooltip('A', 'track-cursor-axis="both"', ':delay="0"'))
      await userEvent.hover(trigger())
      await expect.element(popup()).toBeVisible()
      await userEvent.hover(popup(), { force: true })
      await expect.element(popup()).not.toBeInTheDocument()
    })

    it('a nested trigger closes the parent hover tooltip, which reopens on return', async () => {
      const onOuterChange = vi.fn()
      await renderTooltip(
        `<TooltipRoot @open-change="onOuterChange">
          <TooltipTrigger as="div" data-testid="outer" :delay="0" style="padding: 30px">
            Outer${tooltip('Inner', '', ':delay="0"')}
          </TooltipTrigger>
          <TooltipPortal>
            <TooltipPositioner side="left"><TooltipPopup data-testid="outer-popup">outer tip</TooltipPopup></TooltipPositioner>
          </TooltipPortal>
        </TooltipRoot>`,
        () => ({ onOuterChange }),
      )
      const outer = page.getByTestId('outer')
      await userEvent.hover(outer, { position: { x: 5, y: 5 } })
      await expect.element(popup('outer')).toBeVisible()
      await userEvent.hover(trigger('Inner'))
      await expect.element(popup('Inner')).toBeVisible()
      await expect.element(popup('outer')).not.toBeInTheDocument()
      expect(onOuterChange).toHaveBeenLastCalledWith(
        false,
        expect.objectContaining({ reason: 'trigger-hover' }),
      )
      await userEvent.hover(outer, { position: { x: 5, y: 5 } })
      await expect.element(popup('outer')).toBeVisible()
      await expect.element(popup('Inner')).not.toBeInTheDocument()
    })

    it('a nested trigger entered directly does not open the parent tooltip', async () => {
      await renderTooltip(
        `<TooltipRoot>
          <TooltipTrigger as="div" :delay="0" style="padding: 30px">
            Outer${tooltip('Inner', '', ':delay="0"')}
          </TooltipTrigger>
          <TooltipPortal>
            <TooltipPositioner><TooltipPopup data-testid="outer-popup">outer tip</TooltipPopup></TooltipPositioner>
          </TooltipPortal>
        </TooltipRoot>`,
      )
      await userEvent.hover(trigger('Inner'))
      await expect.element(popup('Inner')).toBeVisible()
      await sleep(50)
      expect(popup('outer').query()).toBeNull()
    })
  })

  describe('focus and keyboard', () => {
    it('opens instantly on keyboard focus with data-instant="focus" and closes on blur', async () => {
      await renderTooltip(`<button>before</button>${tooltip('A')}`)
      await userEvent.click(page.getByRole('button', { name: 'before' }))
      await userEvent.tab()
      await expect.element(popup()).toBeVisible()
      await expect.element(popup()).toHaveAttribute('data-instant', 'focus')
      await expect
        .element(page.getByTestId('A-positioner'))
        .toHaveAttribute('data-instant', 'focus')
      await userEvent.tab()
      await expect.element(popup()).not.toBeInTheDocument()
    })

    it('does not open on mouse focus (click)', async () => {
      await renderTooltip(tooltip('A', '', ':delay="200"'))
      await userEvent.click(trigger())
      await sleep(30)
      expect(popup().query()).toBeNull()
    })

    it('closes on Escape with data-instant="dismiss"', async () => {
      const onOpenChange = vi.fn()
      await renderTooltip(tooltip('A', '@open-change="onOpenChange"', ':delay="0"'), () => ({
        onOpenChange,
      }))
      await userEvent.hover(trigger())
      await expect.element(popup()).toBeVisible()
      await userEvent.keyboard('{Escape}')
      await expect.element(popup()).not.toBeInTheDocument()
      expect(onOpenChange).toHaveBeenLastCalledWith(
        false,
        expect.objectContaining({ reason: 'escape-key' }),
      )
    })

    it('closes on trigger click unless closeOnClick is false', async () => {
      await renderTooltip(
        tooltip('A', '', ':delay="0"') + tooltip('B', '', ':delay="0" :close-on-click="false"'),
      )
      await userEvent.hover(trigger())
      await expect.element(popup()).toBeVisible()
      await userEvent.click(trigger())
      await expect.element(popup()).not.toBeInTheDocument()
      await userEvent.hover(trigger('B'))
      await expect.element(popup('B')).toBeVisible()
      await userEvent.click(trigger('B'))
      await sleep(30)
      await expect.element(popup('B')).toBeVisible()
    })
  })

  describe('state', () => {
    it('is controlled with v-model:open', async () => {
      const open = ref(false)
      await renderTooltip(tooltip('A', 'v-model:open="open"', ':delay="0"'), () => ({ open }))
      open.value = true
      await expect.element(popup()).toBeVisible()
      await userEvent.keyboard('{Escape}')
      await expect.element(popup()).not.toBeInTheDocument()
      expect(open.value).toBe(false)
      await userEvent.hover(trigger())
      await expect.poll(() => open.value).toBe(true)
    })

    it('supports defaultOpen', async () => {
      await renderTooltip(tooltip('A', 'default-open'))
      await expect.element(popup()).toBeVisible()
    })
  })

  describe('disabled', () => {
    it('Root disabled prevents opening and closes an open tooltip', async () => {
      const disabled = ref(false)
      await renderTooltip(tooltip('A', ':disabled="disabled"', ':delay="0"'), () => ({ disabled }))
      await userEvent.hover(trigger())
      await expect.element(popup()).toBeVisible()
      disabled.value = true
      await expect.element(popup()).not.toBeInTheDocument()
      await expect.element(trigger()).toHaveAttribute('data-trigger-disabled', '')
      await userEvent.hover(page.getByTestId('outside'))
      await userEvent.hover(trigger())
      await sleep(30)
      expect(popup().query()).toBeNull()
    })

    it('closes a tooltip that is open while disabled on mount', async () => {
      const onOpenChange = vi.fn()
      await renderTooltip(
        tooltip('A', 'default-open disabled @open-change="onOpenChange"'),
        () => ({
          onOpenChange,
        }),
      )
      await sleep(30)
      expect(popup().query()).toBeNull()
      expect(onOpenChange).toHaveBeenCalledWith(
        false,
        expect.objectContaining({ reason: 'disabled' }),
      )
    })

    it('requests a close when controlled open while disabled', async () => {
      const open = ref(true)
      await renderTooltip(tooltip('A', 'v-model:open="open" disabled'), () => ({ open }))
      await expect.poll(() => open.value).toBe(false)
      await expect.element(popup()).not.toBeInTheDocument()
    })

    it('Trigger disabled keeps the element enabled but never opens', async () => {
      await renderTooltip(tooltip('A', '', 'disabled :delay="0"'))
      await expect.element(trigger()).toBeEnabled()
      await expect.element(trigger()).toHaveAttribute('data-trigger-disabled', '')
      await userEvent.hover(trigger())
      await sleep(30)
      expect(popup().query()).toBeNull()
    })
  })

  describe('Provider', () => {
    it('opens adjacent tooltips instantly and closes the previous one', async () => {
      await renderTooltip(
        `<TooltipProvider :delay="500" :timeout="250">${tooltip('A')}${tooltip('B')}</TooltipProvider>`,
      )
      await userEvent.hover(trigger('A'))
      await sleep(60)
      expect(popup('A').query()).toBeNull()
      await expect.element(popup('A')).toBeVisible()
      expect(popup('A').element().hasAttribute('data-instant')).toBe(false)
      await userEvent.hover(trigger('B'))
      await expect.element(popup('B'), { timeout: 300 }).toBeVisible()
      await expect.element(popup('B')).toHaveAttribute('data-instant', 'delay')
      await expect.element(popup('A')).not.toBeInTheDocument()

      await userEvent.hover(page.getByTestId('outside'))
      await expect.element(popup('B')).not.toBeInTheDocument()
      await sleep(350)
      await userEvent.hover(trigger('A'))
      await sleep(60)
      expect(popup('A').query()).toBeNull()
      await expect.element(popup('A')).toBeVisible()
    })

    it('applies the provider closeDelay', async () => {
      await renderTooltip(
        `<TooltipProvider :delay="0" :close-delay="300">${tooltip('A')}</TooltipProvider>`,
      )
      await userEvent.hover(trigger())
      await expect.element(popup()).toBeVisible()
      await userEvent.hover(page.getByTestId('outside'))
      await sleep(40)
      expect(popup().query()).not.toBeNull()
      await expect.element(popup()).not.toBeInTheDocument()
    })
  })

  describe('positioning and data attributes', () => {
    it('defaults to the top side and sets data attributes', async () => {
      await renderTooltip(tooltip('A', 'default-open'))
      const positioner = page.getByTestId('A-positioner')
      await expect.element(positioner).toHaveAttribute('data-side', 'top')
      await expect.element(positioner).toHaveAttribute('data-align', 'center')
      await expect.element(positioner).toHaveAttribute('data-open', '')
      await expect.element(popup()).toHaveAttribute('data-side', 'top')
      await expect.element(popup()).toHaveAttribute('data-open', '')
      await expect.element(page.getByTestId('A-arrow')).toHaveAttribute('data-side', 'top')
      await expect
        .poll(
          () =>
            trigger().element().getBoundingClientRect().top -
            positioner.element().getBoundingClientRect().bottom,
        )
        .toBeCloseTo(6, 0)
    })

    it('trackCursorAxis="x" follows the cursor horizontally', async () => {
      await renderTooltip(
        tooltip('A', 'track-cursor-axis="x"', ':delay="0" style="width: 300px; height: 30px"'),
      )
      await userEvent.hover(trigger(), { position: { x: 20, y: 10 } })
      await expect.element(popup()).toBeVisible()
      const center = () => {
        const r = page.getByTestId('A-positioner').element().getBoundingClientRect()
        return r.left + r.width / 2 - trigger().element().getBoundingClientRect().left
      }
      await expect.poll(center).toBeGreaterThan(15)
      const first = center()
      expect(first).toBeLessThan(25)
      await userEvent.hover(trigger(), { position: { x: 250, y: 10 } })
      await expect.poll(() => center() - first).toBeCloseTo(230, 0)
    })

    it('keepMounted keeps a hidden popup in the DOM', async () => {
      await renderTooltip(tooltip('A', '', ':delay="0"', 'keep-mounted'))
      await expect.element(popup()).toBeInTheDocument()
      await expect.element(popup()).not.toBeVisible()
      await expect.element(popup()).toHaveAttribute('data-closed', '')
    })
  })

  describe('transitions', () => {
    it('applies ending style and emits openChangeComplete', async () => {
      const onComplete = vi.fn()
      await render({
        components,
        setup: () => ({ onComplete }),
        template: `
          ${tooltip('A', '@open-change-complete="onComplete"', ':delay="0"').replace('<TooltipPopup', '<TooltipPopup class="anim"')}
          <button data-testid="outside">outside</button>
          <component is="style">.anim { transition: opacity 80ms } .anim[data-starting-style], .anim[data-ending-style] { opacity: 0 }</component>`,
      })
      await userEvent.hover(trigger())
      await expect.poll(() => onComplete.mock.calls).toEqual([[true]])
      await userEvent.hover(page.getByTestId('outside'))
      await expect.element(popup()).toHaveAttribute('data-ending-style', '')
      await expect.element(popup()).not.toBeInTheDocument()
      expect(onComplete).toHaveBeenLastCalledWith(false)
    })
  })

  describe('layers', () => {
    it('inside a popover, Escape closes the tooltip before the popover', async () => {
      const logs: string[] = []
      await render({
        components: {
          ...components,
          PopoverRoot: Popover.Root,
          PopoverTrigger: Popover.Trigger,
          PopoverPortal: Popover.Portal,
          PopoverPositioner: Popover.Positioner,
          PopoverPopup: Popover.Popup,
        },
        setup: () => ({
          log: (o: boolean, d: { reason: string }) => logs.push(`${o}:${d.reason}`),
        }),
        template: `
          <PopoverRoot @open-change="log">
            <PopoverTrigger>Open</PopoverTrigger>
            <PopoverPortal><PopoverPositioner>
              <PopoverPopup data-testid="popover">${tooltip('A', '', ':delay="0"')}</PopoverPopup>
            </PopoverPositioner></PopoverPortal>
          </PopoverRoot>`,
      })
      await userEvent.click(page.getByRole('button', { name: 'Open' }))
      await userEvent.hover(trigger())
      await expect.element(popup()).toBeVisible()
      await userEvent.click(popup())
      await expect.element(page.getByTestId('popover')).toBeVisible()
      await userEvent.keyboard('{Escape}')
      await expect.element(popup()).not.toBeInTheDocument()
      expect(logs).toEqual(['true:trigger-press'])
      await expect.element(page.getByTestId('popover')).toBeVisible()
      await userEvent.keyboard('{Escape}')
      await expect.element(page.getByTestId('popover')).not.toBeInTheDocument()
    })
  })

  describe('Viewport', () => {
    it('wraps the popup content in a current container', async () => {
      await render({
        components: { ...components, TooltipViewport: Tooltip.Viewport },
        template: `<TooltipRoot default-open><TooltipTrigger>T</TooltipTrigger><TooltipPortal><TooltipPositioner><TooltipPopup><TooltipViewport data-testid="viewport">Body</TooltipViewport></TooltipPopup></TooltipPositioner></TooltipPortal></TooltipRoot>`,
      })
      const viewport = page.getByTestId('viewport')
      await expect.element(viewport).toBeInTheDocument()
      expect(viewport.element().querySelector('[data-current]')?.textContent).toBe('Body')
    })

    it('throws outside Root', async () => {
      await expect(render(Tooltip.Viewport)).rejects.toThrow(/Tooltip.Root/)
    })
  })

  describe('handle', () => {
    it('types the root slot payload from the handle', () => {
      type Member = { name: string }
      type Root = typeof Tooltip.Root<Member>
      type Slots = NonNullable<ReturnType<Root>['__ctx']>['slots']
      type SlotState = Parameters<NonNullable<Slots['default']>>[0]
      expectTypeOf<SlotState['payload']>().toEqualTypeOf<Member | undefined>()
    })

    it('exports Handle as a constructible class that createHandle instantiates', async () => {
      const created = Tooltip.createHandle<string>()
      expect(created).toBeInstanceOf(Tooltip.Handle)
      expect(Tooltip.Handle).toBe(Tooltip.TooltipHandle)
      expectTypeOf(created).toEqualTypeOf<Tooltip.Handle<string>>()
      const handle = new Tooltip.Handle<string>()
      expect(handle.isOpen).toBe(false)
      await render({
        components,
        setup: () => ({ handle }),
        template: `
        <TooltipTrigger :handle="handle" :payload="'detached'" id="h1">One</TooltipTrigger>
        <TooltipRoot :handle="handle" v-slot="{ payload }">
          <TooltipPortal><TooltipPositioner><TooltipPopup data-testid="popup">Payload: {{ payload }}</TooltipPopup></TooltipPositioner></TooltipPortal>
        </TooltipRoot>`,
      })
      handle.open('h1')
      await expect.element(page.getByTestId('popup')).toHaveTextContent('Payload: detached')
      expect(handle.isOpen).toBe(true)
      expect(() => handle.open('missing')).toThrow(/TooltipHandle.open\(\)/)
      handle.close()
      await expect.element(page.getByTestId('popup')).not.toBeInTheDocument()
    })

    it('connects detached triggers, passes payloads and opens imperatively', async () => {
      const handle = Tooltip.createHandle<string>()
      await render({
        components: components,
        setup: () => ({ handle }),
        template: `
        <TooltipTrigger :handle="handle" :payload="'first'" id="t1">One</TooltipTrigger>
        <TooltipTrigger :handle="handle" :payload="'second'" id="t2">Two</TooltipTrigger>
        <TooltipRoot :handle="handle" v-slot="{ payload }">
          <TooltipPortal><TooltipPositioner><TooltipPopup data-testid="popup">Payload: {{ payload }}</TooltipPopup></TooltipPositioner></TooltipPortal>
        </TooltipRoot>`,
      })
      handle.open('t1')
      await expect.element(page.getByTestId('popup')).toHaveTextContent('Payload: first')
      expect(handle.isOpen).toBe(true)
      expect(document.getElementById('t1')?.hasAttribute('data-popup-open')).toBe(true)
      handle.close()
      await expect.element(page.getByTestId('popup')).not.toBeInTheDocument()
      expect(handle.isOpen).toBe(false)
    })

    it('throws for a trigger without Root or handle', async () => {
      await expect(render(Tooltip.Trigger)).rejects.toThrow(/Tooltip.Root/)
    })
  })

  describe('Base UI parity', () => {
    it('emits cancelable details with the trigger; cancel() keeps it closed', async () => {
      const onOpenChange = vi.fn((open: boolean, details: Tooltip.TooltipOpenChangeDetails) => {
        if (open && details.reason === 'trigger-hover') details.cancel()
      })
      await renderTooltip(tooltip('A', '@open-change="onOpenChange"', ':delay="0"'), () => ({
        onOpenChange,
      }))
      await userEvent.hover(trigger())
      await expect.poll(() => onOpenChange.mock.calls.length).toBeGreaterThan(0)
      const details = onOpenChange.mock.calls[0][1]
      expect(details.isCanceled).toBe(true)
      expect(details.trigger).toBe(trigger().element())
      await sleep(50)
      expect(popup().query()).toBeNull()
    })

    it('reports the active trigger on Escape and sets data-instant="dismiss" on popup and arrow', async () => {
      const onOpenChange = vi.fn()
      await renderTooltip(
        tooltip('A', '@open-change="onOpenChange"', ':delay="0"', 'keep-mounted'),
        () => ({ onOpenChange }),
      )
      await userEvent.hover(trigger())
      await expect.element(popup()).toHaveAttribute('data-open', '')
      await userEvent.keyboard('{Escape}')
      await expect.element(popup()).toHaveAttribute('data-closed', '')
      const [, details] = onOpenChange.mock.calls.at(-1)!
      expect(details.reason).toBe('escape-key')
      expect(details.trigger).toBe(trigger().element())
      await expect.element(popup()).toHaveAttribute('data-instant', 'dismiss')
      await expect.element(page.getByTestId('A-arrow')).toHaveAttribute('data-instant', 'dismiss')
    })

    it('preventUnmountOnClose keeps the popup until actionsRef.unmount()', async () => {
      const actions = ref<Tooltip.TooltipRootActions | null>(null)
      await renderTooltip(
        tooltip('A', 'default-open :actions-ref="setActions" @open-change="onOpenChange"'),
        () => ({
          setActions: (value: Tooltip.TooltipRootActions | null) => (actions.value = value),
          onOpenChange: (open: boolean, details: Tooltip.TooltipOpenChangeDetails) => {
            if (!open) details.preventUnmountOnClose()
          },
        }),
      )
      await expect.element(popup()).toBeVisible()
      actions.value!.close()
      await expect.element(popup()).toHaveAttribute('data-closed', '')
      await sleep(80)
      expect(popup().query()).not.toBeNull()
      actions.value!.unmount()
      await expect.element(popup()).not.toBeInTheDocument()
    })

    it('a Provider sibling close reports reason "none" with data-instant="delay"', async () => {
      const onA = vi.fn()
      await renderTooltip(
        `<TooltipProvider :delay="0">${tooltip('A', '@open-change="onA"', '', 'keep-mounted')}${tooltip('B')}</TooltipProvider>`,
        () => ({ onA }),
      )
      await userEvent.tab()
      await expect.element(popup('A')).toHaveAttribute('data-open', '')
      await userEvent.hover(trigger('B'))
      await expect.element(popup('B')).toBeVisible()
      await expect.element(popup('A')).toHaveAttribute('data-closed', '')
      await expect.element(popup('A')).toHaveAttribute('data-instant', 'delay')
      expect(onA.mock.calls.some(([open, d]) => !open && d.reason === 'none')).toBe(true)
    })

    it('Viewport transitions content between detached triggers with an activation direction', async () => {
      const handle = Tooltip.createHandle<string>()
      await renderTooltip(
        `<div style="display: flex; gap: 100px">
          <TooltipTrigger :handle="handle" payload="one" :delay="0" :close-delay="300">One</TooltipTrigger>
          <TooltipTrigger :handle="handle" payload="two" :delay="0" :close-delay="300">Two</TooltipTrigger>
        </div>
        <TooltipRoot :handle="handle" v-slot="{ payload }">
          <TooltipPortal><TooltipPositioner><TooltipPopup data-testid="popup">
            <TooltipViewport data-testid="vp">Tip {{ payload }}</TooltipViewport>
          </TooltipPopup></TooltipPositioner></TooltipPortal>
        </TooltipRoot>`,
        () => ({ handle }),
      )
      const vp = page.getByTestId('vp')
      await userEvent.hover(page.getByRole('button', { name: 'One' }))
      await expect.poll(() => vp.element().textContent).toBe('Tip one')
      await userEvent.hover(page.getByRole('button', { name: 'Two' }))
      await expect.element(vp).toHaveAttribute('data-activation-direction', 'right ')
      await expect
        .poll(() => vp.element().querySelector('[data-current]')?.textContent)
        .toBe('Tip two')
      await expect.element(vp).not.toHaveAttribute('data-transitioning')
    })

    it('exports Base UI data attribute maps matching the DOM', async () => {
      await renderTooltip(tooltip('A', 'default-open', 'disabled'))
      await expect.element(popup()).toBeVisible()
      expect(popup().element().hasAttribute(Tooltip.TooltipPopupDataAttributes.open)).toBe(true)
      expect(
        trigger().element().hasAttribute(Tooltip.TooltipTriggerDataAttributes.triggerDisabled),
      ).toBe(true)
      expect(Tooltip.TooltipArrowDataAttributes.instant).toBe('data-instant')
      expect(Tooltip.TooltipViewportCssVariables.popupHeight).toBe('--popup-height')
    })

    it('Portal renders a div wrapper and parts expose their state in slots', async () => {
      await renderTooltip(`
        <TooltipRoot default-open>
          <TooltipTrigger>A</TooltipTrigger>
          <TooltipPortal data-testid="portal" class="portal">
            <TooltipPositioner v-slot="s">
              <span data-testid="positioner-state">{{ s.side }}:{{ s.anchorHidden }}</span>
              <TooltipPopup v-slot="p">
                <span data-testid="popup-state">{{ p.open }}:{{ p.transitionStatus }}</span>
                <TooltipArrow v-slot="a"><span data-testid="arrow-state">{{ a.side }}</span></TooltipArrow>
              </TooltipPopup>
            </TooltipPositioner>
          </TooltipPortal>
        </TooltipRoot>`)
      const portal = page.getByTestId('portal')
      await expect.element(portal).toHaveClass('portal')
      expect(portal.element().parentElement).toBe(document.body)
      const text = (id: string) => () => page.getByTestId(id).element().textContent
      await expect.poll(text('positioner-state')).toBe('top:false')
      await expect.poll(text('popup-state')).toBe('true:idle')
      await expect.poll(text('arrow-state')).toBe('top')
    })
  })

  it('exports the empty Provider and Portal state types', () => {
    expectTypeOf<TooltipProviderState>().toEqualTypeOf<Record<string, never>>()
    expectTypeOf<TooltipPortalState>().toEqualTypeOf<Record<string, never>>()
  })

  it('exports the canonical Root.ChangeEventReason / Root.ChangeEventDetails aliases', () => {
    expectTypeOf<TooltipRootChangeEventReason>().toEqualTypeOf<TooltipOpenChangeReason>()
    expectTypeOf<TooltipRootChangeEventDetails>().toEqualTypeOf<TooltipOpenChangeDetails>()
    expectTypeOf<Tooltip.TooltipRootChangeEventReason>().toEqualTypeOf<TooltipOpenChangeReason>()
    expectTypeOf<Tooltip.TooltipRootChangeEventDetails>().toEqualTypeOf<TooltipOpenChangeDetails>()
    expectTypeOf<'trigger-press'>().toExtend<TooltipRootChangeEventReason>()
  })
})
