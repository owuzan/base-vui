import { describe, expect, it } from 'vitest'
import { page, userEvent } from 'vitest/browser'
import { ref } from 'vue'
import {
  button,
  byTestId,
  clickCorner,
  hiddenButton,
  isHidden,
  renderScenario,
  useScenarioStyles,
} from './setup'

useScenarioStyles()

describe('Dialog inside Dialog', () => {
  const template = (innerBackdrop = '') => `
    <button data-testid="outside">outside</button>
    <DialogRoot v-model:open="outerOpen">
      <DialogTrigger>Open outer</DialogTrigger>
      <DialogPortal>
        <DialogBackdrop class="backdrop" data-testid="outer-backdrop" />
        <DialogPopup class="dialog" data-testid="outer">
          <DialogTitle>Outer</DialogTitle>
          <button>outer action</button>
          <DialogRoot v-model:open="innerOpen">
            <DialogTrigger>Open inner</DialogTrigger>
            <DialogPortal>
              ${innerBackdrop}
              <DialogPopup class="dialog" data-testid="inner">
                <DialogTitle>Inner</DialogTitle>
                <button>inner action</button>
                <DialogClose>Close inner</DialogClose>
              </DialogPopup>
            </DialogPortal>
          </DialogRoot>
        </DialogPopup>
      </DialogPortal>
    </DialogRoot>`

  async function openBoth(innerBackdrop = '') {
    const outerOpen = ref(false)
    const innerOpen = ref(false)
    await renderScenario(template(innerBackdrop), () => ({ outerOpen, innerOpen }))
    await userEvent.click(button('Open outer'))
    await expect.element(byTestId('outer')).toBeVisible()
    await userEvent.click(button('Open inner'))
    await expect.element(byTestId('inner')).toBeVisible()
    return { outerOpen, innerOpen }
  }

  it('opens the inner dialog and traps focus inside it', async () => {
    await openBoth()
    await expect.element(button('inner action')).toHaveFocus()
    await expect.element(byTestId('inner')).toHaveAttribute('data-nested', '')
    await expect.element(byTestId('outer')).toHaveAttribute('data-nested-dialog-open', '')
    await userEvent.tab()
    await expect.element(button('Close inner')).toHaveFocus()
    await userEvent.tab()
    await expect.element(button('inner action')).toHaveFocus()
    await userEvent.tab({ shift: true })
    await expect.element(button('Close inner')).toHaveFocus()
    ;(hiddenButton('outer action').element() as HTMLElement).focus()
    await expect.element(button('Close inner')).toHaveFocus()
  })

  it('Escape closes only the inner dialog, returns focus to its trigger and keeps the outer trapped', async () => {
    const { outerOpen, innerOpen } = await openBoth()
    await userEvent.keyboard('{Escape}')
    await expect.element(byTestId('inner')).not.toBeInTheDocument()
    expect(innerOpen.value).toBe(false)
    expect(outerOpen.value).toBe(true)
    await expect.element(byTestId('outer')).toBeVisible()
    await expect.element(button('Open inner')).toHaveFocus()
    await expect.element(byTestId('outer')).not.toHaveAttribute('data-nested-dialog-open')
    expect(isHidden(byTestId('outside').element())).toBe(true)
    expect(isHidden(byTestId('outer').element())).toBe(false)

    await userEvent.tab()
    await expect.element(button('outer action')).toHaveFocus()
    await userEvent.tab()
    await expect.element(button('Open inner')).toHaveFocus()
    await userEvent.tab()
    await expect.element(button('outer action')).toHaveFocus()

    await userEvent.keyboard('{Escape}')
    await expect.element(byTestId('outer')).not.toBeInTheDocument()
    await expect.element(button('Open outer')).toHaveFocus()
  })

  it('a backdrop click on the inner dialog closes only the inner one', async () => {
    const { outerOpen } = await openBoth(
      '<DialogBackdrop force-render class="backdrop" data-testid="inner-backdrop" />',
    )
    await clickCorner(byTestId('inner-backdrop'))
    await expect.element(byTestId('inner')).not.toBeInTheDocument()
    expect(outerOpen.value).toBe(true)
    await expect.element(byTestId('outer')).toBeVisible()
    await clickCorner(byTestId('outer-backdrop'))
    await expect.element(byTestId('outer')).not.toBeInTheDocument()
  })

  it('a click on the outer dialog while the inner one is open closes only the inner one', async () => {
    const { outerOpen } = await openBoth()
    await userEvent.click(page.getByText('Outer', { exact: true }))
    await expect.element(byTestId('inner')).not.toBeInTheDocument()
    expect(outerOpen.value).toBe(true)
  })
})

