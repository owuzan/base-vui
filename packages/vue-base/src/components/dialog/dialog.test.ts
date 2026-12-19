import { afterAll, beforeAll, describe, expect, expectTypeOf, it, vi } from 'vitest'
import { page, userEvent } from 'vitest/browser'
import { render } from 'vitest-browser-vue'
import { nextTick, ref } from 'vue'
import * as Dialog from '.'
import type { DialogOpenChangeDetails } from '.'

const components = {
  DialogRoot: Dialog.Root,
  DialogTrigger: Dialog.Trigger,
  DialogPortal: Dialog.Portal,
  DialogBackdrop: Dialog.Backdrop,
  DialogViewport: Dialog.Viewport,
  DialogPopup: Dialog.Popup,
  DialogTitle: Dialog.Title,
  DialogDescription: Dialog.Description,
  DialogClose: Dialog.Close,
}

const style = document.createElement('style')
style.textContent = `
  .backdrop { position: fixed; inset: 0; }
  .popup { position: fixed; top: 120px; left: 120px; width: 300px; background: white; }
  .popup[data-nested] { top: 260px; left: 260px; }
  .animated { transition: opacity 80ms; }
  .animated[data-starting-style], .animated[data-ending-style] { opacity: 0; }
`
beforeAll(() => {
  document.head.appendChild(style)
})
afterAll(() => style.remove())

async function renderDialog(template: string, setup: () => Record<string, unknown> = () => ({})) {
  return render({ components, setup, template })
}

const basic = (rootAttrs = '', popupAttrs = '', withBackdrop = true) => `
  <button data-testid="outside">outside</button>
  <DialogRoot ${rootAttrs}>
    <DialogTrigger>Open</DialogTrigger>
    <DialogPortal>
      ${withBackdrop ? '<DialogBackdrop class="backdrop" data-testid="backdrop" />' : ''}
      <DialogPopup class="popup" data-testid="popup" ${popupAttrs}>
        <DialogTitle>Title</DialogTitle>
        <DialogDescription>Description</DialogDescription>
        <input aria-label="field" data-testid="field" />
        <DialogClose>Close</DialogClose>
      </DialogPopup>
    </DialogPortal>
  </DialogRoot>`

const popup = () => page.getByTestId('popup')
const backdrop = () => page.getByTestId('backdrop')
const clickCorner = (locator: ReturnType<typeof page.getByTestId>) =>
  userEvent.click(locator, { position: { x: 5, y: 5 } })
const html = document.documentElement
const isHidden = (locator: ReturnType<typeof page.getByTestId>) =>
  !!locator.element().closest('[aria-hidden="true"]')

