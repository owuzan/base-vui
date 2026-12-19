import { describe, expect, expectTypeOf, it, vi } from 'vitest'
import { page, userEvent } from 'vitest/browser'
import { render } from 'vitest-browser-vue'
import { ref } from 'vue'
import * as PreviewCard from '.'
import type {
  PreviewCardOpenChangeDetails,
  PreviewCardOpenChangeReason,
  PreviewCardRootChangeEventDetails,
  PreviewCardRootChangeEventReason,
} from '../../index'

const components = {
  PreviewCardRoot: PreviewCard.Root,
  PreviewCardTrigger: PreviewCard.Trigger,
  PreviewCardPortal: PreviewCard.Portal,
  PreviewCardBackdrop: PreviewCard.Backdrop,
  PreviewCardPositioner: PreviewCard.Positioner,
  PreviewCardPopup: PreviewCard.Popup,
  PreviewCardArrow: PreviewCard.Arrow,
  PreviewCardViewport: PreviewCard.Viewport,
}

const sleep = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms))

function renderCard(
  options: { root?: string; trigger?: string; portal?: string; popup?: string } = {},
  setup?: () => Record<string, unknown>,
) {
  return render({
    components,
    setup,
    template: `
      <button>before</button>
      <p style="padding: 40px">
        Read about
        <PreviewCardRoot ${options.root ?? ''}>
          <PreviewCardTrigger href="#vue" ${options.trigger ?? ''}>Vue</PreviewCardTrigger>
          <PreviewCardPortal ${options.portal ?? ''}>
            <PreviewCardBackdrop data-testid="backdrop" />
            <PreviewCardPositioner data-testid="positioner" :side-offset="8">
              <PreviewCardPopup data-testid="popup" ${options.popup ?? ''}>
                <a href="#more">More</a>
                <PreviewCardArrow data-testid="arrow" />
              </PreviewCardPopup>
            </PreviewCardPositioner>
          </PreviewCardPortal>
        </PreviewCardRoot>
      </p>
      <button data-testid="outside">outside</button>`,
  })
}

const trigger = () => page.getByRole('link', { name: 'Vue' })
const popup = () => page.getByTestId('popup')

