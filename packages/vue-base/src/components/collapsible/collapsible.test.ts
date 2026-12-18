import { afterAll, beforeAll, describe, expect, it, vi } from 'vitest'
import { page, userEvent } from 'vitest/browser'
import { render } from 'vitest-browser-vue'
import { nextTick, ref } from 'vue'
import * as Collapsible from '.'

const components = {
  CollapsibleRoot: Collapsible.Root,
  CollapsibleTrigger: Collapsible.Trigger,
  CollapsiblePanel: Collapsible.Panel,
}

const style = document.createElement('style')
style.textContent = `
  .animated { overflow: hidden; height: var(--collapsible-panel-height); transition: height 120ms linear; }
  .animated[data-starting-style], .animated[data-ending-style] { height: 0; }
  .animated .content { height: 80px; }
`
beforeAll(() => document.head.appendChild(style))
afterAll(() => style.remove())

const trigger = () => page.getByRole('button', { name: 'Toggle' })
const panel = () => page.getByTestId('panel')
const panelEl = () => document.querySelector<HTMLElement>('[data-testid="panel"]')

function basic(extra = '', panelAttrs = '') {
  return `
    <CollapsibleRoot data-testid="root" ${extra}>
      <CollapsibleTrigger>Toggle</CollapsibleTrigger>
      <CollapsiblePanel data-testid="panel" ${panelAttrs}>Content</CollapsiblePanel>
    </CollapsibleRoot>`
}

