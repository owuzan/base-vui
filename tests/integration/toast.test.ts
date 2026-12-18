import { describe, expect, it, vi } from 'vitest'
import { page, userEvent } from 'vitest/browser'
import { defineComponent, ref } from 'vue'
import { Toast, useToastManager } from '../../src'
import { button, byTestId, isHidden, renderScenario, useScenarioStyles } from './setup'

useScenarioStyles()

const ToastList = defineComponent({
  components: {
    ToastRoot: Toast.Root,
    ToastContent: Toast.Content,
    ToastTitle: Toast.Title,
    ToastAction: Toast.Action,
    ToastClose: Toast.Close,
  },
  setup() {
    const { toasts } = useToastManager()
    return { toasts }
  },
  template: `
    <ToastRoot v-for="toast in toasts" :key="toast.id" :toast="toast" data-testid="toast">
      <ToastContent>
        <ToastTitle data-testid="toast-title" />
        <ToastAction data-testid="toast-action" />
        <ToastClose aria-label="Dismiss" data-testid="toast-close">x</ToastClose>
      </ToastContent>
    </ToastRoot>`,
})

const onAction = vi.fn()

const Notify = defineComponent({
  props: { label: { type: String, required: true } },
  setup(props) {
    const manager = useToastManager()
    const notify = () =>
      manager.add({
        title: `Saved from ${props.label}`,
        timeout: 0,
        actionProps: { children: 'Undo', onClick: onAction },
      })
    return { notify }
  },
  template: `<button type="button" @click="notify">{{ label }}</button>`,
})

const shell = (content: string) => `
  <ToastProvider>
    <button data-testid="outside">outside</button>
    ${content}
    <ToastPortal>
      <ToastViewport data-testid="viewport" style="position: fixed; right: 0; bottom: 0; width: 280px; z-index: 10">
        <ToastList />
      </ToastViewport>
    </ToastPortal>
  </ToastProvider>`

const singleDialog = shell(`
  <Notify label="Notify from page" />
  <DialogRoot v-model:open="outerOpen">
    <DialogTrigger>Open dialog</DialogTrigger>
    <DialogPortal>
      <DialogBackdrop class="backdrop" />
      <DialogPopup class="dialog" data-testid="outer">
        <DialogTitle>Outer</DialogTitle>
        <Notify label="Notify from dialog" />
        <DialogRoot v-model:open="innerOpen">
          <DialogTrigger>Open inner</DialogTrigger>
          <DialogPortal>
            <DialogPopup class="dialog" data-testid="inner">
              <DialogTitle>Inner</DialogTitle>
              <Notify label="Notify from inner" />
            </DialogPopup>
          </DialogPortal>
        </DialogRoot>
      </DialogPopup>
    </DialogPortal>
  </DialogRoot>`)

async function setup() {
  onAction.mockClear()
  const outerOpen = ref(false)
  const innerOpen = ref(false)
  await renderScenario(singleDialog, () => ({ outerOpen, innerOpen }), { ToastList, Notify })
  return { outerOpen, innerOpen }
}

const toast = () => byTestId('toast')

async function expectInteractiveToast(title: string) {
  await expect.element(toast()).toBeVisible()
  await expect.element(byTestId('toast-title')).toHaveTextContent(title)
  expect(isHidden(toast().element())).toBe(false)
  expect(isHidden(byTestId('viewport').element())).toBe(false)
  await expect.element(page.getByRole('button', { name: 'Undo' })).toBeVisible()
}

