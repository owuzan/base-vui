import { afterAll, beforeAll, describe, expect, it, vi } from 'vitest'
import { page, userEvent } from 'vitest/browser'
import { render } from 'vitest-browser-vue'
import { ref } from 'vue'
import * as AlertDialog from '.'
import * as Dialog from '../dialog'

const components = {
  AlertDialogRoot: AlertDialog.Root,
  AlertDialogTrigger: AlertDialog.Trigger,
  AlertDialogPortal: AlertDialog.Portal,
  AlertDialogBackdrop: AlertDialog.Backdrop,
  AlertDialogViewport: AlertDialog.Viewport,
  AlertDialogPopup: AlertDialog.Popup,
  AlertDialogTitle: AlertDialog.Title,
  AlertDialogDescription: AlertDialog.Description,
  AlertDialogClose: AlertDialog.Close,
  DialogRoot: Dialog.Root,
  DialogTrigger: Dialog.Trigger,
  DialogPortal: Dialog.Portal,
  DialogBackdrop: Dialog.Backdrop,
  DialogPopup: Dialog.Popup,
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

async function renderAlert(template: string, setup: () => Record<string, unknown> = () => ({})) {
  return render({ components, setup, template })
}

const basic = (rootAttrs = '') => `
  <button data-testid="outside">outside</button>
  <AlertDialogRoot ${rootAttrs}>
    <AlertDialogTrigger>Delete</AlertDialogTrigger>
    <AlertDialogPortal>
      <AlertDialogBackdrop class="backdrop" data-testid="backdrop" />
      <AlertDialogPopup class="popup" data-testid="popup">
        <AlertDialogTitle>Delete file?</AlertDialogTitle>
        <AlertDialogDescription>This cannot be undone.</AlertDialogDescription>
        <AlertDialogClose>Cancel</AlertDialogClose>
        <AlertDialogClose data-testid="confirm">Confirm</AlertDialogClose>
      </AlertDialogPopup>
    </AlertDialogPortal>
  </AlertDialogRoot>`

const popup = () => page.getByTestId('popup')
const clickCorner = (locator: ReturnType<typeof page.getByTestId>) =>
  userEvent.click(locator, { position: { x: 5, y: 5 } })
const isHidden = (locator: ReturnType<typeof page.getByTestId>) =>
  !!locator.element().closest('[aria-hidden="true"]')

describe('AlertDialog', () => {
  describe('rendering and ARIA', () => {
    it('renders an alertdialog labelled by its title and description', async () => {
      await renderAlert(basic())
      const trigger = page.getByRole('button', { name: 'Delete' })
      await expect.element(trigger).toHaveAttribute('aria-haspopup', 'dialog')
      await expect.element(trigger).toHaveAttribute('aria-expanded', 'false')
      const triggerEl = trigger.element()
      await userEvent.click(trigger)
      const dialog = page.getByRole('alertdialog', { name: 'Delete file?' })
      await expect.element(dialog).toBeVisible()
      await expect.element(dialog).toHaveAccessibleDescription('This cannot be undone.')
      await expect.element(dialog).toHaveAttribute('aria-modal', 'true')
      expect(triggerEl.getAttribute('aria-expanded')).toBe('true')
      expect(triggerEl.getAttribute('aria-controls')).toBe(dialog.element().id)
      expect(triggerEl.hasAttribute('data-popup-open')).toBe(true)
      await expect.element(dialog).toHaveAttribute('data-open', '')
      await expect.element(page.getByTestId('backdrop')).toHaveAttribute('data-open', '')
    })
  })

  it('names AlertDialog in errors for parts used outside the Root', async () => {
    await expect(render(AlertDialog.Popup)).rejects.toThrow(
      '<AlertDialog.Popup> must be used within <AlertDialog.Root>',
    )
    await expect(render(Dialog.Popup)).rejects.toThrow(
      '<Dialog.Popup> must be used within <Dialog.Root>',
    )
  })

  describe('state', () => {
    it('is uncontrolled with defaultOpen and closes with Close parts', async () => {
      const onOpenChange = vi.fn()
      await renderAlert(basic('default-open @open-change="onOpenChange"'), () => ({
        onOpenChange,
      }))
      await expect.element(popup()).toBeVisible()
      await userEvent.click(page.getByTestId('confirm'))
      await expect.element(popup()).not.toBeInTheDocument()
      expect(onOpenChange).toHaveBeenLastCalledWith(
        false,
        expect.objectContaining({ reason: 'close-press' }),
      )
    })

    it('is controlled with v-model:open', async () => {
      const open = ref(false)
      await renderAlert(basic('v-model:open="open"'), () => ({ open }))
      open.value = true
      await expect.element(popup()).toBeVisible()
      await userEvent.click(page.getByRole('button', { name: 'Cancel' }))
      expect(open.value).toBe(false)
      await expect.element(popup()).not.toBeInTheDocument()
    })
  })

  describe('pointer', () => {
    it('never closes on outside press', async () => {
      const onOpenChange = vi.fn()
      await renderAlert(basic('default-open @open-change="onOpenChange"'), () => ({
        onOpenChange,
      }))
      await clickCorner(page.getByTestId('backdrop'))
      await expect.element(popup()).toBeVisible()
      expect(onOpenChange).not.toHaveBeenCalled()
    })

    it('blocks pointer interaction with the page underneath', async () => {
      const onUnder = vi.fn()
      await renderAlert(
        `<button data-testid="under" @click="onUnder">under</button>
         <AlertDialogRoot default-open>
           <AlertDialogPortal>
             <AlertDialogPopup class="popup" data-testid="popup">
               <AlertDialogTitle>Sure?</AlertDialogTitle>
             </AlertDialogPopup>
           </AlertDialogPortal>
         </AlertDialogRoot>`,
        () => ({ onUnder }),
      )
      await userEvent.click(page.getByTestId('under'))
      await userEvent.dblClick(page.getByTestId('under'))
      expect(onUnder).not.toHaveBeenCalled()
      await expect.element(popup()).toBeVisible()
    })

    it('opens with the trigger', async () => {
      await renderAlert(basic())
      await userEvent.click(page.getByRole('button', { name: 'Delete' }))
      await expect.element(popup()).toBeVisible()
    })
  })

  describe('keyboard and focus', () => {
    it('closes on Escape and returns focus to the trigger', async () => {
      const onOpenChange = vi.fn()
      await renderAlert(basic('@open-change="onOpenChange"'), () => ({ onOpenChange }))
      const trigger = page.getByRole('button', { name: 'Delete' })
      await userEvent.click(trigger)
      await expect.element(page.getByRole('button', { name: 'Cancel' })).toHaveFocus()
      await userEvent.keyboard('{Escape}')
      await expect.element(popup()).not.toBeInTheDocument()
      expect(onOpenChange).toHaveBeenLastCalledWith(
        false,
        expect.objectContaining({ reason: 'escape-key' }),
      )
      await expect.element(trigger).toHaveFocus()
    })

    it('is always modal: traps focus, locks scroll and hides outside content', async () => {
      await renderAlert(basic('default-open'))
      const cancel = page.getByRole('button', { name: 'Cancel' })
      const confirm = page.getByRole('button', { name: 'Confirm' })
      await expect.element(cancel).toHaveFocus()
      await userEvent.tab()
      await expect.element(confirm).toHaveFocus()
      await userEvent.tab()
      await expect.element(cancel).toHaveFocus()
      expect(document.documentElement.hasAttribute('data-base-ui-scroll-locked')).toBe(true)
      await expect.poll(() => isHidden(page.getByTestId('outside'))).toBe(true)
    })

    it('supports initialFocus on the popup', async () => {
      const confirm = ref<{ $el: HTMLElement } | null>(null)
      const initial = () => confirm.value?.$el
      await renderAlert(
        `<AlertDialogRoot default-open>
          <AlertDialogPopup :initial-focus="initial">
            <AlertDialogClose>Cancel</AlertDialogClose>
            <AlertDialogClose ref="confirm">Confirm</AlertDialogClose>
          </AlertDialogPopup>
        </AlertDialogRoot>`,
        () => ({ confirm, initial }),
      )
      await expect.element(page.getByRole('button', { name: 'Confirm' })).toHaveFocus()
    })
  })

  describe('disabled', () => {
    it('disabled trigger and close are inert', async () => {
      await renderAlert(`
        <AlertDialogRoot>
          <AlertDialogTrigger disabled>Delete</AlertDialogTrigger>
          <AlertDialogPopup data-testid="popup">x</AlertDialogPopup>
        </AlertDialogRoot>
        <AlertDialogRoot default-open>
          <AlertDialogPopup data-testid="second"><AlertDialogClose disabled>Cancel</AlertDialogClose></AlertDialogPopup>
        </AlertDialogRoot>`)
      const trigger = page.getByRole('button', { name: 'Delete', includeHidden: true })
      await expect.element(trigger).toHaveAttribute('data-disabled', '')
      await userEvent.click(page.getByRole('button', { name: 'Cancel' }), { force: true })
      await expect.element(page.getByTestId('second')).toBeVisible()
      await expect
        .element(page.getByRole('button', { name: 'Cancel' }))
        .toHaveAttribute('data-disabled', '')
    })
  })

  describe('transitions', () => {
    it('emits openChangeComplete and uses ending styles', async () => {
      const onComplete = vi.fn()
      await renderAlert(
        `<AlertDialogRoot default-open @open-change-complete="onComplete">
          <AlertDialogPopup class="animated" data-testid="popup">x</AlertDialogPopup>
        </AlertDialogRoot>`,
        () => ({ onComplete }),
      )
      await userEvent.keyboard('{Escape}')
      await expect.element(popup()).toHaveAttribute('data-ending-style', '')
      await expect.element(popup()).not.toBeInTheDocument()
      expect(onComplete).toHaveBeenLastCalledWith(false)
    })
  })

  describe('nesting', () => {
    it('Backdrop does not render data-nested-dialog-open when a nested alert dialog is open', async () => {
      await renderAlert(`
        <AlertDialogRoot default-open>
          <AlertDialogPortal>
            <AlertDialogBackdrop data-testid="outer-backdrop" />
            <AlertDialogPopup data-testid="outer">
              <AlertDialogRoot default-open>
                <AlertDialogPortal>
                  <AlertDialogPopup data-testid="inner">x</AlertDialogPopup>
                </AlertDialogPortal>
              </AlertDialogRoot>
            </AlertDialogPopup>
          </AlertDialogPortal>
        </AlertDialogRoot>`)
      await expect.element(page.getByTestId('inner')).toHaveAttribute('data-nested', '')
      await expect.element(page.getByTestId('outer')).toHaveAttribute('data-nested-dialog-open', '')
      const backdrop = page.getByTestId('outer-backdrop')
      await expect.element(backdrop).toHaveAttribute('data-open', '')
      await expect.element(backdrop).not.toHaveAttribute('data-nested-dialog-open')
    })

    it('an alert dialog inside a dialog closes on its own and marks the parent', async () => {
      await renderAlert(`
        <DialogRoot>
          <DialogTrigger>Edit</DialogTrigger>
          <DialogPortal>
            <DialogBackdrop class="backdrop" data-testid="outer-backdrop" />
            <DialogPopup class="popup" data-testid="outer">
              <AlertDialogRoot>
                <AlertDialogTrigger>Discard</AlertDialogTrigger>
                <AlertDialogPortal>
                  <AlertDialogPopup class="popup" data-testid="inner">
                    <AlertDialogClose>Keep editing</AlertDialogClose>
                  </AlertDialogPopup>
                </AlertDialogPortal>
              </AlertDialogRoot>
            </DialogPopup>
          </DialogPortal>
        </DialogRoot>`)
      await userEvent.click(page.getByRole('button', { name: 'Edit' }))
      await userEvent.click(page.getByRole('button', { name: 'Discard' }))
      const inner = page.getByTestId('inner')
      const outer = page.getByTestId('outer')
      await expect.element(inner).toHaveAttribute('data-nested', '')
      await expect.element(inner).toHaveAttribute('role', 'alertdialog')
      await expect.element(outer).toHaveAttribute('data-nested-dialog-open', '')
      await expect
        .element(page.getByTestId('outer-backdrop'))
        .not.toHaveAttribute('data-nested-dialog-open')
      await clickCorner(page.getByTestId('outer-backdrop'))
      await expect.element(inner).toBeVisible()
      await expect.element(outer).toBeVisible()
      await userEvent.keyboard('{Escape}')
      await expect.element(inner).not.toBeInTheDocument()
      await expect.element(outer).toBeVisible()
      await expect.element(page.getByRole('button', { name: 'Discard' })).toHaveFocus()
      await userEvent.keyboard('{Escape}')
      await expect.element(outer).not.toBeInTheDocument()
    })

    it('keeps focus in the parent dialog when the confirmed action removes the trigger', async () => {
      const items = ref(['alpha', 'beta'])
      await renderAlert(
        `<DialogRoot default-open>
          <DialogPortal>
            <DialogPopup class="popup" data-testid="outer">
              <button>Done</button>
              <AlertDialogRoot v-slot="{ payload }">
                <AlertDialogTrigger v-for="item in items" :key="item" :payload="item">
                  Remove {{ item }}
                </AlertDialogTrigger>
                <AlertDialogPortal>
                  <AlertDialogPopup class="popup" data-testid="inner">
                    <AlertDialogClose @click="items = items.filter((i) => i !== payload)">
                      Confirm
                    </AlertDialogClose>
                  </AlertDialogPopup>
                </AlertDialogPortal>
              </AlertDialogRoot>
            </DialogPopup>
          </DialogPortal>
        </DialogRoot>`,
        () => ({ items }),
      )
      await userEvent.click(page.getByRole('button', { name: 'Remove beta' }))
      await userEvent.click(page.getByRole('button', { name: 'Confirm' }))
      await expect.element(page.getByTestId('inner')).not.toBeInTheDocument()
      await expect
        .poll(() => page.getByTestId('outer').element().contains(document.activeElement))
        .toBe(true)
    })
  })

  describe('detached triggers', () => {
    it('opens through a handle with a payload', async () => {
      const handle = AlertDialog.createHandle<string>()
      await renderAlert(
        `<AlertDialogTrigger :handle="handle" payload="report.pdf">Delete report</AlertDialogTrigger>
         <AlertDialogRoot :handle="handle" v-slot="{ payload }">
           <AlertDialogPopup data-testid="popup">
             <AlertDialogTitle>Delete {{ payload }}?</AlertDialogTitle>
             <AlertDialogClose>Cancel</AlertDialogClose>
           </AlertDialogPopup>
         </AlertDialogRoot>`,
        () => ({ handle }),
      )
      await userEvent.click(page.getByRole('button', { name: 'Delete report' }))
      await expect
        .element(page.getByRole('alertdialog', { name: 'Delete report.pdf?' }))
        .toBeVisible()
      handle.close()
      await expect.element(popup()).not.toBeInTheDocument()
    })
  })
  describe('Base UI parity', () => {
    it('Handle class and openWithPayload() open the alert dialog without a trigger', async () => {
      const handle = new AlertDialog.Handle<string>()
      expect(handle).toBeInstanceOf(AlertDialog.AlertDialogHandle)
      expect(handle).toBeInstanceOf(Dialog.DialogHandle)
      await renderAlert(
        `<AlertDialogTrigger :handle="handle" payload="a.txt">Delete a</AlertDialogTrigger>
         <AlertDialogRoot :handle="handle" v-slot="{ payload }">
           <AlertDialogPopup data-testid="popup">
             <AlertDialogTitle>Delete {{ payload }}?</AlertDialogTitle>
             <AlertDialogClose>Cancel</AlertDialogClose>
           </AlertDialogPopup>
         </AlertDialogRoot>`,
        () => ({ handle }),
      )
      const trigger = page.getByRole('button', { name: 'Delete a' }).element()
      handle.openWithPayload('b.txt')
      await expect.element(page.getByRole('alertdialog', { name: 'Delete b.txt?' })).toBeVisible()
      expect(trigger.getAttribute('aria-expanded')).toBe('false')
      expect(handle.isOpen).toBe(true)
    })

    it('preventUnmountOnClose() holds the closing popup until unmount()', async () => {
      const root = ref<AlertDialog.AlertDialogRootActions | null>(null)
      const onOpenChange = (open: boolean, details: AlertDialog.AlertDialogOpenChangeDetails) => {
        if (!open) details.preventUnmountOnClose()
      }
      await renderAlert(basic('ref="root" default-open @open-change="onOpenChange"'), () => ({
        root,
        onOpenChange,
      }))
      await expect.element(popup()).toBeVisible()
      await userEvent.keyboard('{Escape}')
      await new Promise((r) => setTimeout(r, 60))
      expect(popup().element().hasAttribute('data-closed')).toBe(true)
      root.value!.unmount()
      await expect.element(popup()).not.toBeInTheDocument()
    })

    it('reports the trigger in openChange details when closing with Escape', async () => {
      const onOpenChange = vi.fn()
      await renderAlert(basic('@open-change="onOpenChange"'), () => ({ onOpenChange }))
      const trigger = page.getByRole('button', { name: 'Delete' }).element()
      await userEvent.click(trigger)
      await userEvent.keyboard('{Escape}')
      expect(onOpenChange).toHaveBeenLastCalledWith(
        false,
        expect.objectContaining({ reason: 'escape-key', trigger }),
      )
    })

    it('Viewport ignores pointer events once the alert dialog closes', async () => {
      const open = ref(true)
      await renderAlert(
        `
        <AlertDialogRoot v-model:open="open">
          <AlertDialogPortal keep-mounted>
            <AlertDialogViewport data-testid="viewport">
              <AlertDialogPopup data-testid="popup">x</AlertDialogPopup>
            </AlertDialogViewport>
          </AlertDialogPortal>
        </AlertDialogRoot>`,
        () => ({ open }),
      )
      const viewport = () => page.getByTestId('viewport').element() as HTMLElement
      expect(viewport().style.pointerEvents).toBe('')
      open.value = false
      await expect.poll(() => viewport().style.pointerEvents).toBe('none')
    })

    it('exposes transitionStatus to slots and exports data attribute names', async () => {
      await renderAlert(`
        <AlertDialogRoot default-open>
          <AlertDialogBackdrop v-slot="{ transitionStatus }"><i data-testid="b">{{ transitionStatus }}</i></AlertDialogBackdrop>
          <AlertDialogPopup v-slot="{ transitionStatus }"><i data-testid="p">{{ transitionStatus }}</i></AlertDialogPopup>
        </AlertDialogRoot>`)
      await expect.element(page.getByTestId('b')).toHaveTextContent('idle')
      await expect.element(page.getByTestId('p')).toHaveTextContent('idle')
      expect(AlertDialog.AlertDialogPopupDataAttributes.nested).toBe('data-nested')
      expect(AlertDialog.AlertDialogPopupCssVariables.nestedDialogs).toBe('--nested-dialogs')
      expect(AlertDialog.AlertDialogTriggerDataAttributes.popupOpen).toBe('data-popup-open')
    })

    it('Portal renders a styled wrapper element around the alert dialog', async () => {
      await renderAlert(`
        <AlertDialogRoot default-open>
          <AlertDialogPortal class="portal" style="z-index: 3" data-testid="portal">
            <AlertDialogPopup class="popup" data-testid="popup"><AlertDialogClose>Keep</AlertDialogClose></AlertDialogPopup>
          </AlertDialogPortal>
        </AlertDialogRoot>`)
      const portal = page.getByTestId('portal').element() as HTMLElement
      expect(portal.tagName).toBe('DIV')
      expect(portal.parentElement).toBe(document.body)
      expect(portal.className).toBe('portal')
      expect(portal.style.zIndex).toBe('3')
      expect(portal.contains(popup().element())).toBe(true)
      await userEvent.click(page.getByRole('button', { name: 'Keep' }))
      await expect.element(popup()).not.toBeInTheDocument()
      expect(document.querySelector('.portal')).toBeNull()
    })

    it('a detached alert dialog opened from inside a dialog stacks above it', async () => {
      const handle = AlertDialog.createHandle()
      await renderAlert(
        `<DialogRoot default-open>
           <DialogPopup class="popup" data-testid="outer">
             <AlertDialogTrigger :handle="handle">Discard</AlertDialogTrigger>
           </DialogPopup>
         </DialogRoot>
         <AlertDialogRoot :handle="handle">
           <AlertDialogPopup class="popup" data-testid="popup">
             <AlertDialogClose>Keep</AlertDialogClose>
           </AlertDialogPopup>
         </AlertDialogRoot>`,
        () => ({ handle }),
      )
      await userEvent.click(page.getByRole('button', { name: 'Discard' }))
      await expect.element(page.getByRole('button', { name: 'Keep' })).toHaveFocus()
      await userEvent.keyboard('{Escape}')
      await expect.element(popup()).not.toBeInTheDocument()
      await expect.element(page.getByTestId('outer')).toBeVisible()
    })
  })
})