describe('Collapsible', () => {
  describe('rendering and ARIA', () => {
    it('renders closed by default with aria-expanded=false and no panel', async () => {
      await render({ components, template: basic() })
      await expect.element(trigger()).toHaveAttribute('aria-expanded', 'false')
      await expect.element(trigger()).not.toHaveAttribute('aria-controls')
      expect(trigger().element().tagName).toBe('BUTTON')
      expect(panelEl()).toBeNull()
    })

    it('links the trigger to the open panel with aria-controls', async () => {
      await render({ components, template: basic('default-open') })
      await expect.element(trigger()).toHaveAttribute('aria-expanded', 'true')
      const id = panel().element().id
      expect(id).toBeTruthy()
      await expect.element(trigger()).toHaveAttribute('aria-controls', id)
    })

    it('uses a custom panel id', async () => {
      await render({ components, template: basic('default-open', 'id="custom-panel"') })
      await expect.element(trigger()).toHaveAttribute('aria-controls', 'custom-panel')
    })

    it('supports as and asChild', async () => {
      await render({
        components,
        template: `
          <CollapsibleRoot as="section" data-testid="root" default-open>
            <CollapsibleTrigger as-child :native-button="false"><span>Toggle</span></CollapsibleTrigger>
            <CollapsiblePanel as="article" data-testid="panel">Content</CollapsiblePanel>
          </CollapsibleRoot>`,
      })
      expect(page.getByTestId('root').element().tagName).toBe('SECTION')
      expect(trigger().element().tagName).toBe('SPAN')
      expect(panel().element().tagName).toBe('ARTICLE')
    })

    it('exposes state to slots', async () => {
      await render({
        components,
        template: `
          <CollapsibleRoot v-slot="{ open }">
            <CollapsibleTrigger>Toggle</CollapsibleTrigger>
            <span data-testid="state">{{ open ? 'open' : 'closed' }}</span>
          </CollapsibleRoot>`,
      })
      await expect.element(page.getByTestId('state')).toHaveTextContent('closed')
      await userEvent.click(trigger())
      await expect.element(page.getByTestId('state')).toHaveTextContent('open')
    })
  })

  describe('state', () => {
    it('is uncontrolled and emits openChange with trigger-press', async () => {
      const onOpenChange = vi.fn()
      await render({
        components,
        setup: () => ({ onOpenChange }),
        template: basic('@open-change="onOpenChange"'),
      })
      await userEvent.click(trigger())
      await expect.element(panel()).toBeVisible()
      expect(onOpenChange).toHaveBeenLastCalledWith(
        true,
        expect.objectContaining({ reason: 'trigger-press', event: expect.any(MouseEvent) }),
      )
      await userEvent.click(trigger())
      await expect.poll(() => panelEl()).toBeNull()
      expect(onOpenChange).toHaveBeenLastCalledWith(false, expect.anything())
    })

    it('is controlled with v-model:open', async () => {
      const open = ref(false)
      await render({ components, setup: () => ({ open }), template: basic('v-model:open="open"') })
      open.value = true
      await expect.element(panel()).toBeVisible()
      await userEvent.click(trigger())
      expect(open.value).toBe(false)
      await expect.poll(() => panelEl()).toBeNull()
    })

    it('stays closed when controlled without updating', async () => {
      await render({ components, template: basic(':open="false"') })
      await userEvent.click(trigger())
      await new Promise((r) => setTimeout(r, 30))
      expect(panelEl()).toBeNull()
      await expect.element(trigger()).toHaveAttribute('aria-expanded', 'false')
    })
  })

  describe('keyboard', () => {
    it('toggles with Enter and Space', async () => {
      await render({ components, template: basic() })
      ;(trigger().element() as HTMLElement).focus()
      await userEvent.keyboard('{Enter}')
      await expect.element(panel()).toBeVisible()
      await userEvent.keyboard(' ')
      await expect.poll(() => panelEl()).toBeNull()
    })
  })

  describe('disabled', () => {
    it('blocks toggling and sets data-disabled', async () => {
      const onOpenChange = vi.fn()
      await render({
        components,
        setup: () => ({ onOpenChange }),
        template: basic('disabled @open-change="onOpenChange"'),
      })
      await expect.element(trigger()).toBeDisabled()
      await expect.element(trigger()).toHaveAttribute('data-disabled', '')
      await expect.element(page.getByTestId('root')).toHaveAttribute('data-disabled', '')
      await userEvent.click(trigger(), { force: true })
      expect(onOpenChange).not.toHaveBeenCalled()
      expect(panelEl()).toBeNull()
    })

    it('sets data-disabled on the panel when the root is disabled', async () => {
      await render({ components, template: basic('disabled', 'keep-mounted') })
      await expect.element(panel()).toHaveAttribute('data-disabled', '')
    })

    it('does not set data-disabled on the panel of an enabled root', async () => {
      await render({ components, template: basic('', 'keep-mounted') })
      await expect.element(panel()).not.toHaveAttribute('data-disabled')
    })

    it('disables only the trigger with its own disabled prop', async () => {
      const onOpenChange = vi.fn()
      await render({
        components,
        setup: () => ({ onOpenChange }),
        template: `
          <CollapsibleRoot data-testid="root" @open-change="onOpenChange">
            <CollapsibleTrigger disabled>Toggle</CollapsibleTrigger>
            <CollapsiblePanel data-testid="panel">Content</CollapsiblePanel>
          </CollapsibleRoot>`,
      })
      await expect.element(trigger()).toBeDisabled()
      await expect.element(trigger()).toHaveAttribute('data-disabled', '')
      await expect.element(page.getByTestId('root')).not.toHaveAttribute('data-disabled')
      await userEvent.click(trigger(), { force: true })
      expect(onOpenChange).not.toHaveBeenCalled()
    })

    it('lets the trigger disabled prop override the root', async () => {
      await render({
        components,
        template: `
          <CollapsibleRoot disabled>
            <CollapsibleTrigger :disabled="false">Toggle</CollapsibleTrigger>
            <CollapsiblePanel data-testid="panel">Content</CollapsiblePanel>
          </CollapsibleRoot>`,
      })
      await expect.element(trigger()).not.toBeDisabled()
      await expect.element(trigger()).not.toHaveAttribute('data-disabled')
    })
  })

  describe('data attributes', () => {
    it('reflects open state on all parts', async () => {
      await render({ components, template: basic('', 'keep-mounted') })
      const root = page.getByTestId('root')
      await expect.element(root).toHaveAttribute('data-closed', '')
      await expect.element(panel()).toHaveAttribute('data-closed', '')
      await expect.element(trigger()).not.toHaveAttribute('data-panel-open')
      await userEvent.click(trigger())
      await expect.element(root).toHaveAttribute('data-open', '')
      await expect.element(root).not.toHaveAttribute('data-closed')
      await expect.element(panel()).toHaveAttribute('data-open', '')
      await expect.element(trigger()).toHaveAttribute('data-panel-open', '')
    })
  })

  describe('keepMounted and hiddenUntilFound', () => {
    it('keepMounted keeps the closed panel hidden in the DOM', async () => {
      await render({ components, template: basic('', 'keep-mounted') })
      expect(panelEl()).not.toBeNull()
      expect(panelEl()!.hidden).toBe(true)
      await userEvent.click(trigger())
      await expect.element(panel()).toBeVisible()
      await userEvent.click(trigger())
      await expect.poll(() => panelEl()?.hidden).toBe(true)
    })

    it('hiddenUntilFound uses hidden="until-found" and opens on beforematch', async () => {
      const onOpenChange = vi.fn()
      await render({
        components,
        setup: () => ({ onOpenChange }),
        template: basic('@open-change="onOpenChange"', 'hidden-until-found'),
      })
      await expect.element(panel()).toHaveAttribute('hidden', 'until-found')
      panelEl()!.dispatchEvent(new Event('beforematch'))
      await expect.element(panel()).not.toHaveAttribute('hidden')
      expect(onOpenChange).toHaveBeenCalledWith(true, expect.objectContaining({ reason: 'none' }))
    })
  })

  describe('transitions', () => {
    it('animates height through --collapsible-panel-height and starting/ending styles', async () => {
      await render({
        components,
        template: `
          <CollapsibleRoot data-testid="root">
            <CollapsibleTrigger>Toggle</CollapsibleTrigger>
            <CollapsiblePanel data-testid="panel" class="animated"><div class="content">Content</div></CollapsiblePanel>
          </CollapsibleRoot>`,
      })
      ;(trigger().element() as HTMLElement).click()
      await nextTick()
      expect(panelEl()!.hasAttribute('data-starting-style')).toBe(true)
      expect(panelEl()!.style.getPropertyValue('--collapsible-panel-height')).toBe('80px')
      await expect.element(panel()).not.toHaveAttribute('data-starting-style')
      const midOpen = panelEl()!.getBoundingClientRect().height
      expect(midOpen).toBeLessThan(80)
      await expect
        .poll(() => panelEl()!.style.getPropertyValue('--collapsible-panel-height'))
        .toBe('auto')
      expect(panelEl()!.getBoundingClientRect().height).toBe(80)

      ;(trigger().element() as HTMLElement).click()
      await nextTick()
      expect(panelEl()!.hasAttribute('data-ending-style')).toBe(true)
      expect(panelEl()!.style.getPropertyValue('--collapsible-panel-height')).toBe('80px')
      await new Promise((r) => setTimeout(r, 50))
      expect(panelEl()).not.toBeNull()
      expect(panelEl()!.getBoundingClientRect().height).toBeLessThan(80)
      await expect.poll(() => panelEl()).toBeNull()
    })

    it('exposes the panel width variable', async () => {
      await render({
        components,
        template: `
          <CollapsibleRoot>
            <CollapsibleTrigger>Toggle</CollapsibleTrigger>
            <CollapsiblePanel data-testid="panel" class="animated"><div class="content" style="width: 120px">x</div></CollapsiblePanel>
          </CollapsibleRoot>`,
      })
      await userEvent.click(trigger())
      await nextTick()
      expect(panelEl()!.style.getPropertyValue('--collapsible-panel-width')).not.toBe('auto')
    })

    it('reflects transition status on the root', async () => {
      await render({
        components,
        template: `
          <CollapsibleRoot data-testid="root">
            <CollapsibleTrigger>Toggle</CollapsibleTrigger>
            <CollapsiblePanel data-testid="panel" class="animated"><div class="content">x</div></CollapsiblePanel>
          </CollapsibleRoot>`,
      })
      await userEvent.click(trigger())
      await expect
        .poll(() => panelEl()?.style.getPropertyValue('--collapsible-panel-height'))
        .toBe('auto')
      await userEvent.click(trigger())
      await expect.element(page.getByTestId('root')).toHaveAttribute('data-ending-style', '')
      await expect.poll(() => panelEl()).toBeNull()
      await expect.element(page.getByTestId('root')).not.toHaveAttribute('data-ending-style')
    })

    it('exposes open, disabled and transitionStatus in the trigger slot state', async () => {
      await render({
        components,
        template: `
          <CollapsibleRoot>
            <CollapsibleTrigger v-slot="state" data-testid="trigger">
              <span data-testid="trigger-state">{{ JSON.stringify(state) }}</span>
            </CollapsibleTrigger>
            <CollapsiblePanel data-testid="panel" class="animated"><div class="content">x</div></CollapsiblePanel>
          </CollapsibleRoot>`,
      })
      const triggerState = () =>
        JSON.parse(page.getByTestId('trigger-state').element().textContent ?? '{}')
      expect(triggerState()).toEqual({ open: false, disabled: false })
      ;(page.getByTestId('trigger').element() as HTMLElement).click()
      await nextTick()
      expect(triggerState()).toEqual({ open: true, disabled: false, transitionStatus: 'starting' })
      await expect.poll(() => triggerState().transitionStatus).toBe('idle')
      ;(page.getByTestId('trigger').element() as HTMLElement).click()
      await nextTick()
      expect(triggerState()).toEqual({ open: false, disabled: false, transitionStatus: 'ending' })
    })
  })
  describe('change event details', () => {
    it('passes cancelable details with the trigger element', async () => {
      const onOpenChange = vi.fn()
      await render({
        components,
        setup: () => ({ onOpenChange }),
        template: basic('@open-change="onOpenChange"'),
      })
      await userEvent.click(trigger())
      const details = onOpenChange.mock.calls[0][1]
      expect(details.trigger).toBe(trigger().element())
      expect(details.isCanceled).toBe(false)
      expect(details.isPropagationAllowed).toBe(false)
    })

    it('cancel() keeps the collapsible closed', async () => {
      await render({
        components,
        setup: () => ({ cancel: (_o: boolean, d: { cancel: () => void }) => d.cancel() }),
        template: basic('@open-change="cancel"'),
      })
      await userEvent.click(trigger())
      await new Promise((r) => setTimeout(r, 30))
      expect(panelEl()).toBeNull()
      await expect.element(trigger()).toHaveAttribute('aria-expanded', 'false')
    })

    it('exports Base UI data attribute and CSS variable maps', () => {
      expect(Collapsible.CollapsibleTriggerDataAttributes.panelOpen).toBe('data-panel-open')
      expect(Collapsible.CollapsiblePanelCssVariables.collapsiblePanelHeight).toBe(
        '--collapsible-panel-height',
      )
    })
  })
})