describe('Toast while a modal Dialog is open', () => {
  it('a toast triggered from a button inside the dialog stays interactive', async () => {
    const { outerOpen } = await setup()
    await userEvent.click(button('Open dialog'))
    await expect.element(byTestId('outer')).toBeVisible()
    expect(isHidden(byTestId('outside').element())).toBe(true)

    await userEvent.click(button('Notify from dialog'))
    await expectInteractiveToast('Saved from Notify from dialog')

    await userEvent.click(byTestId('toast-title'))
    expect(outerOpen.value).toBe(true)

    await userEvent.click(page.getByRole('button', { name: 'Undo' }))
    expect(onAction).toHaveBeenCalledTimes(1)
    expect(outerOpen.value).toBe(true)
    await expect.element(byTestId('outer')).toBeVisible()

    await userEvent.click(byTestId('toast-close'))
    await expect.element(toast()).not.toBeInTheDocument()
    expect(outerOpen.value).toBe(true)
    await expect.element(byTestId('outer')).toBeVisible()
  })

  it('a toast added before the dialog opened stays exempt from aria-hidden/inert', async () => {
    const { outerOpen } = await setup()
    await userEvent.click(button('Notify from page'))
    await expect.element(toast()).toBeVisible()
    await userEvent.click(button('Open dialog'))
    await expect.element(byTestId('outer')).toBeVisible()
    await expectInteractiveToast('Saved from Notify from page')
    await userEvent.click(byTestId('toast-close'))
    await expect.element(toast()).not.toBeInTheDocument()
    expect(outerOpen.value).toBe(true)
  })

  it('works the same with nested dialogs open', async () => {
    const { outerOpen, innerOpen } = await setup()
    await userEvent.click(button('Open dialog'))
    await userEvent.click(button('Open inner'))
    await expect.element(byTestId('inner')).toBeVisible()

    await userEvent.click(button('Notify from inner'))
    await expectInteractiveToast('Saved from Notify from inner')
    await userEvent.click(byTestId('toast-title'))
    await userEvent.click(page.getByRole('button', { name: 'Undo' }))
    expect(onAction).toHaveBeenCalledTimes(1)
    expect(innerOpen.value).toBe(true)
    expect(outerOpen.value).toBe(true)

    await userEvent.click(byTestId('toast-close'))
    await expect.element(toast()).not.toBeInTheDocument()
    expect(innerOpen.value).toBe(true)
    expect(outerOpen.value).toBe(true)

    // Escape still targets the topmost dialog once the toast is gone.
    ;(page.getByRole('button', { name: 'Notify from inner' }).element() as HTMLElement).focus()
    await userEvent.keyboard('{Escape}')
    await expect.element(byTestId('inner')).not.toBeInTheDocument()
    expect(outerOpen.value).toBe(true)
  })

  it('closing a toast returns focus to where it was, then Escape restores the inner trigger', async () => {
    const { outerOpen, innerOpen } = await setup()
    await userEvent.click(button('Open dialog'))
    await userEvent.click(button('Open inner'))
    await expect.element(byTestId('inner')).toBeVisible()

    await userEvent.click(button('Notify from inner'))
    await expect.element(toast()).toBeVisible()
    await userEvent.click(byTestId('toast-close'))
    await expect.element(toast()).not.toBeInTheDocument()
    await expect
      .poll(() => document.activeElement)
      .toBe(page.getByRole('button', { name: 'Notify from inner' }).element())

    await userEvent.keyboard('{Escape}')
    await expect.element(byTestId('inner')).not.toBeInTheDocument()
    expect(innerOpen.value).toBe(false)
    expect(outerOpen.value).toBe(true)
    await expect
      .poll(() => document.activeElement)
      .toBe(page.getByRole('button', { name: 'Open inner' }).element())
  })

  it('a closing dialog restores focus to its trigger when focus is in the toast viewport', async () => {
    const { outerOpen } = await setup()
    await userEvent.click(button('Open dialog'))
    await userEvent.click(button('Open inner'))
    await expect.element(byTestId('inner')).toBeVisible()

    await userEvent.click(button('Notify from inner'))
    await userEvent.click(button('Notify from inner'))
    await expect.poll(() => document.querySelectorAll('[data-testid="toast"]').length).toBe(2)
    await userEvent.click(byTestId('toast-close').first())
    await expect.poll(() => document.querySelectorAll('[data-testid="toast"]').length).toBe(1)
    // A pointer close returns focus to where it was before the press.
    await expect
      .poll(() => document.activeElement)
      .toBe(page.getByRole('button', { name: 'Notify from inner' }).element())
    await userEvent.keyboard('{F6}')
    await expect.poll(() => document.activeElement).toBe(byTestId('viewport').element())

    await userEvent.keyboard('{Escape}')
    await expect.element(byTestId('inner')).not.toBeInTheDocument()
    expect(outerOpen.value).toBe(true)
    await expect
      .poll(() => document.activeElement)
      .toBe(page.getByRole('button', { name: 'Open inner' }).element())
  })
})