describe('PreviewCard', () => {
  describe('rendering', () => {
    it('renders the trigger as a link and the popup in a portal', async () => {
      await renderCard({ root: 'default-open' })
      expect(trigger().element().tagName).toBe('A')
      await expect.element(trigger()).toHaveAttribute('href', '#vue')
      await expect.element(trigger()).toHaveAttribute('data-popup-open', '')
      await expect.element(popup()).toBeVisible()
      expect(popup().element().closest('p')).toBeNull()
    })
  })

  describe('hover', () => {
    it('opens after delay and closes after closeDelay', async () => {
      const onOpenChange = vi.fn()
      await renderCard(
        { root: '@open-change="onOpenChange"', trigger: ':delay="250" :close-delay="250"' },
        () => ({
          onOpenChange,
        }),
      )
      await userEvent.hover(trigger())
      await sleep(20)
      expect(popup().query()).toBeNull()
      await expect.element(popup()).toBeVisible()
      expect(onOpenChange).toHaveBeenLastCalledWith(
        true,
        expect.objectContaining({ reason: 'trigger-hover', trigger: trigger().element() }),
      )
      await userEvent.hover(page.getByTestId('outside'))
      await sleep(20)
      expect(popup().query()).not.toBeNull()
      await expect.element(popup()).not.toBeInTheDocument()
      expect(onOpenChange).toHaveBeenLastCalledWith(
        false,
        expect.objectContaining({ reason: 'trigger-hover' }),
      )
    })

    it('uses 600ms open and 300ms close delays by default', async () => {
      await renderCard()
      await userEvent.hover(trigger())
      await sleep(350)
      expect(popup().query()).toBeNull()
      await expect.element(popup()).toBeVisible()
      await userEvent.hover(page.getByTestId('outside'))
      await sleep(150)
      expect(popup().query()).not.toBeNull()
      await expect.element(popup()).not.toBeInTheDocument()
    })

    it('stays open while hovering the popup', async () => {
      await renderCard({ trigger: ':delay="0" :close-delay="0"' })
      await userEvent.hover(trigger())
      await expect.element(popup()).toBeVisible()
      await userEvent.hover(page.getByRole('link', { name: 'More' }))
      await sleep(50)
      await expect.element(popup()).toBeVisible()
      await userEvent.hover(page.getByTestId('outside'))
      await expect.element(popup()).not.toBeInTheDocument()
    })
  })

  describe('focus and keyboard', () => {
    it('opens on keyboard focus and closes when focus leaves', async () => {
      const onOpenChange = vi.fn()
      await renderCard({ root: '@open-change="onOpenChange"' }, () => ({ onOpenChange }))
      await userEvent.click(page.getByRole('button', { name: 'before' }))
      await userEvent.tab()
      await expect.element(popup()).toBeVisible()
      expect(onOpenChange).toHaveBeenLastCalledWith(
        true,
        expect.objectContaining({ reason: 'trigger-focus' }),
      )
      ;(page.getByTestId('outside').element() as HTMLElement).focus()
      await expect.element(popup()).not.toBeInTheDocument()
    })

    it('waits for the trigger delay before a keyboard focus open', async () => {
      const onOpenChange = vi.fn()
      await renderCard({ root: '@open-change="onOpenChange"', trigger: ':delay="300"' }, () => ({
        onOpenChange,
      }))
      await userEvent.click(page.getByRole('button', { name: 'before' }))
      await userEvent.tab()
      await expect.element(trigger()).toHaveFocus()
      await sleep(150)
      expect(popup().query()).toBeNull()
      expect(onOpenChange).not.toHaveBeenCalled()
      await expect.element(popup()).toBeVisible()
      expect(onOpenChange).toHaveBeenLastCalledWith(
        true,
        expect.objectContaining({ reason: 'trigger-focus', trigger: trigger().element() }),
      )
    })

    it('cancels a pending keyboard focus open when focus leaves', async () => {
      const onOpenChange = vi.fn()
      await renderCard({ root: '@open-change="onOpenChange"', trigger: ':delay="200"' }, () => ({
        onOpenChange,
      }))
      await userEvent.click(page.getByRole('button', { name: 'before' }))
      await userEvent.tab()
      await expect.element(trigger()).toHaveFocus()
      ;(page.getByTestId('outside').element() as HTMLElement).focus()
      await sleep(350)
      expect(popup().query()).toBeNull()
      expect(onOpenChange).not.toHaveBeenCalled()
    })

    it('closes on Escape', async () => {
      const onOpenChange = vi.fn()
      await renderCard({ root: 'default-open @open-change="onOpenChange"' }, () => ({
        onOpenChange,
      }))
      await userEvent.keyboard('{Escape}')
      await expect.element(popup()).not.toBeInTheDocument()
      expect(onOpenChange).toHaveBeenLastCalledWith(
        false,
        expect.objectContaining({ reason: 'escape-key' }),
      )
    })

    it('closes on outside press but not on presses inside', async () => {
      await renderCard({ root: 'default-open' })
      await userEvent.click(popup())
      await expect.element(popup()).toBeVisible()
      await userEvent.click(page.getByTestId('outside'))
      await expect.element(popup()).not.toBeInTheDocument()
    })
  })

  describe('state', () => {
    it('is controlled with v-model:open', async () => {
      const open = ref(false)
      await renderCard({ root: 'v-model:open="open"', trigger: ':delay="0"' }, () => ({ open }))
      open.value = true
      await expect.element(popup()).toBeVisible()
      await userEvent.keyboard('{Escape}')
      await expect.poll(() => open.value).toBe(false)
      await expect.element(popup()).not.toBeInTheDocument()
      await userEvent.hover(trigger())
      await expect.poll(() => open.value).toBe(true)
    })
  })

  describe('data attributes and positioning', () => {
    it('sets side/align and open attributes on all parts', async () => {
      await renderCard({ root: 'default-open' })
      const positioner = page.getByTestId('positioner')
      await expect.element(positioner).toHaveAttribute('data-side', 'bottom')
      await expect.element(positioner).toHaveAttribute('data-align', 'center')
      await expect.element(positioner).toHaveAttribute('data-open', '')
      await expect.element(popup()).toHaveAttribute('data-side', 'bottom')
      await expect.element(popup()).toHaveAttribute('data-open', '')
      await expect.element(page.getByTestId('arrow')).toHaveAttribute('data-open', '')
      await expect.element(page.getByTestId('backdrop')).toHaveAttribute('data-open', '')
      await expect
        .poll(
          () =>
            positioner.element().getBoundingClientRect().top -
            trigger().element().getBoundingClientRect().bottom,
        )
        .toBeCloseTo(8, 0)
      expect(
        (positioner.element() as HTMLElement).style.getPropertyValue('--transform-origin'),
      ).not.toBe('')
    })

    it('keepMounted keeps a hidden popup with data-closed', async () => {
      await renderCard({ portal: 'keep-mounted' })
      await expect.element(popup()).toBeInTheDocument()
      await expect.element(popup()).not.toBeVisible()
      await expect.element(popup()).toHaveAttribute('data-closed', '')
    })
  })

  describe('transitions', () => {
    it('applies starting/ending styles and emits openChangeComplete', async () => {
      const onComplete = vi.fn()
      await render({
        components,
        setup: () => ({ onComplete }),
        template: `
          <PreviewCardRoot @open-change-complete="onComplete">
            <PreviewCardTrigger href="#vue" :delay="0" :close-delay="0">Vue</PreviewCardTrigger>
            <PreviewCardPortal><PreviewCardPositioner>
              <PreviewCardPopup data-testid="popup" class="anim">card</PreviewCardPopup>
            </PreviewCardPositioner></PreviewCardPortal>
          </PreviewCardRoot>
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

  describe('Viewport', () => {
    it('wraps the popup content in a current container', async () => {
      await render({
        components: { ...components, PreviewCardViewport: PreviewCard.Viewport },
        template: `<PreviewCardRoot default-open><PreviewCardTrigger href="#">T</PreviewCardTrigger><PreviewCardPortal><PreviewCardPositioner><PreviewCardPopup><PreviewCardViewport data-testid="viewport">Body</PreviewCardViewport></PreviewCardPopup></PreviewCardPositioner></PreviewCardPortal></PreviewCardRoot>`,
      })
      const viewport = page.getByTestId('viewport')
      await expect.element(viewport).toBeInTheDocument()
      expect(viewport.element().querySelector('[data-current]')?.textContent).toBe('Body')
    })

    it('throws outside Root', async () => {
      await expect(render(PreviewCard.Viewport)).rejects.toThrow(/PreviewCard.Root/)
    })
  })

  describe('handle', () => {
    it('types the root slot payload from the handle', () => {
      type Person = { name: string }
      type Root = typeof PreviewCard.Root<Person>
      type Slots = NonNullable<ReturnType<Root>['__ctx']>['slots']
      type SlotState = Parameters<NonNullable<Slots['default']>>[0]
      expectTypeOf<SlotState['payload']>().toEqualTypeOf<Person | undefined>()
    })

    it('exports Handle as a constructible class that createHandle instantiates', async () => {
      const created = PreviewCard.createHandle<string>()
      expect(created).toBeInstanceOf(PreviewCard.Handle)
      expect(PreviewCard.Handle).toBe(PreviewCard.PreviewCardHandle)
      expectTypeOf(created).toEqualTypeOf<PreviewCard.Handle<string>>()
      const handle = new PreviewCard.Handle<string>()
      expect(handle.isOpen).toBe(false)
      await render({
        components,
        setup: () => ({ handle }),
        template: `
        <PreviewCardTrigger href="#" :handle="handle" :payload="'detached'" id="h1">One</PreviewCardTrigger>
        <PreviewCardRoot :handle="handle" v-slot="{ payload }">
          <PreviewCardPortal><PreviewCardPositioner><PreviewCardPopup data-testid="popup">Payload: {{ payload }}</PreviewCardPopup></PreviewCardPositioner></PreviewCardPortal>
        </PreviewCardRoot>`,
      })
      handle.open('h1')
      await expect.element(page.getByTestId('popup')).toHaveTextContent('Payload: detached')
      expect(handle.isOpen).toBe(true)
      expect(() => handle.open('missing')).toThrow(/PreviewCardHandle.open\(\)/)
      handle.close()
      await expect.element(page.getByTestId('popup')).not.toBeInTheDocument()
    })

    it('connects detached triggers, passes payloads and opens imperatively', async () => {
      const handle = PreviewCard.createHandle<string>()
      await render({
        components: components,
        setup: () => ({ handle }),
        template: `
        <PreviewCardTrigger href="#" :handle="handle" :payload="'first'" id="t1">One</PreviewCardTrigger>
        <PreviewCardTrigger href="#" :handle="handle" :payload="'second'" id="t2">Two</PreviewCardTrigger>
        <PreviewCardRoot :handle="handle" v-slot="{ payload }">
          <PreviewCardPortal><PreviewCardPositioner><PreviewCardPopup data-testid="popup">Payload: {{ payload }}</PreviewCardPopup></PreviewCardPositioner></PreviewCardPortal>
        </PreviewCardRoot>`,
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
      await expect(render(PreviewCard.Trigger)).rejects.toThrow(/PreviewCard.Root/)
    })
  })

  describe('Base UI parity', () => {
    it('emits cancelable details with the trigger; cancel() keeps it closed', async () => {
      const onOpenChange = vi.fn(
        (open: boolean, details: PreviewCard.PreviewCardOpenChangeDetails) => {
          if (open) details.cancel()
        },
      )
      await renderCard({ root: '@open-change="onOpenChange"', trigger: ':delay="0"' }, () => ({
        onOpenChange,
      }))
      await userEvent.hover(trigger())
      await expect.poll(() => onOpenChange.mock.calls.length).toBeGreaterThan(0)
      expect(onOpenChange.mock.calls[0][1].trigger).toBe(trigger().element())
      expect(onOpenChange.mock.calls[0][1].isCanceled).toBe(true)
      await sleep(50)
      expect(popup().query()).toBeNull()
    })

    it('data-instant is "focus" for keyboard focus and "dismiss" for Escape', async () => {
      const onOpenChange = vi.fn()
      await renderCard({ root: '@open-change="onOpenChange"', portal: 'keep-mounted' }, () => ({
        onOpenChange,
      }))
      await userEvent.tab()
      await userEvent.tab()
      await expect.element(trigger()).toHaveFocus()
      await expect.element(popup()).toHaveAttribute('data-open', '')
      await expect.element(popup()).toHaveAttribute('data-instant', 'focus')
      await expect.element(page.getByTestId('positioner')).toHaveAttribute('data-instant', 'focus')
      await userEvent.keyboard('{Escape}')
      await expect.element(popup()).toHaveAttribute('data-closed', '')
      await expect.element(popup()).toHaveAttribute('data-instant', 'dismiss')
      const [, details] = onOpenChange.mock.calls.at(-1)!
      expect(details.reason).toBe('escape-key')
      expect(details.trigger).toBe(trigger().element())
    })

    it('preventUnmountOnClose keeps the popup until actionsRef.unmount()', async () => {
      const actions = ref<PreviewCard.PreviewCardRootActions | null>(null)
      await renderCard(
        { root: 'default-open :actions-ref="setActions" @open-change="onOpenChange"' },
        () => ({
          setActions: (value: PreviewCard.PreviewCardRootActions | null) => (actions.value = value),
          onOpenChange: (open: boolean, details: PreviewCard.PreviewCardOpenChangeDetails) => {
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

    it('Viewport transitions content between detached triggers', async () => {
      const handle = PreviewCard.createHandle<string>()
      await render({
        components,
        setup: () => ({ handle }),
        template: `
          <p style="padding: 40px">
            <PreviewCardTrigger :handle="handle" payload="vue" href="#vue" :delay="0">Vue</PreviewCardTrigger>
            <span style="display: inline-block; width: 120px"></span>
            <PreviewCardTrigger :handle="handle" payload="react" href="#react" :delay="0">React</PreviewCardTrigger>
          </p>
          <PreviewCardRoot :handle="handle" v-slot="{ payload }">
            <PreviewCardPortal><PreviewCardPositioner><PreviewCardPopup data-testid="popup">
              <PreviewCardViewport data-testid="vp">About {{ payload }}</PreviewCardViewport>
            </PreviewCardPopup></PreviewCardPositioner></PreviewCardPortal>
          </PreviewCardRoot>`,
      })
      const vp = page.getByTestId('vp')
      await userEvent.hover(page.getByRole('link', { name: 'Vue' }))
      await expect.poll(() => vp.element().textContent).toBe('About vue')
      await userEvent.hover(page.getByRole('link', { name: 'React' }))
      await expect.element(vp).toHaveAttribute('data-activation-direction', 'right ')
      await expect
        .poll(() => vp.element().querySelector('[data-current]')?.textContent)
        .toBe('About react')
      await expect.element(vp).not.toHaveAttribute('data-transitioning')
    })

    it('anchors to the hovered line of a link that wraps over several lines', async () => {
      await render({
        components,
        template: `
          <p style="width: 120px; margin: 40px; font: 16px/24px sans-serif">
            Some text
            <PreviewCardRoot>
              <PreviewCardTrigger href="#x" :delay="0" data-testid="link">a long wrapped link spanning lines</PreviewCardTrigger>
              <PreviewCardPortal><PreviewCardPositioner data-testid="positioner" side="bottom">
                <PreviewCardPopup style="width: 50px; height: 20px">card</PreviewCardPopup>
              </PreviewCardPositioner></PreviewCardPortal>
            </PreviewCardRoot>
          </p>`,
      })
      const link = page.getByTestId('link').element()
      const rects = Array.from(link.getClientRects())
      expect(rects.length).toBeGreaterThan(1)
      const first = rects[0]
      const last = rects[rects.length - 1]
      await userEvent.hover(page.getByTestId('link'), {
        position: {
          x: first.left - link.getBoundingClientRect().left + 2,
          y: first.top - link.getBoundingClientRect().top + 2,
        },
      })
      const positioner = page.getByTestId('positioner')
      await expect.element(positioner).toBeVisible()
      await expect
        .poll(() => positioner.element().getBoundingClientRect().top)
        .toBeCloseTo(first.bottom, 0)
      expect(positioner.element().getBoundingClientRect().top).toBeLessThan(last.bottom - 1)
    })

    it('exports Base UI data attribute maps matching the DOM', async () => {
      await renderCard({ root: 'default-open' })
      await expect.element(popup()).toBeVisible()
      expect(popup().element().hasAttribute(PreviewCard.PreviewCardPopupDataAttributes.open)).toBe(
        true,
      )
      expect(
        trigger().element().hasAttribute(PreviewCard.PreviewCardTriggerDataAttributes.popupOpen),
      ).toBe(true)
      expect(PreviewCard.PreviewCardPositionerCssVariables.availableHeight).toBe(
        '--available-height',
      )
    })

    it('Portal renders a div wrapper and parts expose their state in slots', async () => {
      await render({
        components,
        template: `
          <PreviewCardRoot default-open>
            <PreviewCardTrigger href="#a">A</PreviewCardTrigger>
            <PreviewCardPortal data-testid="portal" class="portal">
              <PreviewCardBackdrop v-slot="b"><span data-testid="backdrop-state">{{ b.open }}:{{ b.transitionStatus }}</span></PreviewCardBackdrop>
              <PreviewCardPositioner v-slot="s">
                <span data-testid="positioner-state">{{ s.side }}:{{ s.anchorHidden }}</span>
                <PreviewCardPopup v-slot="p">
                  <span data-testid="popup-state">{{ p.open }}:{{ p.transitionStatus }}</span>
                  <PreviewCardArrow v-slot="a"><span data-testid="arrow-state">{{ a.side }}</span></PreviewCardArrow>
                </PreviewCardPopup>
              </PreviewCardPositioner>
            </PreviewCardPortal>
          </PreviewCardRoot>`,
      })
      const portal = page.getByTestId('portal')
      await expect.element(portal).toHaveClass('portal')
      expect(portal.element().parentElement).toBe(document.body)
      const text = (id: string) => () => page.getByTestId(id).element().textContent
      await expect.poll(text('backdrop-state')).toBe('true:idle')
      await expect.poll(text('positioner-state')).toBe('bottom:false')
      await expect.poll(text('popup-state')).toBe('true:idle')
      await expect.poll(text('arrow-state')).toBe('bottom')
    })
  })

  it('exports the canonical Root.ChangeEventReason / Root.ChangeEventDetails aliases', () => {
    expectTypeOf<PreviewCardRootChangeEventReason>().toEqualTypeOf<PreviewCardOpenChangeReason>()
    expectTypeOf<PreviewCardRootChangeEventDetails>().toEqualTypeOf<PreviewCardOpenChangeDetails>()
    expectTypeOf<PreviewCard.PreviewCardRootChangeEventReason>().toEqualTypeOf<PreviewCardOpenChangeReason>()
    expectTypeOf<PreviewCard.PreviewCardRootChangeEventDetails>().toEqualTypeOf<PreviewCardOpenChangeDetails>()
    expectTypeOf<'trigger-press'>().toExtend<PreviewCardRootChangeEventReason>()
  })
})
