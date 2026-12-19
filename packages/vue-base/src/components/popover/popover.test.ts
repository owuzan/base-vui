import { describe, expect, expectTypeOf, it, vi } from 'vitest'
import { page, userEvent } from 'vitest/browser'
import { render } from 'vitest-browser-vue'
import { ref } from 'vue'
import * as Dialog from '../dialog'
import * as Popover from '.'
import type {
  PopoverOpenChangeDetails,
  PopoverOpenChangeReason,
  PopoverRootChangeEventDetails,
  PopoverRootChangeEventReason,
} from '../../index'

const components = {
  PopoverRoot: Popover.Root,
  PopoverTrigger: Popover.Trigger,
  PopoverPortal: Popover.Portal,
  PopoverBackdrop: Popover.Backdrop,
  PopoverPositioner: Popover.Positioner,
  PopoverPopup: Popover.Popup,
  PopoverArrow: Popover.Arrow,
  PopoverTitle: Popover.Title,
  PopoverDescription: Popover.Description,
  PopoverClose: Popover.Close,
  PopoverViewport: Popover.Viewport,
}

function renderPopover(options: {
  root?: string
  trigger?: string
  positioner?: string
  popup?: string
  portal?: string
  content?: string
  before?: string
  setup?: () => Record<string, unknown>
}) {
  return render({
    components,
    setup: options.setup,
    template: `
      ${options.before ?? ''}
      <PopoverRoot ${options.root ?? ''}>
        <PopoverTrigger ${options.trigger ?? ''}>Open</PopoverTrigger>
        <PopoverPortal ${options.portal ?? ''}>
          <PopoverPositioner data-testid="positioner" ${options.positioner ?? ''}>
            <PopoverPopup data-testid="popup" ${options.popup ?? ''}>
              ${
                options.content ??
                `<PopoverTitle>Title</PopoverTitle>
                 <PopoverDescription>Description</PopoverDescription>
                 <PopoverClose>Close</PopoverClose>`
              }
            </PopoverPopup>
          </PopoverPositioner>
        </PopoverPortal>
      </PopoverRoot>
      <button data-testid="outside">outside</button>`,
  })
}

const trigger = () => page.getByRole('button', { name: 'Open' })
const popup = () => page.getByTestId('popup')