describe('AlertDialog over Dialog', () => {
  it('opens on top of the dialog; Escape and Close only affect the alert', async () => {
    const dialogOpen = ref(false)
    await renderScenario(
      `
      <DialogRoot v-model:open="dialogOpen">
        <DialogTrigger>Edit</DialogTrigger>
        <DialogPortal>
          <DialogBackdrop class="backdrop" />
          <DialogPopup class="dialog" data-testid="dialog">
            <DialogTitle>Edit file</DialogTitle>
            <AlertDialogRoot>
              <AlertDialogTrigger>Delete</AlertDialogTrigger>
              <AlertDialogPortal>
                <AlertDialogBackdrop force-render class="backdrop" data-testid="alert-backdrop" />
                <AlertDialogPopup class="dialog" data-testid="alert">
                  <AlertDialogTitle>Delete file?</AlertDialogTitle>
                  <AlertDialogClose>Cancel</AlertDialogClose>
                </AlertDialogPopup>
              </AlertDialogPortal>
            </AlertDialogRoot>
          </DialogPopup>
        </DialogPortal>
      </DialogRoot>`,
      () => ({ dialogOpen }),
    )
    await userEvent.click(button('Edit'))
    await userEvent.click(button('Delete'))
    const alert = page.getByRole('alertdialog', { name: 'Delete file?' })
    await expect.element(alert).toBeVisible()
    await expect.element(button('Cancel')).toHaveFocus()
    await expect.element(byTestId('dialog')).toHaveAttribute('data-nested-dialog-open', '')

    await clickCorner(byTestId('alert-backdrop'))
    await expect.element(alert).toBeVisible()

    await userEvent.keyboard('{Escape}')
    await expect.element(byTestId('alert')).not.toBeInTheDocument()
    expect(dialogOpen.value).toBe(true)
    await expect.element(button('Delete')).toHaveFocus()

    await userEvent.click(button('Delete'))
    await userEvent.click(button('Cancel'))
    await expect.element(byTestId('alert')).not.toBeInTheDocument()
    expect(dialogOpen.value).toBe(true)
    await userEvent.keyboard('{Escape}')
    await expect.element(byTestId('dialog')).not.toBeInTheDocument()
  })
})

describe('Popover inside Popover', () => {
  it('inner presses keep the outer open, Escape closes one level, outside press closes all', async () => {
    await renderScenario(`
      <button data-testid="outside">outside</button>
      <PopoverRoot>
        <PopoverTrigger>Outer</PopoverTrigger>
        <PopoverPortal><PopoverPositioner>
          <PopoverPopup class="popup" data-testid="outer">
            <PopoverRoot>
              <PopoverTrigger>Inner</PopoverTrigger>
              <PopoverPortal><PopoverPositioner>
                <PopoverPopup class="popup" data-testid="inner"><button>Deep</button></PopoverPopup>
              </PopoverPositioner></PopoverPortal>
            </PopoverRoot>
          </PopoverPopup>
        </PopoverPositioner></PopoverPortal>
      </PopoverRoot>`)
    await userEvent.click(button('Outer'))
    await userEvent.click(button('Inner'))
    await expect.element(byTestId('inner')).toBeVisible()
    await userEvent.click(button('Deep'))
    await expect.element(byTestId('outer')).toBeVisible()
    await userEvent.keyboard('{Escape}')
    await expect.element(byTestId('inner')).not.toBeInTheDocument()
    await expect.element(byTestId('outer')).toBeVisible()
    await expect.element(button('Inner')).toHaveFocus()

    await userEvent.click(button('Inner'))
    await expect.element(byTestId('inner')).toBeVisible()
    await userEvent.click(byTestId('outside'))
    await expect.element(byTestId('inner')).not.toBeInTheDocument()
    await expect.element(byTestId('outer')).not.toBeInTheDocument()
  })
})

describe('ContextMenu inside Dialog', () => {
  it('opens on right click, item press and Escape only close the menu', async () => {
    const dialogOpen = ref(true)
    const picked = ref('')
    await renderScenario(
      `
      <DialogRoot v-model:open="dialogOpen">
        <DialogPortal>
          <DialogPopup class="dialog" data-testid="dialog">
            <DialogTitle>Files</DialogTitle>
            <ContextMenuRoot>
              <ContextMenuTrigger data-testid="area" style="display: block; height: 120px">
                Right click
              </ContextMenuTrigger>
              <ContextMenuPortal><ContextMenuPositioner>
                <ContextMenuPopup class="popup" data-testid="menu">
                  <ContextMenuItem @click="picked = 'rename'">Rename</ContextMenuItem>
                  <ContextMenuItem>Remove</ContextMenuItem>
                </ContextMenuPopup>
              </ContextMenuPositioner></ContextMenuPortal>
            </ContextMenuRoot>
          </DialogPopup>
        </DialogPortal>
      </DialogRoot>`,
      () => ({ dialogOpen, picked }),
    )
    await userEvent.click(byTestId('area'), { button: 'right' })
    await expect.element(byTestId('menu')).toBeVisible()
    await userEvent.click(page.getByRole('menuitem', { name: 'Rename' }))
    await expect.element(byTestId('menu')).not.toBeInTheDocument()
    expect(picked.value).toBe('rename')
    expect(dialogOpen.value).toBe(true)

    await userEvent.click(byTestId('area'), { button: 'right' })
    await expect.element(byTestId('menu')).toBeVisible()
    await userEvent.keyboard('{Escape}')
    await expect.element(byTestId('menu')).not.toBeInTheDocument()
    expect(dialogOpen.value).toBe(true)
    await userEvent.keyboard('{Escape}')
    await expect.element(byTestId('dialog')).not.toBeInTheDocument()
  })
})