describe('Dialog', () => {
  describe('rendering and ARIA', () => {
    it('renders nothing until opened and links trigger, popup, title and description', async () => {
      await renderDialog(basic())
      const trigger = page.getByRole('button', { name: 'Open' })
      await expect.element(trigger).toHaveAttribute('aria-haspopup', 'dialog')
      await expect.element(trigger).toHaveAttribute('aria-expanded', 'false')
      await expect.element(trigger).not.toHaveAttribute('aria-controls')
      expect(trigger.element().tagName).toBe('BUTTON')
      expect(trigger.element().getAttribute('type')).toBe('button')
      expect(document.querySelector('[role="dialog"]')).toBeNull()

      const el = trigger.element()
      await userEvent.click(trigger)
      const dialog = page.getByRole('dialog', { name: 'Title' })
      await expect.element(dialog).toBeVisible()
      await expect.element(dialog).toHaveAccessibleDescription('Description')
      await expect.element(dialog).toHaveAttribute('aria-modal', 'true')
      await expect.element(dialog).toHaveAttribute('tabindex', '-1')
      expect(el.getAttribute('aria-expanded')).toBe('true')
      expect(el.getAttribute('aria-controls')).toBe(dialog.element().id)
      expect(el.hasAttribute('data-popup-open')).toBe(true)
      expect(page.getByText('Title').element().tagName).toBe('H2')
      expect(page.getByText('Description').element().tagName).toBe('P')
    })

    it('uses custom ids for title and description', async () => {
      await renderDialog(`
        <DialogRoot default-open>
          <DialogPopup>
            <DialogTitle id="t">T</DialogTitle>
            <DialogDescription id="d">D</DialogDescription>
          </DialogPopup>
        </DialogRoot>`)
      await expect.element(page.getByRole('dialog')).toHaveAttribute('aria-labelledby', 't')
      await expect.element(page.getByRole('dialog')).toHaveAttribute('aria-describedby', 'd')
    })

    it('supports as and asChild on parts', async () => {
      await renderDialog(`
        <DialogRoot>
          <DialogTrigger as-child><a href="#x" data-testid="link">Link</a></DialogTrigger>
          <DialogPopup as="section" data-testid="popup"><DialogTitle as="h3">T</DialogTitle></DialogPopup>
        </DialogRoot>`)
      await userEvent.click(page.getByTestId('link'))
      expect(popup().element().tagName).toBe('SECTION')
      expect(page.getByText('T').element().tagName).toBe('H3')
      await expect.element(page.getByTestId('link')).toHaveAttribute('data-popup-open', '')
    })

    it('throws a clear error when a part is used outside Root', async () => {
      await expect(render(Dialog.Popup)).rejects.toThrow(/must be used within <Dialog.Root>/)
    })
  })

  describe('state', () => {
    it('is uncontrolled with defaultOpen', async () => {
      await renderDialog(basic('default-open'))
      await expect.element(popup()).toBeVisible()
      await userEvent.click(page.getByRole('button', { name: 'Close' }))
      await expect.element(popup()).not.toBeInTheDocument()
    })

    it('is controlled with v-model:open', async () => {
      const open = ref(false)
      await renderDialog(basic('v-model:open="open"'), () => ({ open }))
      open.value = true
      await expect.element(popup()).toBeVisible()
      await userEvent.click(page.getByRole('button', { name: 'Close' }))
      await expect.element(popup()).not.toBeInTheDocument()
      expect(open.value).toBe(false)
      await userEvent.click(page.getByRole('button', { name: 'Open' }))
      expect(open.value).toBe(true)
    })

    it('stays open when controlled and the parent ignores the change', async () => {
      const onOpenChange = vi.fn()
      await renderDialog(basic(':open="true" @open-change="onOpenChange"'), () => ({
        onOpenChange,
      }))
      await userEvent.click(page.getByRole('button', { name: 'Close' }))
      expect(onOpenChange).toHaveBeenCalledWith(
        false,
        expect.objectContaining({ reason: 'close-press' }),
      )
      await expect.element(popup()).toBeVisible()
    })

    it('emits openChange with Base UI reasons', async () => {
      const onOpenChange = vi.fn()
      await renderDialog(basic('@open-change="onOpenChange"'), () => ({ onOpenChange }))
      const trigger = page.getByRole('button', { name: 'Open', includeHidden: true })
      const last = () => onOpenChange.mock.lastCall as [boolean, DialogOpenChangeDetails]

      await userEvent.click(trigger)
      expect(last()[0]).toBe(true)
      expect(last()[1].reason).toBe('trigger-press')
      expect(last()[1].trigger).toBe(trigger.element())
      expect(last()[1].event).toBeInstanceOf(MouseEvent)
      expectTypeOf<DialogOpenChangeDetails['trigger']>().toEqualTypeOf<Element | undefined>()

      await userEvent.click(page.getByRole('button', { name: 'Close' }))
      expect(last()).toEqual([false, expect.objectContaining({ reason: 'close-press' })])

      await userEvent.click(trigger)
      await userEvent.keyboard('{Escape}')
      expect(last()).toEqual([false, expect.objectContaining({ reason: 'escape-key' })])
      await expect.element(popup()).not.toBeInTheDocument()

      await userEvent.click(trigger)
      await clickCorner(backdrop())
      expect(last()).toEqual([false, expect.objectContaining({ reason: 'outside-press' })])
      await expect.element(popup()).not.toBeInTheDocument()
    })

    it('lets openChange handlers cancel the change', async () => {
      const onOpenChange = (open: boolean, details: DialogOpenChangeDetails) => {
        if (!open && details.reason === 'escape-key') details.cancel()
      }
      await renderDialog(basic('default-open @open-change="onOpenChange"'), () => ({
        onOpenChange,
      }))
      await userEvent.keyboard('{Escape}')
      await expect.element(popup()).toBeVisible()
      await userEvent.click(page.getByRole('button', { name: 'Close' }))
      await expect.element(popup()).not.toBeInTheDocument()
    })

    it('exposes open state in the Root slot and close() through the component ref', async () => {
      const root = ref<{ close: () => void } | null>(null)
      await renderDialog(
        `<DialogRoot ref="root" default-open v-slot="{ open }">
          <span data-testid="state">{{ open ? 'open' : 'closed' }}</span>
          <DialogPopup data-testid="popup">x</DialogPopup>
        </DialogRoot>`,
        () => ({ root }),
      )
      await expect.element(page.getByTestId('state')).toHaveTextContent('open')
      root.value!.close()
      await expect.element(page.getByTestId('state')).toHaveTextContent('closed')
      await expect.element(popup()).not.toBeInTheDocument()
    })
  })

  describe('pointer', () => {
    it('trigger toggles the dialog when non-modal', async () => {
      await renderDialog(basic(':modal="false"', '', false))
      const trigger = page.getByRole('button', { name: 'Open' })
      await userEvent.click(trigger)
      await expect.element(popup()).toBeVisible()
      await userEvent.click(trigger)
      await expect.element(popup()).not.toBeInTheDocument()
    })

    it('pressing inside the popup does not close it', async () => {
      await renderDialog(basic('default-open'))
      await userEvent.click(page.getByTestId('field'))
      await userEvent.click(page.getByText('Description'))
      await expect.element(popup()).toBeVisible()
    })

    it('disablePointerDismissal keeps it open on outside press but Escape still closes', async () => {
      await renderDialog(basic('default-open disable-pointer-dismissal'))
      await clickCorner(backdrop())
      await expect.element(popup()).toBeVisible()
      await userEvent.keyboard('{Escape}')
      await expect.element(popup()).not.toBeInTheDocument()
    })

    it('a modal dialog blocks pointer interaction with the page underneath', async () => {
      const onUnder = vi.fn()
      const onToast = vi.fn()
      await renderDialog(
        `<button data-testid="under" @click="onUnder" @mousedown="onUnder">under</button>
         <div data-base-ui-toast-viewport><button data-testid="toast" @click="onToast">toast</button></div>
         <DialogRoot default-open>
           <DialogPortal>
             <DialogPopup class="popup" data-testid="popup"><button>in</button></DialogPopup>
           </DialogPortal>
         </DialogRoot>`,
        () => ({ onUnder, onToast }),
      )
      await userEvent.click(page.getByTestId('toast'))
      expect(onToast).toHaveBeenCalledTimes(1)
      await expect.element(popup()).toBeVisible()
      await userEvent.click(page.getByTestId('under'))
      await expect.element(popup()).not.toBeInTheDocument()
      expect(onUnder).not.toHaveBeenCalled()
      await userEvent.click(page.getByTestId('under'))
      expect(onUnder).toHaveBeenCalled()
    })

    it("modal='trap-focus' and non-modal dialogs let outside presses through", async () => {
      const onUnder = vi.fn()
      await renderDialog(
        `<button data-testid="under" @click="onUnder">under</button>
         <DialogRoot default-open modal="trap-focus">
           <DialogPortal>
             <DialogPopup class="popup" data-testid="popup"><button>in</button></DialogPopup>
           </DialogPortal>
         </DialogRoot>`,
        () => ({ onUnder }),
      )
      await userEvent.click(page.getByTestId('under'))
      expect(onUnder).toHaveBeenCalledTimes(1)
    })

    it('pressing the viewport outside the popup closes the dialog', async () => {
      await renderDialog(`
        <DialogRoot default-open>
          <DialogPortal>
            <DialogViewport data-testid="viewport" style="position: fixed; inset: 0">
              <DialogPopup class="popup" data-testid="popup"><button>in</button></DialogPopup>
            </DialogViewport>
          </DialogPortal>
        </DialogRoot>`)
      const viewport = page.getByTestId('viewport')
      await expect.element(viewport).toHaveAttribute('role', 'presentation')
      await expect.element(viewport).toHaveAttribute('data-open', '')
      await userEvent.click(page.getByRole('button', { name: 'in' }))
      await expect.element(popup()).toBeVisible()
      await clickCorner(viewport)
      await expect.element(popup()).not.toBeInTheDocument()
    })
  })

  describe('keyboard and focus', () => {
    it('opens with Enter and Space on the trigger', async () => {
      await renderDialog(basic())
      const trigger = page.getByRole('button', { name: 'Open' })
      ;(trigger.element() as HTMLElement).focus()
      await userEvent.keyboard('{Enter}')
      await expect.element(popup()).toBeVisible()
      await userEvent.keyboard('{Escape}')
      await expect.element(popup()).not.toBeInTheDocument()
      await expect.element(trigger).toHaveFocus()
      await userEvent.keyboard(' ')
      await expect.element(popup()).toBeVisible()
    })

    it('focuses the first tabbable element and returns focus to the trigger', async () => {
      await renderDialog(basic())
      const trigger = page.getByRole('button', { name: 'Open' })
      await userEvent.click(trigger)
      await expect.element(page.getByTestId('field')).toHaveFocus()
      await userEvent.keyboard('{Escape}')
      await expect.element(trigger).toHaveFocus()
    })

    it('returns focus to the trigger when the press did not focus it (Safari)', async () => {
      await renderDialog(basic())
      const trigger = page.getByRole('button', { name: 'Open' })
      ;(document.activeElement as HTMLElement | null)?.blur()
      ;(trigger.element() as HTMLElement).click()
      await expect.element(page.getByTestId('field')).toHaveFocus()
      await userEvent.keyboard('{Escape}')
      await expect.element(trigger).toHaveFocus()
    })

    it('leaves focus alone on close when it was outside the dialog', async () => {
      await renderDialog(basic('', '', false) + '<input data-testid="elsewhere" />')
      ;(page.getByRole('button', { name: 'Open' }).element() as HTMLElement).click()
      await expect.element(page.getByTestId('field')).toHaveFocus()
      ;(document.activeElement as HTMLElement).blur()
      ;(page.getByRole('button', { name: 'Close' }).element() as HTMLElement).click()
      await expect.element(popup()).not.toBeInTheDocument()
      expect(document.activeElement).toBe(document.body)
    })

    it('traps focus when modal', async () => {
      await renderDialog(basic('default-open'))
      const field = page.getByTestId('field')
      const close = page.getByRole('button', { name: 'Close' })
      await expect.element(field).toHaveFocus()
      await userEvent.tab()
      await expect.element(close).toHaveFocus()
      await userEvent.tab()
      await expect.element(field).toHaveFocus()
      await userEvent.tab({ shift: true })
      await expect.element(close).toHaveFocus()
    })

    it('supports initialFocus and finalFocus', async () => {
      const close = ref<{ $el: HTMLElement } | null>(null)
      const initial = () => close.value?.$el
      const final = ref<HTMLElement | null>(null)
      await renderDialog(
        `<button ref="final">final</button>
         <DialogRoot>
           <DialogTrigger>Open</DialogTrigger>
           <DialogPopup data-testid="popup" :initial-focus="initial" :final-focus="final">
             <input aria-label="field" />
             <DialogClose ref="close">Close</DialogClose>
           </DialogPopup>
         </DialogRoot>`,
        () => ({ close, initial, final }),
      )
      await userEvent.click(page.getByRole('button', { name: 'Open' }))
      await expect.element(page.getByRole('button', { name: 'Close' })).toHaveFocus()
      await userEvent.keyboard('{Escape}')
      await expect.element(page.getByRole('button', { name: 'final' })).toHaveFocus()
    })

    it('focuses the popup itself when there is nothing tabbable', async () => {
      await renderDialog(`
        <DialogRoot>
          <DialogTrigger>Open</DialogTrigger>
          <DialogPopup data-testid="popup">Text only</DialogPopup>
        </DialogRoot>`)
      await userEvent.click(page.getByRole('button', { name: 'Open' }))
      await expect.element(popup()).toHaveFocus()
    })
  })

  describe('modal', () => {
    it('modal=true locks scroll and hides outside content', async () => {
      await renderDialog(basic())
      await userEvent.click(page.getByRole('button', { name: 'Open' }))
      await expect.poll(() => html.hasAttribute('data-base-ui-scroll-locked')).toBe(true)
      await expect.poll(() => isHidden(page.getByTestId('outside'))).toBe(true)
      expect(isHidden(popup())).toBe(false)
      await userEvent.keyboard('{Escape}')
      await expect.poll(() => html.hasAttribute('data-base-ui-scroll-locked')).toBe(false)
      await expect.poll(() => isHidden(page.getByTestId('outside'))).toBe(false)
    })

    it('modal=false does not trap focus, lock scroll or hide content, and outside press closes', async () => {
      await renderDialog(basic(':modal="false" default-open', '', false))
      await expect.element(popup()).not.toHaveAttribute('aria-modal')
      expect(html.hasAttribute('data-base-ui-scroll-locked')).toBe(false)
      expect(isHidden(page.getByTestId('outside'))).toBe(false)
      await userEvent.click(page.getByRole('button', { name: 'Close' }))
      await userEvent.click(page.getByRole('button', { name: 'Open' }))
      ;(page.getByRole('button', { name: 'Close' }).element() as HTMLElement).focus()
      await userEvent.tab()
      expect(popup().element().contains(document.activeElement)).toBe(false)
      await userEvent.click(page.getByTestId('outside'))
      await expect.element(popup()).not.toBeInTheDocument()
    })

    it("modal='trap-focus' traps focus and hides outside content without locking scroll", async () => {
      await renderDialog(basic('modal="trap-focus" default-open'))
      await expect.element(page.getByTestId('field')).toHaveFocus()
      expect(html.hasAttribute('data-base-ui-scroll-locked')).toBe(false)
      await expect.poll(() => isHidden(page.getByTestId('outside'))).toBe(true)
      await userEvent.tab()
      await userEvent.tab()
      await expect.element(page.getByTestId('field')).toHaveFocus()
    })
  })

  describe('disabled', () => {
    it('disabled trigger does not open', async () => {
      await renderDialog(`
        <DialogRoot>
          <DialogTrigger disabled>Open</DialogTrigger>
          <DialogPopup data-testid="popup">x</DialogPopup>
        </DialogRoot>`)
      const trigger = page.getByRole('button', { name: 'Open' })
      await expect.element(trigger).toHaveAttribute('data-disabled', '')
      await expect.element(trigger).toBeDisabled()
      await userEvent.click(trigger, { force: true })
      expect(document.querySelector('[data-testid="popup"]')).toBeNull()
    })

    it('disabled close does not close', async () => {
      await renderDialog(`
        <DialogRoot default-open>
          <DialogPopup data-testid="popup"><DialogClose disabled>Close</DialogClose></DialogPopup>
        </DialogRoot>`)
      const close = page.getByRole('button', { name: 'Close' })
      await expect.element(close).toHaveAttribute('data-disabled', '')
      await userEvent.click(close, { force: true })
      await expect.element(popup()).toBeVisible()
    })
  })

  describe('data attributes', () => {
    it('sets open/closed attributes on popup, backdrop and trigger', async () => {
      await renderDialog(basic('default-open'))
      await expect.element(popup()).toHaveAttribute('data-open', '')
      await expect.element(popup()).not.toHaveAttribute('data-closed')
      await expect.element(popup()).not.toHaveAttribute('data-nested')
      await expect.element(popup()).not.toHaveAttribute('data-nested-dialog-open')
      expect(popup().element().getAttribute('style')).toContain('--nested-dialogs: 0')
      await expect.element(backdrop()).toHaveAttribute('data-open', '')
      await expect.element(backdrop()).toHaveAttribute('role', 'presentation')
      const trigger = page.getByRole('button', { name: 'Open', includeHidden: true })
      await expect.element(trigger).toHaveAttribute('data-popup-open', '')
    })

    it('keepMounted keeps the closed popup in the DOM, hidden', async () => {
      await renderDialog(`
        <DialogRoot>
          <DialogTrigger>Open</DialogTrigger>
          <DialogPortal keep-mounted>
            <DialogBackdrop data-testid="backdrop" />
            <DialogPopup data-testid="popup">x</DialogPopup>
          </DialogPortal>
        </DialogRoot>`)
      await expect.element(popup()).toBeInTheDocument()
      await expect.element(popup()).not.toBeVisible()
      await expect.element(popup()).toHaveAttribute('data-closed', '')
      await expect.element(popup()).toHaveAttribute('hidden', '')
      await expect.element(backdrop()).toHaveAttribute('data-closed', '')
      await userEvent.click(page.getByRole('button', { name: 'Open' }))
      await expect.element(popup()).toBeVisible()
      await expect.element(popup()).toHaveAttribute('data-open', '')
      await userEvent.keyboard('{Escape}')
      await expect.element(popup()).not.toBeVisible()
      await expect.element(popup()).toBeInTheDocument()
    })

    it('Viewport ignores pointer events while closed or closing', async () => {
      const open = ref(false)
      await renderDialog(
        `
        <DialogRoot v-model:open="open">
          <DialogPortal keep-mounted>
            <DialogViewport data-testid="viewport">
              <DialogPopup class="popup animated" data-testid="popup">x</DialogPopup>
            </DialogViewport>
          </DialogPortal>
        </DialogRoot>`,
        () => ({ open }),
      )
      const viewport = () => page.getByTestId('viewport').element() as HTMLElement
      expect(viewport().style.pointerEvents).toBe('none')
      open.value = true
      await expect.poll(() => viewport().style.pointerEvents).toBe('')
      open.value = false
      await expect.element(popup()).toHaveAttribute('data-ending-style', '')
      expect(viewport().style.pointerEvents).toBe('none')
    })
  })

  describe('transitions', () => {
    it('applies starting/ending styles and emits openChangeComplete after the transition', async () => {
      const onComplete = vi.fn()
      await renderDialog(
        `<DialogRoot @open-change-complete="onComplete">
          <DialogTrigger>Open</DialogTrigger>
          <DialogPortal>
            <DialogBackdrop class="animated" data-testid="backdrop" />
            <DialogPopup class="animated" data-testid="popup">x</DialogPopup>
          </DialogPortal>
        </DialogRoot>`,
        () => ({ onComplete }),
      )
      await userEvent.click(page.getByRole('button', { name: 'Open' }))
      await expect.element(popup()).not.toHaveAttribute('data-starting-style')
      await expect.poll(() => onComplete.mock.calls).toEqual([[true]])
      await userEvent.keyboard('{Escape}')
      await expect.element(popup()).toHaveAttribute('data-ending-style', '')
      await expect.element(backdrop()).toHaveAttribute('data-ending-style', '')
      await expect.element(popup()).toHaveAttribute('data-closed', '')
      expect(onComplete).toHaveBeenCalledTimes(1)
      await expect.element(popup()).not.toBeInTheDocument()
      expect(onComplete).toHaveBeenLastCalledWith(false)
    })
  })

  describe('nested dialogs', () => {
    it('moves initial focus into the innermost dialog when both start open', async () => {
      await renderDialog(`
        <DialogRoot default-open>
          <DialogPortal>
            <DialogPopup class="popup" data-testid="outer">
              <button>Outer button</button>
              <DialogRoot default-open>
                <DialogPortal>
                  <DialogPopup class="popup" data-testid="inner"><button>Inner button</button></DialogPopup>
                </DialogPortal>
              </DialogRoot>
            </DialogPopup>
          </DialogPortal>
        </DialogRoot>`)
      await expect.element(page.getByText('Inner button')).toHaveFocus()
      await new Promise((resolve) => setTimeout(resolve, 50))
      expect(document.activeElement).toBe(page.getByText('Inner button').element())
      await userEvent.tab()
      await userEvent.tab()
      await expect.element(page.getByText('Inner button')).toHaveFocus()
    })

    const nested = (innerBackdrop = '') => `
      <button data-testid="outside">outside</button>
      <DialogRoot>
        <DialogTrigger>Open outer</DialogTrigger>
        <DialogPortal>
          <DialogBackdrop class="backdrop" data-testid="outer-backdrop" />
          <DialogPopup class="popup" data-testid="outer">
            <DialogTitle>Outer</DialogTitle>
            <button>outer first</button>
            <DialogRoot>
              <DialogTrigger>Open inner</DialogTrigger>
              <DialogPortal>
                ${innerBackdrop}
                <DialogPopup class="popup" data-testid="inner">
                  <DialogTitle>Inner</DialogTitle>
                  <button>inner action</button>
                  <DialogClose>Close inner</DialogClose>
                </DialogPopup>
              </DialogPortal>
            </DialogRoot>
          </DialogPopup>
        </DialogPortal>
      </DialogRoot>`
    const outer = () => page.getByTestId('outer')
    const inner = () => page.getByTestId('inner')

    async function openBoth() {
      await userEvent.click(page.getByRole('button', { name: 'Open outer' }))
      await expect.element(outer()).toBeVisible()
      await userEvent.click(page.getByRole('button', { name: 'Open inner' }))
      await expect.element(inner()).toBeVisible()
    }

    it('sets nesting data attributes and the --nested-dialogs variable', async () => {
      await renderDialog(nested())
      await openBoth()
      await expect.element(inner()).toHaveAttribute('data-nested', '')
      await expect.element(outer()).not.toHaveAttribute('data-nested')
      await expect.element(outer()).toHaveAttribute('data-nested-dialog-open', '')
      await expect.element(inner()).not.toHaveAttribute('data-nested-dialog-open')
      await expect
        .element(page.getByTestId('outer-backdrop'))
        .not.toHaveAttribute('data-nested-dialog-open')
      expect(outer().element().getAttribute('style')).toContain('--nested-dialogs: 1')
      expect(document.querySelectorAll('.backdrop').length).toBe(1)
      await userEvent.click(page.getByRole('button', { name: 'Close inner' }))
      await expect.element(outer()).not.toHaveAttribute('data-nested-dialog-open')
      expect(outer().element().getAttribute('style')).toContain('--nested-dialogs: 0')
    })

    it('Escape closes only the inner dialog, returns focus to its trigger and keeps the outer trapped', async () => {
      const onOuterChange = vi.fn()
      await renderDialog(
        nested().replace('<DialogRoot>', '<DialogRoot @open-change="onOuterChange">'),
        () => ({
          onOuterChange,
        }),
      )
      await openBoth()
      await expect.element(page.getByRole('button', { name: 'inner action' })).toHaveFocus()
      await userEvent.keyboard('{Escape}')
      await expect.element(inner()).not.toBeInTheDocument()
      await expect.element(outer()).toBeVisible()
      expect(onOuterChange).toHaveBeenCalledTimes(1)
      const innerTrigger = page.getByRole('button', { name: 'Open inner' })
      await expect.element(innerTrigger).toHaveFocus()
      await expect.element(innerTrigger).toHaveAttribute('aria-expanded', 'false')

      await userEvent.tab()
      await expect.element(page.getByRole('button', { name: 'outer first' })).toHaveFocus()
      await userEvent.tab()
      await expect.element(innerTrigger).toHaveFocus()
      await userEvent.tab({ shift: true })
      await userEvent.tab({ shift: true })
      await expect.element(innerTrigger).toHaveFocus()
      expect(isHidden(page.getByTestId('outside'))).toBe(true)
      expect(isHidden(outer())).toBe(false)

      await userEvent.keyboard('{Escape}')
      await expect.element(outer()).not.toBeInTheDocument()
      await expect.element(page.getByRole('button', { name: 'Open outer' })).toHaveFocus()
    })

    it('the inner dialog traps focus while open', async () => {
      await renderDialog(nested())
      await openBoth()
      await userEvent.tab()
      await expect.element(page.getByRole('button', { name: 'Close inner' })).toHaveFocus()
      await userEvent.tab()
      await expect.element(page.getByRole('button', { name: 'inner action' })).toHaveFocus()
      ;(
        page
          .getByRole('button', { name: 'outer first', includeHidden: true })
          .element() as HTMLElement
      ).focus()
      await expect.element(page.getByRole('button', { name: 'inner action' })).toHaveFocus()
    })

    it('pressing the inner backdrop closes only the inner dialog', async () => {
      await renderDialog(
        nested('<DialogBackdrop force-render class="backdrop" data-testid="inner-backdrop" />'),
      )
      await openBoth()
      const innerBackdrop = page.getByTestId('inner-backdrop')
      await expect.element(innerBackdrop).toHaveAttribute('data-open', '')
      await clickCorner(innerBackdrop)
      await expect.element(inner()).not.toBeInTheDocument()
      await expect.element(outer()).toBeVisible()
      await clickCorner(page.getByTestId('outer-backdrop'))
      await expect.element(outer()).not.toBeInTheDocument()
    })

    it('pressing outside the inner popup without an inner backdrop closes only the inner one', async () => {
      await renderDialog(nested())
      await openBoth()
      await clickCorner(page.getByTestId('outer-backdrop'))
      await expect.element(inner()).not.toBeInTheDocument()
      await expect.element(outer()).toBeVisible()
    })

    it('counts deeper nested dialogs in --nested-dialogs', async () => {
      await renderDialog(`
        <DialogRoot default-open>
          <DialogPopup data-testid="a">
            <DialogRoot default-open>
              <DialogPopup data-testid="b">
                <DialogRoot default-open><DialogPopup data-testid="c">c</DialogPopup></DialogRoot>
              </DialogPopup>
            </DialogRoot>
          </DialogPopup>
        </DialogRoot>`)
      const styleOf = (id: string) => page.getByTestId(id).element().getAttribute('style')
      expect(styleOf('a')).toContain('--nested-dialogs: 2')
      expect(styleOf('b')).toContain('--nested-dialogs: 1')
      expect(styleOf('c')).toContain('--nested-dialogs: 0')
      await userEvent.keyboard('{Escape}')
      await expect.poll(() => styleOf('a')).toContain('--nested-dialogs: 1')
    })
  })

  describe('detached triggers', () => {
    it('opens from triggers outside the Root through a handle and passes the payload', async () => {
      const handle = Dialog.createHandle<{ name: string }>()
      await renderDialog(
        `<DialogTrigger :handle="handle" :payload="{ name: 'Ada' }">Ada</DialogTrigger>
         <DialogTrigger :handle="handle" :payload="{ name: 'Linus' }">Linus</DialogTrigger>
         <DialogRoot :handle="handle" v-slot="{ payload }">
           <DialogPortal>
             <DialogPopup class="popup" data-testid="popup">
               <span data-testid="payload">{{ payload?.name }}</span>
               <DialogClose>Close</DialogClose>
             </DialogPopup>
           </DialogPortal>
         </DialogRoot>`,
        () => ({ handle }),
      )
      const ada = page.getByRole('button', { name: 'Ada', includeHidden: true })
      await userEvent.click(ada)
      await expect.element(page.getByTestId('payload')).toHaveTextContent('Ada')
      expect(ada.element().getAttribute('aria-expanded')).toBe('true')
      const linus = page.getByRole('button', { name: 'Linus', includeHidden: true })
      expect(linus.element().getAttribute('aria-expanded')).toBe('false')
      expect(handle.isOpen).toBe(true)
      await userEvent.click(page.getByRole('button', { name: 'Close' }))
      await expect.element(popup()).not.toBeInTheDocument()
      await expect.element(ada).toHaveFocus()

      await userEvent.click(linus)
      await expect.element(page.getByTestId('payload')).toHaveTextContent('Linus')
      await userEvent.keyboard('{Escape}')
      await expect.element(linus).toHaveFocus()
    })

    it('opens and closes imperatively through the handle', async () => {
      const handle = Dialog.createHandle()
      const onOpenChange = vi.fn()
      await renderDialog(
        `<DialogTrigger :handle="handle" id="t1">One</DialogTrigger>
         <DialogRoot :handle="handle" @open-change="onOpenChange">
           <DialogPopup data-testid="popup">x</DialogPopup>
         </DialogRoot>`,
        () => ({ handle, onOpenChange }),
      )
      handle.open('t1')
      await expect.element(popup()).toBeVisible()
      expect(onOpenChange).toHaveBeenLastCalledWith(
        true,
        expect.objectContaining({ reason: 'imperative-action' }),
      )
      await expect
        .element(page.getByRole('button', { name: 'One', includeHidden: true }))
        .toHaveAttribute('data-popup-open', '')
      handle.close()
      await expect.element(popup()).not.toBeInTheDocument()
      expect(handle.isOpen).toBe(false)
    })

    it('supports several triggers inside the Root with a controlled triggerId', async () => {
      const triggerId = ref<string | null>(null)
      await renderDialog(
        `<DialogRoot v-model:trigger-id="triggerId" :modal="false">
           <DialogTrigger id="a">A</DialogTrigger>
           <DialogTrigger id="b">B</DialogTrigger>
           <DialogPopup data-testid="popup">x</DialogPopup>
         </DialogRoot>`,
        () => ({ triggerId }),
      )
      await userEvent.click(page.getByRole('button', { name: 'B' }))
      await nextTick()
      expect(triggerId.value).toBe('b')
      await expect
        .element(page.getByRole('button', { name: 'B' }))
        .toHaveAttribute('data-popup-open', '')
      await expect
        .element(page.getByRole('button', { name: 'A' }))
        .not.toHaveAttribute('data-popup-open')
    })
  })
  describe('Base UI parity', () => {
    it('Close does nothing while the dialog is already closed', async () => {
      const onOpenChange = vi.fn()
      await renderDialog(
        `<DialogRoot @open-change="onOpenChange">
           <DialogPortal keep-mounted>
             <DialogPopup data-testid="popup"><DialogClose data-testid="close">Close</DialogClose></DialogPopup>
           </DialogPortal>
         </DialogRoot>`,
        () => ({ onOpenChange }),
      )
      await expect.element(popup()).toHaveAttribute('data-closed', '')
      ;(page.getByTestId('close').element() as HTMLElement).click()
      await nextTick()
      expect(onOpenChange).not.toHaveBeenCalled()
    })

    it('defaultOpen without a trigger id implicitly activates a single trigger', async () => {
      await renderDialog(
        `<DialogRoot default-open :modal="false">
           <DialogTrigger>Only</DialogTrigger>
           <DialogPopup data-testid="popup">x</DialogPopup>
         </DialogRoot>`,
      )
      await expect.element(popup()).toBeVisible()
      const only = page.getByRole('button', { name: 'Only' })
      await expect.element(only).toHaveAttribute('data-popup-open', '')
      await expect.element(only).toHaveAttribute('aria-expanded', 'true')
    })

    it('defaultOpen without a trigger id activates none of several triggers', async () => {
      await renderDialog(
        `<DialogRoot default-open :modal="false">
           <DialogTrigger>First</DialogTrigger>
           <DialogTrigger>Second</DialogTrigger>
           <DialogPopup data-testid="popup">y</DialogPopup>
         </DialogRoot>`,
      )
      await expect.element(popup()).toBeVisible()
      for (const name of ['First', 'Second']) {
        const trigger = page.getByRole('button', { name })
        await expect.element(trigger).not.toHaveAttribute('data-popup-open')
        await expect.element(trigger).toHaveAttribute('aria-expanded', 'false')
      }
    })

    it('handle.openWithPayload() opens without a trigger and passes the payload', async () => {
      const handle = Dialog.createHandle<{ name: string }>()
      await renderDialog(
        `<DialogTrigger :handle="handle" :payload="{ name: 'Ada' }">Ada</DialogTrigger>
         <DialogRoot :handle="handle" v-slot="{ payload }">
           <DialogPortal>
             <DialogPopup class="popup" data-testid="popup">
               <span data-testid="payload">{{ payload?.name ?? 'none' }}</span>
               <DialogClose>Close</DialogClose>
             </DialogPopup>
           </DialogPortal>
         </DialogRoot>`,
        () => ({ handle }),
      )
      const ada = page.getByRole('button', { name: 'Ada', includeHidden: true })
      handle.openWithPayload({ name: 'Grace' })
      await expect.element(page.getByTestId('payload')).toHaveTextContent('Grace')
      expect(ada.element().getAttribute('aria-expanded')).toBe('false')
      await userEvent.click(page.getByRole('button', { name: 'Close' }))
      await expect.element(popup()).not.toBeInTheDocument()
      await userEvent.click(ada)
      await expect.element(page.getByTestId('payload')).toHaveTextContent('Ada')
      await userEvent.keyboard('{Escape}')
      handle.open(null)
      await expect.element(page.getByTestId('payload')).toHaveTextContent('none')
    })

    it('Handle open() takes a required trigger id like Base UI', () => {
      expectTypeOf<Dialog.DialogHandle['open']>().parameters.toEqualTypeOf<[string | null]>()
    })

    it('Handle is a class whose calls are ignored while no Root is attached', async () => {
      const handle = new Dialog.Handle()
      expect(handle).toBeInstanceOf(Dialog.DialogHandle)
      handle.open(null)
      handle.openWithPayload('x')
      expect(handle.isOpen).toBe(false)
      const show = ref(false)
      await renderDialog(
        `<DialogRoot v-if="show" :handle="handle">
           <DialogPopup data-testid="popup">x</DialogPopup>
         </DialogRoot>`,
        () => ({ handle, show }),
      )
      show.value = true
      await nextTick()
      expect(document.querySelector('[data-testid="popup"]')).toBeNull()
      handle.open(null)
      await expect.element(popup()).toBeInTheDocument()
      expect(handle.isOpen).toBe(true)
      show.value = false
      await nextTick()
      expect(handle.isOpen).toBe(false)
    })

    it('reports the trigger the dialog was opened from for Escape and outside presses', async () => {
      const onOpenChange = vi.fn()
      await renderDialog(
        `<DialogRoot :modal="false" @open-change="onOpenChange">
           <DialogTrigger id="a">A</DialogTrigger>
           <DialogTrigger id="b">B</DialogTrigger>
           <DialogPopup class="popup" data-testid="popup"><button>inside</button></DialogPopup>
         </DialogRoot>
         <button data-testid="outside">outside</button>`,
        () => ({ onOpenChange }),
      )
      const b = page.getByRole('button', { name: 'B' })
      await userEvent.click(b)
      expect(onOpenChange.mock.lastCall?.[1].trigger).toBe(b.element())
      await userEvent.keyboard('{Escape}')
      expect(onOpenChange).toHaveBeenLastCalledWith(
        false,
        expect.objectContaining({ reason: 'escape-key', trigger: b.element() }),
      )
      await userEvent.click(page.getByRole('button', { name: 'A' }))
      await userEvent.click(page.getByTestId('outside'))
      expect(onOpenChange).toHaveBeenLastCalledWith(
        false,
        expect.objectContaining({
          reason: 'outside-press',
          trigger: page.getByRole('button', { name: 'A' }).element(),
        }),
      )
    })

    it('preventUnmountOnClose() keeps the popup mounted until the unmount() action', async () => {
      const root = ref<Dialog.DialogRootActions | null>(null)
      const onOpenChangeComplete = vi.fn()
      const onOpenChange = (open: boolean, details: DialogOpenChangeDetails) => {
        if (!open) details.preventUnmountOnClose()
      }
      await renderDialog(
        basic(
          'ref="root" @open-change="onOpenChange" @open-change-complete="onOpenChangeComplete"',
        ),
        () => ({ root, onOpenChange, onOpenChangeComplete }),
      )
      await userEvent.click(page.getByRole('button', { name: 'Open' }))
      await expect.element(popup()).toBeVisible()
      await userEvent.click(page.getByRole('button', { name: 'Close' }))
      await new Promise((r) => setTimeout(r, 80))
      expect(popup().element().hasAttribute('data-closed')).toBe(true)
      expect(onOpenChangeComplete).not.toHaveBeenCalledWith(false)
      root.value!.unmount()
      await expect.element(popup()).not.toBeInTheDocument()
      expect(onOpenChangeComplete).toHaveBeenLastCalledWith(false)

      await userEvent.click(page.getByRole('button', { name: 'Open' }))
      await expect.element(popup()).toBeVisible()
      root.value!.close()
      await new Promise((r) => setTimeout(r, 80))
      expect(document.querySelector('[data-testid="popup"]')).not.toBeNull()
      root.value!.unmount()
      await expect.element(popup()).not.toBeInTheDocument()
    })

    it('closes a non-modal dialog when focus moves outside (focus-out)', async () => {
      const onOpenChange = vi.fn()
      await renderDialog(basic(':modal="false" @open-change="onOpenChange"'), () => ({
        onOpenChange,
      }))
      await userEvent.click(page.getByRole('button', { name: 'Open' }))
      await expect.element(page.getByTestId('field')).toHaveFocus()
      page.getByTestId('outside').element().focus()
      await expect.element(popup()).not.toBeInTheDocument()
      expect(onOpenChange).toHaveBeenLastCalledWith(
        false,
        expect.objectContaining({ reason: 'focus-out' }),
      )
    })

    it('keeps a non-modal dialog open on focus-out with disablePointerDismissal or modal', async () => {
      await renderDialog(`
        <button data-testid="outside">outside</button>
        <DialogRoot :modal="false" disable-pointer-dismissal default-open>
          <DialogPopup data-testid="popup"><input data-testid="field" /></DialogPopup>
        </DialogRoot>
        <DialogRoot modal="trap-focus">
          <DialogTrigger>Second</DialogTrigger>
        </DialogRoot>`)
      await expect.element(page.getByTestId('field')).toHaveFocus()
      page.getByTestId('outside').element().focus()
      await new Promise((r) => setTimeout(r, 50))
      expect(document.querySelector('[data-testid="popup"]')).not.toBeNull()
    })

    it('does not close a non-modal dialog when focus moves into a nested dialog or its trigger', async () => {
      await renderDialog(`
        <button data-testid="outside">outside</button>
        <DialogRoot :modal="false">
          <DialogTrigger>Open</DialogTrigger>
          <DialogPopup class="popup" data-testid="popup">
            <DialogRoot>
              <DialogTrigger>Inner</DialogTrigger>
              <DialogPortal>
                <DialogPopup class="popup" data-testid="inner"><button>inner button</button></DialogPopup>
              </DialogPortal>
            </DialogRoot>
          </DialogPopup>
        </DialogRoot>`)
      await userEvent.click(page.getByRole('button', { name: 'Open' }))
      await userEvent.click(page.getByRole('button', { name: 'Inner' }))
      await expect.element(page.getByRole('button', { name: 'inner button' })).toHaveFocus()
      expect(document.querySelector('[data-testid="popup"]')).not.toBeNull()
      await userEvent.keyboard('{Escape}')
      await expect.element(page.getByTestId('inner')).not.toBeInTheDocument()
      await expect.element(page.getByRole('button', { name: 'Inner' })).toHaveFocus()
      await expect.element(popup()).toBeVisible()
    })

    it('uses the Popup id for aria-controls', async () => {
      await renderDialog(basic('', 'id="my-popup"'))
      const trigger = page.getByRole('button', { name: 'Open' }).element()
      await userEvent.click(trigger)
      expect(popup().element().id).toBe('my-popup')
      expect(trigger.getAttribute('aria-controls')).toBe('my-popup')
    })

    it('exposes transitionStatus in the Popup, Backdrop and Viewport slots', async () => {
      await renderDialog(`
        <DialogRoot default-open>
          <DialogPortal>
            <DialogBackdrop v-slot="{ transitionStatus }"><i data-testid="b">{{ transitionStatus }}</i></DialogBackdrop>
            <DialogViewport v-slot="{ transitionStatus }">
              <i data-testid="v">{{ transitionStatus }}</i>
              <DialogPopup v-slot="{ transitionStatus }"><i data-testid="p">{{ transitionStatus }}</i></DialogPopup>
            </DialogViewport>
          </DialogPortal>
        </DialogRoot>`)
      for (const id of ['b', 'v', 'p']) {
        await expect.element(page.getByTestId(id)).toHaveTextContent('idle')
      }
    })

    it('initialFocus function returning undefined does not move focus', async () => {
      await renderDialog(basic('', ':initial-focus="() => undefined"'))
      const trigger = page.getByRole('button', { name: 'Open' }).element()
      await userEvent.click(trigger)
      await expect.element(popup()).toBeVisible()
      await new Promise((r) => setTimeout(r, 30))
      expect(document.activeElement).toBe(trigger)
    })

    it('focuses the popup itself when opened by touch', async () => {
      await renderDialog(basic())
      const trigger = page.getByRole('button', { name: 'Open' }).element() as HTMLElement
      trigger.dispatchEvent(
        new PointerEvent('pointerdown', { bubbles: true, pointerType: 'touch' }),
      )
      trigger.click()
      await expect.element(popup()).toHaveFocus()
    })

    it('Portal renders a wrapper element that takes class, style and as', async () => {
      await renderDialog(`
        <button data-testid="outside">outside</button>
        <DialogRoot default-open>
          <DialogPortal class="portal" style="z-index: 7" data-testid="portal" as="section">
            <DialogPopup class="popup" data-testid="popup"><button>in</button></DialogPopup>
          </DialogPortal>
        </DialogRoot>`)
      const portal = page.getByTestId('portal').element()
      expect(portal.tagName).toBe('SECTION')
      expect(portal.parentElement).toBe(document.body)
      expect(portal.className).toBe('portal')
      expect((portal as HTMLElement).style.zIndex).toBe('7')
      expect(portal.contains(popup().element())).toBe(true)
      expect(isHidden(popup())).toBe(false)
      expect(isHidden(page.getByTestId('outside'))).toBe(true)
      await userEvent.click(page.getByRole('button', { name: 'in' }))
      await expect.element(popup()).toBeVisible()
      await userEvent.keyboard('{Escape}')
      await expect.element(popup()).not.toBeInTheDocument()
      expect(document.querySelector('.portal')).toBeNull()
    })

    it('Portal asChild renders the child as the wrapper', async () => {
      await renderDialog(`
        <DialogRoot default-open>
          <DialogPortal as-child class="portal">
            <aside data-testid="portal"><DialogPopup class="popup" data-testid="popup">x</DialogPopup></aside>
          </DialogPortal>
        </DialogRoot>`)
      const portal = page.getByTestId('portal').element()
      expect(portal.tagName).toBe('ASIDE')
      expect(portal.classList.contains('portal')).toBe(true)
      expect(portal.parentElement).toBe(document.body)
    })

    it('exports Base UI data attribute and CSS variable names', () => {
      expect(Dialog.DialogPopupDataAttributes.nestedDialogOpen).toBe('data-nested-dialog-open')
      expect(Dialog.DialogTriggerDataAttributes.popupOpen).toBe('data-popup-open')
      expect(Dialog.DialogBackdropDataAttributes.endingStyle).toBe('data-ending-style')
      expect(Dialog.DialogViewportDataAttributes.nested).toBe('data-nested')
      expect(Dialog.DialogCloseDataAttributes.disabled).toBe('data-disabled')
      expect(Dialog.DialogPopupCssVariables.nestedDialogs).toBe('--nested-dialogs')
    })
  })
})