describe('Popover', () => {
  describe('focus edge cases', () => {
    it('returns focus to the trigger when the press did not focus it (Safari)', async () => {
      await renderPopover({})
      ;(document.activeElement as HTMLElement | null)?.blur()
      ;(trigger().element() as HTMLElement).click()
      await expect.element(popup()).toBeVisible()
      ;(page.getByRole('button', { name: 'Close' }).element() as HTMLElement).focus()
      await userEvent.keyboard('{Escape}')
      await expect.element(popup()).not.toBeInTheDocument()
      await expect.element(trigger()).toHaveFocus()
    })

    it('stays open when focus moves into a toast viewport', async () => {
      await renderPopover({
        root: 'default-open',
        before:
          '<div data-base-ui-toast-viewport><button data-testid="toast-action">Undo</button></div>',
      })
      await expect.element(popup()).toBeVisible()
      ;(page.getByRole('button', { name: 'Close' }).element() as HTMLElement).focus()
      ;(page.getByTestId('toast-action').element() as HTMLElement).focus()
      await new Promise((resolve) => setTimeout(resolve, 30))
      await expect.element(popup()).toBeVisible()
    })
  })

  describe('rendering and ARIA', () => {
    it('wires trigger and popup ARIA attributes', async () => {
      await renderPopover({})
      await expect.element(trigger()).toHaveAttribute('aria-haspopup', 'dialog')
      await expect.element(trigger()).toHaveAttribute('aria-expanded', 'false')
      await expect.element(trigger()).toHaveAttribute('type', 'button')
      await expect.element(popup()).not.toBeInTheDocument()

      await userEvent.click(trigger())
      const dialog = page.getByRole('dialog', { name: 'Title' })
      await expect.element(dialog).toBeVisible()
      await expect.element(dialog).toHaveAccessibleDescription('Description')
      await expect.element(trigger()).toHaveAttribute('aria-expanded', 'true')
      expect(trigger().element().getAttribute('aria-controls')).toBe(dialog.element().id)
      await expect.element(page.getByRole('heading', { name: 'Title' })).toBeVisible()
      expect(page.getByText('Description').element().tagName).toBe('P')
    })

    it('portals the popup to body and supports asChild on the trigger', async () => {
      await render({
        components,
        template: `
          <div data-testid="host">
            <PopoverRoot default-open>
              <PopoverTrigger as-child><a href="#x" :native-button="false">Link trigger</a></PopoverTrigger>
              <PopoverPortal><PopoverPositioner><PopoverPopup data-testid="popup">x</PopoverPopup></PopoverPositioner></PopoverPortal>
            </PopoverRoot>
          </div>`,
      })
      await expect.element(popup()).toBeVisible()
      expect(page.getByTestId('host').element().contains(popup().element())).toBe(false)
      expect(page.getByText('Link trigger').element().tagName).toBe('A')
      await expect.element(page.getByText('Link trigger')).toHaveAttribute('data-popup-open', '')
    })
  })

  describe('state', () => {
    it('is uncontrolled: toggles on trigger press and emits openChange', async () => {
      const onOpenChange = vi.fn()
      await renderPopover({ root: '@open-change="onOpenChange"', setup: () => ({ onOpenChange }) })
      await userEvent.click(trigger())
      await expect.element(popup()).toBeVisible()
      expect(onOpenChange).toHaveBeenLastCalledWith(
        true,
        expect.objectContaining({ reason: 'trigger-press', trigger: trigger().element() }),
      )
      await userEvent.click(trigger())
      await expect.element(popup()).not.toBeInTheDocument()
      expect(onOpenChange).toHaveBeenLastCalledWith(
        false,
        expect.objectContaining({ reason: 'trigger-press' }),
      )
    })

    it('is controlled with v-model:open', async () => {
      const open = ref(false)
      await renderPopover({ root: 'v-model:open="open"', setup: () => ({ open }) })
      open.value = true
      await expect.element(popup()).toBeVisible()
      await userEvent.click(page.getByRole('button', { name: 'Close' }))
      await expect.element(popup()).not.toBeInTheDocument()
      expect(open.value).toBe(false)
    })

    it('stays open when controlled open is not updated', async () => {
      await renderPopover({ root: ':open="true"' })
      await userEvent.click(page.getByTestId('outside'))
      await expect.element(popup()).toBeVisible()
    })

    it('exposes open state to slots', async () => {
      await render({
        components,
        template: `
          <PopoverRoot v-slot="{ open }">
            <PopoverTrigger>Open</PopoverTrigger>
            <span data-testid="state">{{ open ? 'open' : 'closed' }}</span>
          </PopoverRoot>`,
      })
      await expect.element(page.getByTestId('state')).toHaveTextContent('closed')
      await userEvent.click(trigger())
      await expect.element(page.getByTestId('state')).toHaveTextContent('open')
    })
  })

  describe('dismissal and keyboard', () => {
    it('closes on Escape and returns focus to the trigger', async () => {
      const onOpenChange = vi.fn()
      await renderPopover({ root: '@open-change="onOpenChange"', setup: () => ({ onOpenChange }) })
      ;(trigger().element() as HTMLElement).focus()
      await userEvent.keyboard('{Enter}')
      await expect.element(popup()).toBeVisible()
      await expect.element(page.getByRole('button', { name: 'Close' })).toHaveFocus()
      await userEvent.keyboard('{Escape}')
      await expect.element(popup()).not.toBeInTheDocument()
      expect(onOpenChange).toHaveBeenLastCalledWith(
        false,
        expect.objectContaining({ reason: 'escape-key' }),
      )
      await expect.element(trigger()).toHaveFocus()
    })

    it('closes on outside press', async () => {
      const onOpenChange = vi.fn()
      await renderPopover({ root: '@open-change="onOpenChange"', setup: () => ({ onOpenChange }) })
      await userEvent.click(trigger())
      await userEvent.click(page.getByTestId('popup'))
      await expect.element(popup()).toBeVisible()
      await userEvent.click(page.getByTestId('outside'))
      await expect.element(popup()).not.toBeInTheDocument()
      expect(onOpenChange).toHaveBeenLastCalledWith(
        false,
        expect.objectContaining({ reason: 'outside-press' }),
      )
    })

    it('closes when focus leaves the non-modal popup', async () => {
      const onOpenChange = vi.fn()
      await renderPopover({
        root: '@open-change="onOpenChange"',
        content: '<button>Inside</button>',
        setup: () => ({ onOpenChange }),
      })
      await userEvent.click(trigger())
      await expect.element(page.getByRole('button', { name: 'Inside' })).toHaveFocus()
      ;(page.getByTestId('outside').element() as HTMLElement).focus()
      await expect.element(popup()).not.toBeInTheDocument()
      expect(onOpenChange).toHaveBeenLastCalledWith(
        false,
        expect.objectContaining({ reason: 'focus-out' }),
      )
    })

    it('stays open when focus returns to the element focused before opening (Safari clicks)', async () => {
      await renderPopover({ content: '<button>Inside</button>' })
      const outside = page.getByTestId('outside').element() as HTMLElement
      outside.focus()
      ;(trigger().element() as HTMLElement).click()
      await expect.element(page.getByRole('button', { name: 'Inside' })).toHaveFocus()
      outside.focus()
      await new Promise((resolve) => setTimeout(resolve, 50))
      await expect.element(popup()).toBeVisible()
    })

    it('Tab out of the portaled non-modal popup continues after the trigger and closes it', async () => {
      const onOpenChange = vi.fn()
      await renderPopover({
        root: '@open-change="onOpenChange"',
        content: '<button>First</button><button>Last</button>',
        setup: () => ({ onOpenChange }),
      })
      await userEvent.click(trigger())
      await expect.element(page.getByRole('button', { name: 'First' })).toHaveFocus()
      await userEvent.tab({ shift: true })
      await expect.element(trigger()).toHaveFocus()
      await expect.element(popup()).toBeVisible()
      await userEvent.tab()
      await expect.element(page.getByRole('button', { name: 'First' })).toHaveFocus()
      await userEvent.tab()
      await userEvent.tab()
      await expect.element(page.getByTestId('outside')).toHaveFocus()
      await expect.element(popup()).not.toBeInTheDocument()
      expect(onOpenChange).toHaveBeenLastCalledWith(
        false,
        expect.objectContaining({ reason: 'focus-out' }),
      )
    })

    it('Tab out of the non-modal popup closes it when nothing follows the trigger', async () => {
      const onOpenChange = vi.fn()
      await render({
        components,
        setup: () => ({ onOpenChange }),
        template: `
          <PopoverRoot @open-change="onOpenChange">
            <PopoverTrigger>Open</PopoverTrigger>
            <PopoverPortal>
              <PopoverPositioner>
                <PopoverPopup data-testid="popup"><button>Only</button></PopoverPopup>
              </PopoverPositioner>
            </PopoverPortal>
          </PopoverRoot>`,
      })
      await userEvent.click(trigger())
      await expect.element(page.getByRole('button', { name: 'Only' })).toHaveFocus()
      await userEvent.tab()
      await expect.element(popup()).not.toBeInTheDocument()
      expect(onOpenChange).toHaveBeenLastCalledWith(
        false,
        expect.objectContaining({ reason: 'focus-out' }),
      )
    })

    it('Close emits close-press', async () => {
      const onOpenChange = vi.fn()
      await renderPopover({
        root: 'default-open @open-change="onOpenChange"',
        setup: () => ({ onOpenChange }),
      })
      await userEvent.click(page.getByRole('button', { name: 'Close' }))
      await expect.element(popup()).not.toBeInTheDocument()
      expect(onOpenChange).toHaveBeenLastCalledWith(
        false,
        expect.objectContaining({ reason: 'close-press' }),
      )
    })
  })

  describe('focus management', () => {
    it('supports initialFocus and finalFocus', async () => {
      const initial = ref<HTMLElement | null>(null)
      const final = ref<HTMLElement | null>(null)
      await renderPopover({
        popup: ':initial-focus="initial" :final-focus="final"',
        content: '<button>First</button><button ref="initial">Second</button>',
        before: '<button ref="final">Final</button>',
        setup: () => ({ initial, final }),
      })
      await userEvent.click(trigger())
      await expect.element(page.getByRole('button', { name: 'Second' })).toHaveFocus()
      await userEvent.keyboard('{Escape}')
      await expect.element(page.getByRole('button', { name: 'Final' })).toHaveFocus()
    })

    it('focuses the first tabbable by default and the popup itself when opened by touch', async () => {
      const pointerdown = (pointerType: string) =>
        trigger()
          .element()
          .dispatchEvent(new PointerEvent('pointerdown', { bubbles: true, pointerType }))
      await renderPopover({ content: '<button>In</button><PopoverClose>Close</PopoverClose>' })
      await userEvent.click(trigger())
      await expect.element(page.getByRole('button', { name: 'In' })).toHaveFocus()
      await userEvent.keyboard('{Escape}')
      await expect.element(popup()).not.toBeInTheDocument()

      pointerdown('touch')
      ;(trigger().element() as HTMLElement).click()
      await expect.element(popup()).toHaveFocus()
      ;(page.getByRole('button', { name: 'Close' }).element() as HTMLElement).click()
      await expect.element(popup()).not.toBeInTheDocument()

      pointerdown('mouse')
      ;(trigger().element() as HTMLElement).click()
      await expect.element(page.getByRole('button', { name: 'In' })).toHaveFocus()
    })

    it('initialFocus=true follows the touch default and an explicit target wins over it', async () => {
      const target = ref<HTMLElement | null>(null)
      const pick = ref<boolean | (() => HTMLElement | null)>(true)
      await renderPopover({
        popup: ':initial-focus="pick"',
        content: '<button>First</button><button ref="target">Second</button>',
        setup: () => ({ pick, target }),
      })
      trigger()
        .element()
        .dispatchEvent(new PointerEvent('pointerdown', { bubbles: true, pointerType: 'touch' }))
      ;(trigger().element() as HTMLElement).click()
      await expect.element(popup()).toHaveFocus()
      await userEvent.keyboard('{Escape}')
      await expect.element(popup()).not.toBeInTheDocument()

      pick.value = () => target.value
      trigger()
        .element()
        .dispatchEvent(new PointerEvent('pointerdown', { bubbles: true, pointerType: 'touch' }))
      ;(trigger().element() as HTMLElement).click()
      await expect.element(page.getByRole('button', { name: 'Second' })).toHaveFocus()
    })

    it('initialFocus=false keeps focus on the trigger', async () => {
      await renderPopover({ popup: ':initial-focus="false"', content: '<button>In</button>' })
      await userEvent.click(trigger())
      await expect.element(popup()).toBeVisible()
      await expect.element(trigger()).toHaveFocus()
    })
  })

  describe('modal', () => {
    it('modal traps focus, locks scroll and hides outside content', async () => {
      await renderPopover({
        root: 'modal',
        content: '<button>A</button><PopoverClose>B</PopoverClose>',
      })
      await userEvent.click(trigger())
      await expect.element(page.getByRole('button', { name: 'A' })).toHaveFocus()
      await userEvent.tab()
      await userEvent.tab()
      await expect.element(page.getByRole('button', { name: 'A' })).toHaveFocus()
      expect(document.documentElement.style.overflow).toBe('hidden')
      await expect
        .poll(() => page.getByTestId('outside').element().closest('[aria-hidden="true"]'))
        .not.toBeNull()
      await userEvent.keyboard('{Escape}')
      await expect.element(popup()).not.toBeInTheDocument()
      expect(document.documentElement.style.overflow).toBe('')
    })

    it('modal blocks outside pointer interaction; non-modal does not', async () => {
      const onUnder = vi.fn()
      await renderPopover({
        root: 'modal',
        before: '<button data-testid="under" @click="onUnder">under</button>',
        setup: () => ({ onUnder }),
      })
      await userEvent.click(trigger())
      await expect.element(popup()).toBeVisible()
      await userEvent.click(page.getByTestId('under'))
      await expect.element(popup()).not.toBeInTheDocument()
      expect(onUnder).not.toHaveBeenCalled()
      await userEvent.click(page.getByTestId('under'))
      expect(onUnder).toHaveBeenCalled()
    })

    it("modal='trap-focus' traps focus without scroll lock", async () => {
      await renderPopover({
        root: 'modal="trap-focus"',
        content: '<button>A</button><PopoverClose>B</PopoverClose>',
      })
      await userEvent.click(trigger())
      await expect.element(page.getByRole('button', { name: 'A' })).toHaveFocus()
      await userEvent.tab()
      await userEvent.tab()
      await expect.element(page.getByRole('button', { name: 'A' })).toHaveFocus()
      expect(document.documentElement.style.overflow).toBe('')
    })

    it('a modal popover traps focus only while a Close part is rendered inside the popup', async () => {
      const showClose = ref(false)
      await renderPopover({
        root: 'modal',
        content: '<button>A</button><PopoverClose v-if="showClose">Done</PopoverClose>',
        setup: () => ({ showClose }),
      })
      await userEvent.click(trigger())
      await expect.element(page.getByRole('button', { name: 'A' })).toHaveFocus()
      expect(document.documentElement.style.overflow).toBe('hidden')
      await userEvent.tab()
      await expect.element(popup()).not.toBeInTheDocument()

      showClose.value = true
      await userEvent.click(trigger())
      await expect.element(page.getByRole('button', { name: 'A' })).toHaveFocus()
      await userEvent.tab()
      await userEvent.tab()
      await expect.element(page.getByRole('button', { name: 'A' })).toHaveFocus()
    })
  })

  describe('hover', () => {
    it('opens on hover after the delay and closes after closeDelay', async () => {
      const onOpenChange = vi.fn()
      await renderPopover({
        root: '@open-change="onOpenChange"',
        trigger: 'open-on-hover :delay="250" :close-delay="250"',
        setup: () => ({ onOpenChange }),
      })
      await userEvent.hover(trigger())
      await new Promise((r) => setTimeout(r, 20))
      expect(popup().query()).toBeNull()
      await expect.element(popup()).toBeVisible()
      expect(onOpenChange).toHaveBeenLastCalledWith(
        true,
        expect.objectContaining({ reason: 'trigger-hover' }),
      )
      await userEvent.hover(page.getByTestId('outside'))
      await new Promise((r) => setTimeout(r, 20))
      expect(popup().query()).not.toBeNull()
      await expect.element(popup()).not.toBeInTheDocument()
      expect(onOpenChange).toHaveBeenLastCalledWith(
        false,
        expect.objectContaining({ reason: 'trigger-hover' }),
      )
    })

    it('stays open while the pointer moves into the popup', async () => {
      await renderPopover({
        trigger: 'open-on-hover :delay="0"',
        positioner: ':side-offset="8"',
        content: '<button>Inside</button>',
      })
      await userEvent.hover(trigger())
      await expect.element(popup()).toBeVisible()
      expect(document.activeElement).not.toBe(page.getByText('Inside').element())
      await userEvent.hover(page.getByRole('button', { name: 'Inside' }))
      await new Promise((r) => setTimeout(r, 50))
      await expect.element(popup()).toBeVisible()
      await userEvent.hover(page.getByTestId('outside'))
      await expect.element(popup()).not.toBeInTheDocument()
    })

    it('does not open when the pointer leaves before the delay', async () => {
      await renderPopover({ trigger: 'open-on-hover :delay="250"' })
      await userEvent.hover(trigger())
      await userEvent.hover(page.getByTestId('outside'))
      await new Promise((r) => setTimeout(r, 300))
      expect(popup().query()).toBeNull()
    })

    it('clicking a hover-opened popover keeps it open after the pointer leaves', async () => {
      await renderPopover({ trigger: 'open-on-hover :delay="0"' })
      await userEvent.hover(trigger())
      await expect.element(popup()).toBeVisible()
      await userEvent.click(trigger())
      await expect.element(popup()).toBeVisible()
      await userEvent.hover(page.getByTestId('outside'))
      await new Promise((r) => setTimeout(r, 50))
      await expect.element(popup()).toBeVisible()
    })
  })

  describe('disabled', () => {
    it('a disabled trigger does not open', async () => {
      await renderPopover({ trigger: 'disabled open-on-hover :delay="0"' })
      await expect.element(trigger()).toHaveAttribute('data-disabled', '')
      await userEvent.click(trigger(), { force: true })
      await userEvent.hover(trigger(), { force: true })
      await new Promise((r) => setTimeout(r, 30))
      expect(popup().query()).toBeNull()
    })
  })

  describe('data attributes and positioning', () => {
    it('sets data attributes on trigger, positioner, popup and arrow', async () => {
      await render({
        components,
        template: `
          <PopoverRoot>
            <PopoverTrigger style="margin: 100px">Open</PopoverTrigger>
            <PopoverPortal>
              <PopoverBackdrop data-testid="backdrop" />
              <PopoverPositioner data-testid="positioner" side="right" align="start" :side-offset="10">
                <PopoverPopup data-testid="popup" style="width: 100px; height: 60px">
                  <PopoverArrow data-testid="arrow" style="width: 8px; height: 8px" />
                </PopoverPopup>
              </PopoverPositioner>
            </PopoverPortal>
          </PopoverRoot>`,
      })
      await expect.element(trigger()).not.toHaveAttribute('data-popup-open')
      await userEvent.click(trigger())
      await expect.element(trigger()).toHaveAttribute('data-popup-open', '')
      await expect.element(trigger()).toHaveAttribute('data-pressed', '')
      const positioner = page.getByTestId('positioner')
      await expect.element(positioner).toHaveAttribute('data-side', 'right')
      await expect.element(positioner).toHaveAttribute('data-align', 'start')
      await expect.element(positioner).toHaveAttribute('data-open', '')
      await expect.element(positioner).toHaveAttribute('role', 'presentation')
      await expect.element(popup()).toHaveAttribute('data-side', 'right')
      expect(popup().element().hasAttribute('data-instant')).toBe(false)
      await expect.element(page.getByTestId('arrow')).toHaveAttribute('data-side', 'right')
      await expect.element(page.getByTestId('arrow')).toHaveAttribute('aria-hidden', 'true')
      await expect.element(page.getByTestId('backdrop')).toHaveAttribute('data-open', '')
      const style = (positioner.element() as HTMLElement).style
      await expect.poll(() => style.getPropertyValue('--positioner-width')).toBe('100px')
      expect(style.getPropertyValue('--anchor-width')).not.toBe('')
      await expect
        .poll(
          () =>
            positioner.element().getBoundingClientRect().left -
            trigger().element().getBoundingClientRect().right,
        )
        .toBeCloseTo(10, 0)
      await userEvent.keyboard('{Escape}')
      await expect.element(popup()).not.toBeInTheDocument()
      await expect.element(page.getByTestId('backdrop')).not.toBeInTheDocument()
    })

    it('keepMounted keeps a hidden popup with data-closed', async () => {
      await renderPopover({ portal: 'keep-mounted' })
      await expect.element(popup()).toBeInTheDocument()
      await expect.element(popup()).not.toBeVisible()
      await expect.element(popup()).toHaveAttribute('data-closed', '')
      await expect.element(page.getByTestId('positioner')).toHaveAttribute('hidden')
      await userEvent.click(trigger())
      await expect.element(popup()).toBeVisible()
      await expect.element(popup()).toHaveAttribute('data-open', '')
    })

    it('renders a Viewport', async () => {
      await renderPopover({
        root: 'default-open',
        content: '<PopoverViewport data-testid="viewport">Body</PopoverViewport>',
      })
      const current = page.getByTestId('viewport').element().querySelector('[data-current]')
      expect(current?.textContent).toBe('Body')
    })
  })

  describe('transitions', () => {
    it('applies starting/ending styles and emits openChangeComplete', async () => {
      const onComplete = vi.fn()
      await render({
        components,
        setup: () => ({ onComplete }),
        template: `
          <PopoverRoot @open-change-complete="onComplete">
            <PopoverTrigger>Open</PopoverTrigger>
            <PopoverPortal><PopoverPositioner>
              <PopoverPopup data-testid="popup" class="anim">x</PopoverPopup>
            </PopoverPositioner></PopoverPortal>
          </PopoverRoot>
          <component is="style">.anim { transition: opacity 80ms } .anim[data-starting-style], .anim[data-ending-style] { opacity: 0 }</component>`,
      })
      await userEvent.click(trigger())
      await expect.poll(() => onComplete.mock.calls).toEqual([[true]])
      await expect.element(popup()).not.toHaveAttribute('data-starting-style')
      await userEvent.click(trigger())
      await expect.element(popup()).toHaveAttribute('data-ending-style', '')
      await expect.element(popup()).not.toBeInTheDocument()
      expect(onComplete).toHaveBeenLastCalledWith(false)
    })
  })

  describe('nesting', () => {
    it('nested popover: inner presses keep the parent open; Escape closes one at a time', async () => {
      await render({
        components,
        template: `
          <PopoverRoot>
            <PopoverTrigger>Outer</PopoverTrigger>
            <PopoverPortal><PopoverPositioner>
              <PopoverPopup data-testid="outer">
                <PopoverRoot>
                  <PopoverTrigger>Inner</PopoverTrigger>
                  <PopoverPortal><PopoverPositioner>
                    <PopoverPopup data-testid="inner"><button>Deep</button></PopoverPopup>
                  </PopoverPositioner></PopoverPortal>
                </PopoverRoot>
              </PopoverPopup>
            </PopoverPositioner></PopoverPortal>
          </PopoverRoot>
          <button data-testid="outside">outside</button>`,
      })
      await userEvent.click(page.getByRole('button', { name: 'Outer' }))
      await userEvent.click(page.getByRole('button', { name: 'Inner' }))
      await expect.element(page.getByTestId('inner')).toBeVisible()
      await expect.element(page.getByRole('button', { name: 'Deep' })).toHaveFocus()
      await userEvent.click(page.getByRole('button', { name: 'Deep' }))
      await expect.element(page.getByTestId('outer')).toBeVisible()
      await userEvent.keyboard('{Escape}')
      await expect.element(page.getByTestId('inner')).not.toBeInTheDocument()
      await expect.element(page.getByTestId('outer')).toBeVisible()
      await expect.element(page.getByRole('button', { name: 'Inner' })).toHaveFocus()
      await userEvent.keyboard('{Escape}')
      await expect.element(page.getByTestId('outer')).not.toBeInTheDocument()
    })

    it('outside press closes the whole nested stack', async () => {
      await render({
        components,
        template: `
          <PopoverRoot default-open>
            <PopoverTrigger>Outer</PopoverTrigger>
            <PopoverPortal><PopoverPositioner>
              <PopoverPopup data-testid="outer">
                <PopoverRoot default-open>
                  <PopoverTrigger>Inner</PopoverTrigger>
                  <PopoverPortal><PopoverPositioner>
                    <PopoverPopup data-testid="inner">inner</PopoverPopup>
                  </PopoverPositioner></PopoverPortal>
                </PopoverRoot>
              </PopoverPopup>
            </PopoverPositioner></PopoverPortal>
          </PopoverRoot>
          <button data-testid="outside">outside</button>`,
      })
      await expect.element(page.getByTestId('inner')).toBeVisible()
      await userEvent.click(page.getByTestId('outside'))
      await expect.element(page.getByTestId('inner')).not.toBeInTheDocument()
      await expect.element(page.getByTestId('outer')).not.toBeInTheDocument()
    })
  })

  describe('handle', () => {
    it('exports Handle as a constructible class that createHandle instantiates', async () => {
      const created = Popover.createHandle<string>()
      expect(created).toBeInstanceOf(Popover.Handle)
      expect(Popover.Handle).toBe(Popover.PopoverHandle)
      expectTypeOf(created).toEqualTypeOf<Popover.Handle<string>>()
      const handle = new Popover.Handle<string>()
      expect(handle.isOpen).toBe(false)
      await render({
        components,
        setup: () => ({ handle }),
        template: `
        <PopoverTrigger :handle="handle" :payload="'detached'" id="h1">One</PopoverTrigger>
        <PopoverRoot :handle="handle" v-slot="{ payload }">
          <PopoverPortal><PopoverPositioner><PopoverPopup data-testid="popup">Payload: {{ payload }}</PopoverPopup></PopoverPositioner></PopoverPortal>
        </PopoverRoot>`,
      })
      handle.open('h1')
      await expect.element(page.getByTestId('popup')).toHaveTextContent('Payload: detached')
      expect(handle.isOpen).toBe(true)
      expect(() => handle.open('missing')).toThrow(/PopoverHandle.open\(\)/)
      handle.close()
      await expect.element(page.getByTestId('popup')).not.toBeInTheDocument()
    })

    it('types the root slot payload from the handle', () => {
      type Member = { name: string }
      type Root = typeof Popover.Root<Member>
      type Slots = NonNullable<ReturnType<Root>['__ctx']>['slots']
      type SlotState = Parameters<NonNullable<Slots['default']>>[0]
      expectTypeOf<SlotState['payload']>().toEqualTypeOf<Member | undefined>()
    })

    it('connects detached triggers, passes payloads and opens imperatively', async () => {
      const handle = Popover.createHandle<string>()
      await render({
        components: components,
        setup: () => ({ handle }),
        template: `
        <PopoverTrigger :handle="handle" :payload="'first'" id="t1">One</PopoverTrigger>
        <PopoverTrigger :handle="handle" :payload="'second'" id="t2">Two</PopoverTrigger>
        <PopoverRoot :handle="handle" v-slot="{ payload }">
          <PopoverPortal><PopoverPositioner><PopoverPopup data-testid="popup">Payload: {{ payload }}</PopoverPopup></PopoverPositioner></PopoverPortal>
        </PopoverRoot>`,
      })
      await userEvent.click(page.getByRole('button', { name: 'Two' }))
      await expect.element(page.getByTestId('popup')).toHaveTextContent('Payload: second')
      await expect
        .element(page.getByRole('button', { name: 'Two' }))
        .toHaveAttribute('data-popup-open', '')
      await userEvent.click(page.getByRole('button', { name: 'Two' }))
      await expect.element(page.getByTestId('popup')).not.toBeInTheDocument()
      handle.open('t1')
      await expect.element(page.getByTestId('popup')).toHaveTextContent('Payload: first')
      expect(handle.isOpen).toBe(true)
      expect(document.getElementById('t1')?.hasAttribute('data-popup-open')).toBe(true)
      handle.close()
      await expect.element(page.getByTestId('popup')).not.toBeInTheDocument()
      expect(handle.isOpen).toBe(false)
    })

    it('throws for a trigger without Root or handle', async () => {
      await expect(render(Popover.Trigger)).rejects.toThrow(/Popover.Root/)
    })

    it('handle.open() throws for an unknown trigger id while a Root is attached', async () => {
      const handle = Popover.createHandle()
      expect(() => handle.open('nope')).not.toThrow()
      await render({
        components,
        setup: () => ({ handle }),
        template: `<PopoverRoot :handle="handle"><PopoverPortal><PopoverPositioner><PopoverPopup>x</PopoverPopup></PopoverPositioner></PopoverPortal></PopoverRoot>`,
      })
      expect(() => handle.open('nope')).toThrow(/PopoverHandle.open\(\)/)
    })
  })

  describe('triggerId and actions', () => {
    it('anchors to defaultTriggerId, syncs v-model:trigger-id and exposes close', async () => {
      const triggerId = ref<string | null>('b')
      const root = ref<{ close: () => void } | null>(null)
      await render({
        components,
        setup: () => ({ triggerId, root }),
        template: `
          <PopoverRoot ref="root" default-open v-model:trigger-id="triggerId">
            <PopoverTrigger id="a">A</PopoverTrigger>
            <PopoverTrigger id="b">B</PopoverTrigger>
            <PopoverPortal><PopoverPositioner><PopoverPopup data-testid="popup">x</PopoverPopup></PopoverPositioner></PopoverPortal>
          </PopoverRoot>`,
      })
      await expect
        .element(page.getByRole('button', { name: 'B' }))
        .toHaveAttribute('data-popup-open', '')
      await expect
        .element(page.getByRole('button', { name: 'A' }))
        .not.toHaveAttribute('data-popup-open')
      await userEvent.click(page.getByRole('button', { name: 'A' }))
      await expect.poll(() => triggerId.value).toBe('a')
      await expect
        .element(page.getByRole('button', { name: 'A' }))
        .toHaveAttribute('data-popup-open', '')
      root.value!.close()
      await expect.element(page.getByTestId('popup')).not.toBeInTheDocument()
    })
  })

  describe('Base UI parity', () => {
    const viewportStyle = `
      [data-testid="vp"] [data-previous][data-ending-style],
      [data-testid="vp"] [data-current][data-starting-style] { opacity: 0; }
      [data-testid="vp"] [data-previous], [data-testid="vp"] [data-current] {
        transition: opacity 150ms;
      }`

    function renderSwitcher(extraRoot = '') {
      const style = document.createElement('style')
      style.textContent = viewportStyle
      document.head.appendChild(style)
      return render({
        components,
        template: `
          <div style="display: flex; gap: 120px; padding: 40px">
            <PopoverRoot ${extraRoot} v-slot="{ payload }">
              <PopoverTrigger :payload="'first'" id="pa">Alpha</PopoverTrigger>
              <PopoverTrigger :payload="'second'" id="pb">Beta</PopoverTrigger>
              <PopoverPortal>
                <PopoverPositioner data-testid="positioner">
                  <PopoverPopup data-testid="popup">
                    <PopoverViewport data-testid="vp">Content {{ payload }}</PopoverViewport>
                  </PopoverPopup>
                </PopoverPositioner>
              </PopoverPortal>
            </PopoverRoot>
          </div>`,
      }).then((result) => ({ ...result, cleanupStyle: () => style.remove() }))
    }

    it('emits cancelable details: cancel() keeps the popover closed', async () => {
      const onOpenChange = vi.fn((open: boolean, details: Popover.PopoverOpenChangeDetails) => {
        if (open) details.cancel()
      })
      await renderPopover({ root: '@open-change="onOpenChange"', setup: () => ({ onOpenChange }) })
      await userEvent.click(trigger())
      expect(onOpenChange).toHaveBeenCalledTimes(1)
      const details = onOpenChange.mock.calls[0][1]
      expect(details.isCanceled).toBe(true)
      expect(details.trigger).toBe(trigger().element())
      expect(details.event).toBeInstanceOf(MouseEvent)
      expect(typeof details.allowPropagation).toBe('function')
      expect(popup().query()).toBeNull()
      await expect.element(trigger()).toHaveAttribute('aria-expanded', 'false')
    })

    it('reports the active trigger when closing without one (Escape, outside press)', async () => {
      const onOpenChange = vi.fn()
      await renderPopover({ root: '@open-change="onOpenChange"', setup: () => ({ onOpenChange }) })
      await userEvent.click(trigger())
      await expect.element(popup()).toBeVisible()
      await userEvent.keyboard('{Escape}')
      await expect.element(popup()).not.toBeInTheDocument()
      const [open, details] = onOpenChange.mock.calls.at(-1)!
      expect(open).toBe(false)
      expect(details.reason).toBe('escape-key')
      expect(details.trigger).toBe(trigger().element())
    })

    it('preventUnmountOnClose keeps the popup mounted until actionsRef.unmount()', async () => {
      const actions = ref<Popover.PopoverRootActions | null>(null)
      const onComplete = vi.fn()
      await render({
        components,
        setup: () => ({
          onComplete,
          setActions: (value: Popover.PopoverRootActions | null) => (actions.value = value),
          onOpenChange: (open: boolean, details: Popover.PopoverOpenChangeDetails) => {
            if (!open) details.preventUnmountOnClose()
          },
        }),
        template: `
          <PopoverRoot :actions-ref="setActions" @open-change="onOpenChange" @open-change-complete="onComplete">
            <PopoverTrigger>Open</PopoverTrigger>
            <PopoverPortal><PopoverPositioner><PopoverPopup data-testid="popup">x</PopoverPopup></PopoverPositioner></PopoverPortal>
          </PopoverRoot>`,
      })
      await userEvent.click(trigger())
      await expect.element(popup()).toBeVisible()
      actions.value!.close()
      await expect.element(popup()).toHaveAttribute('data-closed', '')
      await new Promise((resolve) => setTimeout(resolve, 80))
      expect(popup().query()).not.toBeNull()
      expect(onComplete).not.toHaveBeenCalledWith(false)
      actions.value!.unmount()
      await expect.element(popup()).not.toBeInTheDocument()
      expect(onComplete).toHaveBeenLastCalledWith(false)
    })

    it('actionsRef accepts a ref object and is cleared on unmount', async () => {
      const actions = ref<Popover.PopoverRootActions | null>(null)
      const { unmount } = await render(Popover.Root, {
        props: { actionsRef: actions, defaultOpen: true },
      })
      expect(typeof actions.value?.close).toBe('function')
      expect(typeof actions.value?.unmount).toBe('function')
      unmount()
      expect(actions.value).toBeNull()
    })

    it('data-instant: "click" for keyboard presses, "dismiss" for Escape, "focus" for focus-out', async () => {
      await renderPopover({ portal: 'keep-mounted', content: '<button>Inside</button>' })
      trigger().element().focus()
      await userEvent.keyboard('{Enter}')
      await expect.element(popup()).toHaveAttribute('data-instant', 'click')
      await expect.element(page.getByTestId('positioner')).toHaveAttribute('data-instant', 'click')
      await userEvent.keyboard('{Escape}')
      await expect.element(popup()).toHaveAttribute('data-closed', '')
      await expect.element(popup()).toHaveAttribute('data-instant', 'dismiss')
      await userEvent.click(trigger())
      await expect.element(popup()).toHaveAttribute('data-open', '')
      expect(popup().element().hasAttribute('data-instant')).toBe(false)
      await expect.element(page.getByRole('button', { name: 'Inside' })).toHaveFocus()
      await userEvent.tab()
      await expect.element(popup()).toHaveAttribute('data-closed', '')
      await expect.element(popup()).toHaveAttribute('data-instant', 'focus')
    })

    it('data-instant="trigger-change" after the popup moves to another trigger', async () => {
      const { cleanupStyle } = await renderSwitcher()
      await userEvent.click(page.getByRole('button', { name: 'Alpha' }))
      await expect.element(popup()).toBeVisible()
      expect(popup().element().hasAttribute('data-instant')).toBe(false)
      await userEvent.click(page.getByRole('button', { name: 'Beta' }))
      await expect.element(popup()).toHaveAttribute('data-instant', 'trigger-change')
      await expect
        .element(page.getByRole('button', { name: 'Beta' }))
        .toHaveAttribute('data-popup-open', '')
      await expect
        .element(page.getByRole('button', { name: 'Alpha' }))
        .not.toHaveAttribute('data-popup-open')
      await userEvent.keyboard('{Escape}')
      await expect.element(popup()).not.toBeInTheDocument()
      cleanupStyle()
    })

    it('Viewport animates content between triggers with direction, previous/current containers and CSS vars', async () => {
      const { cleanupStyle } = await renderSwitcher()
      const viewport = page.getByTestId('vp')
      await userEvent.click(page.getByRole('button', { name: 'Alpha' }))
      await expect.element(viewport).toHaveTextContent('Content first')
      expect(viewport.element().hasAttribute('data-activation-direction')).toBe(false)
      expect(viewport.element().hasAttribute('data-transitioning')).toBe(false)
      await expect
        .poll(() => (popup().element() as HTMLElement).style.getPropertyValue('--popup-width'))
        .toBe('auto')

      await userEvent.click(page.getByRole('button', { name: 'Beta' }))
      await expect.element(viewport).toHaveAttribute('data-activation-direction', 'right ')
      await expect.element(viewport).toHaveAttribute('data-transitioning', '')
      const previous = viewport.element().querySelector<HTMLElement>('[data-previous]')!
      const current = viewport.element().querySelector<HTMLElement>('[data-current]')!
      expect(previous.textContent).toBe('Content first')
      expect(previous.hasAttribute('inert')).toBe(true)
      expect(previous.style.getPropertyValue('--popup-width')).toMatch(/px$/)
      expect(previous.style.getPropertyValue('--popup-height')).toMatch(/px$/)
      expect(current.textContent).toBe('Content second')
      await expect.poll(() => previous.hasAttribute('data-ending-style')).toBe(true)
      await expect.element(viewport).not.toHaveAttribute('data-transitioning')
      expect(viewport.element().querySelector('[data-previous]')).toBeNull()
      await expect.element(viewport).toHaveAttribute('data-activation-direction', 'right ')

      await userEvent.click(page.getByRole('button', { name: 'Alpha' }))
      await expect.element(viewport).toHaveAttribute('data-activation-direction', 'left ')
      await expect.element(viewport).toHaveTextContent('Content first')
      cleanupStyle()
    })

    it('a hover-opened popover closes on a patient click but stays open on a quick one', async () => {
      await renderPopover({ trigger: 'open-on-hover :delay="0"' })
      await userEvent.hover(trigger())
      await expect.element(popup()).toBeVisible()
      await new Promise((resolve) => setTimeout(resolve, 550))
      await userEvent.click(trigger())
      await expect.element(popup()).not.toBeInTheDocument()
    })

    it('exports Base UI data attribute and CSS variable maps matching the DOM', async () => {
      await renderPopover({ root: 'default-open' })
      await expect.element(popup()).toBeVisible()
      expect(popup().element().hasAttribute(Popover.PopoverPopupDataAttributes.open)).toBe(true)
      expect(trigger().element().hasAttribute(Popover.PopoverTriggerDataAttributes.popupOpen)).toBe(
        true,
      )
      const positioner = page.getByTestId('positioner').element() as HTMLElement
      expect(positioner.getAttribute(Popover.PopoverPositionerDataAttributes.side)).toBe('bottom')
      await expect
        .poll(() =>
          positioner.style.getPropertyValue(Popover.PopoverPositionerCssVariables.anchorWidth),
        )
        .toMatch(/px$/)
      expect(Popover.PopoverViewportDataAttributes.activationDirection).toBe(
        'data-activation-direction',
      )
      expect(Popover.PopoverPopupCssVariables.popupWidth).toBe('--popup-width')
    })

    it('Portal renders a div wrapper that accepts attributes', async () => {
      await renderPopover({ root: 'default-open', portal: 'class="portal" data-testid="portal"' })
      const portal = page.getByTestId('portal')
      await expect.element(portal).toHaveClass('portal')
      expect(portal.element().tagName).toBe('DIV')
      expect(portal.element().parentElement).toBe(document.body)
      expect(portal.element().contains(popup().element())).toBe(true)
    })

    it('exposes Base UI part state through scoped slots', async () => {
      await render({
        components,
        template: `
          <PopoverRoot default-open>
            <PopoverTrigger>Open</PopoverTrigger>
            <PopoverPortal>
              <PopoverBackdrop v-slot="s"><span data-testid="backdrop-state">{{ s.open }}:{{ s.transitionStatus }}</span></PopoverBackdrop>
              <PopoverPositioner v-slot="s" side="left">
                <span data-testid="positioner-state">{{ s.side }}:{{ s.align }}:{{ s.anchorHidden }}</span>
                <PopoverPopup v-slot="p">
                  <span data-testid="popup-state">{{ p.open }}:{{ p.side }}:{{ p.transitionStatus }}</span>
                  <PopoverArrow v-slot="a"><span data-testid="arrow-state">{{ a.open }}:{{ a.side }}:{{ a.uncentered }}</span></PopoverArrow>
                </PopoverPopup>
              </PopoverPositioner>
            </PopoverPortal>
          </PopoverRoot>`,
      })
      const text = (id: string) => () => page.getByTestId(id).element().textContent
      await expect.poll(text('backdrop-state')).toBe('true:idle')
      await expect.poll(text('positioner-state')).toMatch(/^(left|right):center:false$/)
      await expect.poll(text('popup-state')).toMatch(/^true:(left|right):idle$/)
      await expect.poll(text('arrow-state')).toMatch(/^true:(left|right):(true|false)$/)
    })

    it('a detached multi-trigger popover inside a modal Dialog: Escape closes only the popover', async () => {
      const handle = Popover.createHandle<string>()
      await render({
        components: {
          ...components,
          DialogRoot: Dialog.Root,
          DialogTrigger: Dialog.Trigger,
          DialogPortal: Dialog.Portal,
          DialogPopup: Dialog.Popup,
        },
        setup: () => ({ handle }),
        template: `
          <DialogRoot>
            <DialogTrigger>Dialog</DialogTrigger>
            <DialogPortal>
              <DialogPopup data-testid="dialog">
                <PopoverTrigger :handle="handle" :payload="'one'">One</PopoverTrigger>
                <PopoverTrigger :handle="handle" :payload="'two'">Two</PopoverTrigger>
                <PopoverRoot :handle="handle" v-slot="{ payload }">
                  <PopoverPortal><PopoverPositioner><PopoverPopup data-testid="popup">
                    <PopoverViewport>Payload {{ payload }}</PopoverViewport>
                    <PopoverClose>Close</PopoverClose>
                  </PopoverPopup></PopoverPositioner></PopoverPortal>
                </PopoverRoot>
              </DialogPopup>
            </DialogPortal>
          </DialogRoot>`,
      })
      await userEvent.click(page.getByRole('button', { name: 'Dialog' }))
      await expect.element(page.getByTestId('dialog')).toBeVisible()
      await userEvent.click(page.getByText('One'))
      await expect.poll(() => popup().element().textContent).toContain('Payload one')
      await userEvent.click(page.getByText('Two'))
      await expect.poll(() => popup().element().textContent).toContain('Payload two')
      await expect.element(page.getByTestId('dialog')).toBeVisible()
      await userEvent.keyboard('{Escape}')
      await expect.element(popup()).not.toBeInTheDocument()
      await expect.element(page.getByTestId('dialog')).toBeVisible()
      await userEvent.keyboard('{Escape}')
      await expect.element(page.getByTestId('dialog')).not.toBeInTheDocument()
    })
  })

  it('exports the canonical Root.ChangeEventReason / Root.ChangeEventDetails aliases', () => {
    expectTypeOf<PopoverRootChangeEventReason>().toEqualTypeOf<PopoverOpenChangeReason>()
    expectTypeOf<PopoverRootChangeEventDetails>().toEqualTypeOf<PopoverOpenChangeDetails>()
    expectTypeOf<Popover.PopoverRootChangeEventReason>().toEqualTypeOf<PopoverOpenChangeReason>()
    expectTypeOf<Popover.PopoverRootChangeEventDetails>().toEqualTypeOf<PopoverOpenChangeDetails>()
    expectTypeOf<'trigger-press'>().toExtend<PopoverRootChangeEventReason>()
  })
})
