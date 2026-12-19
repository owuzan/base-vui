import { describe, expect, it, vi } from 'vitest'
import { page, userEvent } from 'vitest/browser'
import { render } from 'vitest-browser-vue'
import { nextTick, ref } from 'vue'
import * as NavigationMenu from '.'

const components = {
  NmRoot: NavigationMenu.Root,
  NmList: NavigationMenu.List,
  NmItem: NavigationMenu.Item,
  NmTrigger: NavigationMenu.Trigger,
  NmIcon: NavigationMenu.Icon,
  NmContent: NavigationMenu.Content,
  NmLink: NavigationMenu.Link,
  NmPortal: NavigationMenu.Portal,
  NmPositioner: NavigationMenu.Positioner,
  NmPopup: NavigationMenu.Popup,
  NmViewport: NavigationMenu.Viewport,
  NmArrow: NavigationMenu.Arrow,
  NmBackdrop: NavigationMenu.Backdrop,
}

const popupParts = (portalProps = '') => `
  <NmPortal ${portalProps}>
    <NmBackdrop data-testid="backdrop" />
    <NmPositioner data-testid="positioner" :side-offset="8">
      <NmPopup data-testid="popup">
        <NmArrow data-testid="arrow" />
        <NmViewport data-testid="viewport" />
      </NmPopup>
    </NmPositioner>
  </NmPortal>`

async function renderMenu(
  options: {
    rootProps?: string
    portalProps?: string
    setup?: () => Record<string, unknown>
    disabled?: boolean
    style?: string
    after?: string
  } = {},
) {
  const onValueChange = vi.fn()
  const onOpenChangeComplete = vi.fn()
  const result = await render({
    components,
    setup: () => ({ onValueChange, onOpenChangeComplete, ...options.setup?.() }),
    template: `
      <div>
        <component is="style">${options.style ?? ''}</component>
        <NmRoot
          data-testid="root"
          ${options.rootProps ?? ''}
          @value-change="onValueChange"
          @open-change-complete="onOpenChangeComplete"
        >
          <NmList data-testid="list" style="display: flex; gap: 16px; list-style: none">
            <NmItem value="overview">
              <NmTrigger>Overview <NmIcon data-testid="icon" /></NmTrigger>
              <NmContent data-testid="content-overview" style="width: 200px; height: 80px">
                <NmLink href="#quick-start">Quick start</NmLink>
                <NmLink href="#accessibility">Accessibility</NmLink>
              </NmContent>
            </NmItem>
            <NmItem value="handbook">
              <NmTrigger ${options.disabled ? 'disabled' : ''}>Handbook</NmTrigger>
              <NmContent data-testid="content-handbook" style="width: 300px; height: 120px">
                <NmLink href="#styling" close-on-click>Styling</NmLink>
              </NmContent>
            </NmItem>
            <NmItem>
              <NmLink href="#github" active>GitHub</NmLink>
            </NmItem>
          </NmList>
          ${popupParts(options.portalProps)}
        </NmRoot>
        <button data-testid="outside" style="margin-top: 300px">Outside</button>
        ${options.after ?? ''}
      </div>`,
  })
  return { ...result, onValueChange, onOpenChangeComplete }
}

const trigger = (name: string) => page.getByRole('button', { name })
const testEl = (id: string) => page.getByTestId(id).element() as HTMLElement

describe('NavigationMenu', () => {
  describe('rendering & ARIA', () => {
    it('renders nav > ul > li with collapsed triggers', async () => {
      await renderMenu()
      expect(testEl('root').tagName).toBe('NAV')
      expect(testEl('list').tagName).toBe('UL')
      expect(testEl('list').firstElementChild?.tagName).toBe('LI')
      await expect.element(trigger('Overview')).toHaveAttribute('aria-expanded', 'false')
      await expect.element(trigger('Overview')).toHaveAttribute('type', 'button')
      await expect.element(trigger('Overview')).not.toHaveAttribute('aria-controls')
      await expect.element(page.getByTestId('icon')).toHaveAttribute('aria-hidden', 'true')
      await expect.element(page.getByTestId('popup')).not.toBeInTheDocument()
      await expect.element(page.getByTestId('content-overview')).not.toBeInTheDocument()
    })

    it('links the open trigger to its content and renders content inside the viewport', async () => {
      await renderMenu()
      await userEvent.click(trigger('Overview'))
      await expect.element(trigger('Overview')).toHaveAttribute('aria-expanded', 'true')
      const content = page.getByTestId('content-overview')
      await expect.element(content).toBeVisible()
      expect(trigger('Overview').element().getAttribute('aria-controls')).toBe(content.element().id)
      expect(testEl('viewport').contains(content.element())).toBe(true)
      expect(testEl('popup').tagName).toBe('NAV')
      await expect.element(page.getByTestId('arrow')).toHaveAttribute('aria-hidden', 'true')
    })

    it('marks the active link with aria-current', async () => {
      await renderMenu()
      const link = page.getByRole('link', { name: 'GitHub' })
      await expect.element(link).toHaveAttribute('aria-current', 'page')
      await expect.element(link).toHaveAttribute('data-active', '')
    })
  })

  describe('pointer', () => {
    it('toggles on trigger press', async () => {
      const { onValueChange } = await renderMenu({ rootProps: ':delay="10000"' })
      await userEvent.click(trigger('Overview'), { position: { x: 2, y: 2 } })
      await expect.element(page.getByTestId('content-overview')).toBeVisible()
      expect(onValueChange).toHaveBeenLastCalledWith(
        'overview',
        expect.objectContaining({ reason: 'trigger-press' }),
      )
      await new Promise((resolve) => setTimeout(resolve, 550))
      await userEvent.click(trigger('Overview'), { position: { x: 2, y: 2 } })
      await expect.element(page.getByTestId('popup')).not.toBeInTheDocument()
      expect(onValueChange).toHaveBeenLastCalledWith(
        null,
        expect.objectContaining({ reason: 'trigger-press' }),
      )
    })

    it('opens on hover after the delay and closes when the pointer leaves', async () => {
      const { onValueChange } = await renderMenu({ rootProps: ':delay="200" :close-delay="50"' })
      const start = performance.now()
      await userEvent.hover(trigger('Overview'))
      await expect.element(page.getByTestId('content-overview')).toBeVisible()
      expect(performance.now() - start).toBeGreaterThanOrEqual(200)
      expect(onValueChange).toHaveBeenLastCalledWith(
        'overview',
        expect.objectContaining({ reason: 'trigger-hover' }),
      )
      await userEvent.hover(page.getByTestId('content-overview'))
      await new Promise((resolve) => setTimeout(resolve, 120))
      await expect.element(page.getByTestId('popup')).toBeInTheDocument()
      await userEvent.hover(page.getByTestId('outside'))
      await expect.element(page.getByTestId('popup')).not.toBeInTheDocument()
      expect(onValueChange).toHaveBeenLastCalledWith(
        null,
        expect.objectContaining({ reason: 'trigger-hover' }),
      )
    })

    it('closes after the close delay when the pointer jumps from the trigger away from the popup', async () => {
      const { onValueChange } = await renderMenu({ rootProps: ':delay="0" :close-delay="50"' })
      await userEvent.hover(trigger('Overview'))
      await expect.element(page.getByTestId('content-overview')).toBeVisible()
      await userEvent.hover(page.getByRole('link', { name: 'GitHub' }))
      await expect.element(page.getByTestId('popup')).not.toBeInTheDocument()
      expect(onValueChange).toHaveBeenLastCalledWith(
        null,
        expect.objectContaining({ reason: 'trigger-hover' }),
      )
    })

    it('switches content when hovering another trigger and sets the activation direction', async () => {
      await renderMenu()
      await userEvent.hover(trigger('Overview'))
      await expect.element(page.getByTestId('content-overview')).toBeVisible()
      await userEvent.hover(trigger('Handbook'))
      await expect.element(page.getByTestId('content-handbook')).toBeVisible()
      await expect.element(page.getByTestId('content-overview')).not.toBeInTheDocument()
      await expect
        .element(page.getByTestId('content-handbook'))
        .toHaveAttribute('data-activation-direction', 'right')
      await userEvent.hover(trigger('Overview'))
      await expect
        .element(page.getByTestId('content-overview'))
        .toHaveAttribute('data-activation-direction', 'left')
    })

    it('stays open when clicking a trigger right after it opened on hover', async () => {
      await renderMenu()
      await userEvent.hover(trigger('Overview'))
      await expect.element(page.getByTestId('content-overview')).toBeVisible()
      await userEvent.click(trigger('Overview'))
      await expect.element(trigger('Overview')).toHaveAttribute('data-pressed', '')
      await userEvent.hover(page.getByTestId('outside'))
      await new Promise((resolve) => setTimeout(resolve, 150))
      await expect.element(page.getByTestId('content-overview')).toBeVisible()
    })

    it('closes on outside press', async () => {
      const { onValueChange } = await renderMenu()
      await userEvent.click(trigger('Overview'))
      await expect.element(page.getByTestId('popup')).toBeInTheDocument()
      await userEvent.click(page.getByTestId('outside'))
      await expect.element(page.getByTestId('popup')).not.toBeInTheDocument()
      expect(onValueChange).toHaveBeenLastCalledWith(
        null,
        expect.objectContaining({ reason: 'outside-press' }),
      )
    })

    it('stays open when a toast is clicked', async () => {
      const { onValueChange } = await renderMenu({
        after:
          '<div data-base-ui-toast-viewport><button data-testid="toast-action">Undo</button></div>',
      })
      await userEvent.click(trigger('Overview'))
      await expect.element(page.getByTestId('content-overview')).toBeVisible()
      ;(page.getByRole('link', { name: 'Quick start' }).element() as HTMLElement).focus()
      await userEvent.click(page.getByTestId('toast-action'))
      await expect.element(page.getByTestId('toast-action')).toHaveFocus()
      await new Promise((resolve) => setTimeout(resolve, 30))
      await expect.element(page.getByTestId('content-overview')).toBeVisible()
      expect(onValueChange).toHaveBeenCalledTimes(1)
    })

    it('closes the menu when a closeOnClick link is pressed', async () => {
      const { onValueChange } = await renderMenu()
      await userEvent.click(trigger('Handbook'))
      await userEvent.click(page.getByRole('link', { name: 'Styling' }))
      await expect.element(page.getByTestId('popup')).not.toBeInTheDocument()
      expect(onValueChange).toHaveBeenLastCalledWith(
        null,
        expect.objectContaining({ reason: 'link-press' }),
      )
    })

    it('keeps the menu open when a regular link is pressed', async () => {
      await renderMenu()
      await userEvent.click(trigger('Overview'))
      await userEvent.click(page.getByRole('link', { name: 'Quick start' }))
      await expect.element(page.getByTestId('popup')).toBeInTheDocument()
    })
  })

  describe('keyboard', () => {
    it('moves focus between list items with arrow keys', async () => {
      await renderMenu()
      ;(trigger('Overview').element() as HTMLElement).focus()
      await userEvent.keyboard('{ArrowRight}')
      await expect.element(trigger('Handbook')).toHaveFocus()
      await userEvent.keyboard('{ArrowRight}')
      await expect.element(page.getByRole('link', { name: 'GitHub' })).toHaveFocus()
      await userEvent.keyboard('{Home}')
      await expect.element(trigger('Overview')).toHaveFocus()
      await userEvent.keyboard('{ArrowLeft}')
      await expect.element(page.getByRole('link', { name: 'GitHub' })).toHaveFocus()
    })

    it('opens with ArrowDown and focuses the first link', async () => {
      const { onValueChange } = await renderMenu()
      ;(trigger('Overview').element() as HTMLElement).focus()
      await userEvent.keyboard('{ArrowDown}')
      await expect.element(page.getByRole('link', { name: 'Quick start' })).toHaveFocus()
      expect(onValueChange).toHaveBeenLastCalledWith(
        'overview',
        expect.objectContaining({ reason: 'list-navigation' }),
      )
    })

    it('opens with Enter and closes with Escape, returning focus to the trigger', async () => {
      const { onValueChange } = await renderMenu()
      ;(trigger('Overview').element() as HTMLElement).focus()
      await userEvent.keyboard('{Enter}')
      await expect.element(page.getByTestId('content-overview')).toBeVisible()
      await userEvent.keyboard('{Tab}')
      await expect.element(page.getByRole('link', { name: 'Quick start' })).toHaveFocus()
      await userEvent.keyboard('{Escape}')
      await expect.element(page.getByTestId('popup')).not.toBeInTheDocument()
      await expect.element(trigger('Overview')).toHaveFocus()
      expect(onValueChange).toHaveBeenLastCalledWith(
        null,
        expect.objectContaining({ reason: 'escape-key' }),
      )
    })

    it('tabs through the popup and on to the next trigger', async () => {
      const { onValueChange } = await renderMenu()
      await userEvent.click(trigger('Overview'))
      await userEvent.keyboard('{Tab}')
      await expect.element(page.getByRole('link', { name: 'Quick start' })).toHaveFocus()
      await userEvent.keyboard('{Shift>}{Tab}{/Shift}')
      await expect.element(trigger('Overview')).toHaveFocus()
      await userEvent.keyboard('{Tab}{Tab}')
      await expect.element(page.getByRole('link', { name: 'Accessibility' })).toHaveFocus()
      await userEvent.keyboard('{Tab}')
      await expect.element(trigger('Handbook')).toHaveFocus()
      await expect.element(page.getByTestId('popup')).not.toBeInTheDocument()
      expect(onValueChange).toHaveBeenLastCalledWith(
        null,
        expect.objectContaining({ reason: 'focus-out' }),
      )
    })

    it('closes when focus moves outside', async () => {
      const { onValueChange } = await renderMenu()
      await userEvent.click(trigger('Overview'))
      ;(page.getByTestId('outside').element() as HTMLElement).focus()
      await expect.element(page.getByTestId('popup')).not.toBeInTheDocument()
      expect(onValueChange).toHaveBeenLastCalledWith(
        null,
        expect.objectContaining({ reason: 'focus-out' }),
      )
    })
  })

  describe('state', () => {
    it('supports defaultValue (uncontrolled)', async () => {
      await renderMenu({ rootProps: 'default-value="handbook"' })
      await expect.element(page.getByTestId('content-handbook')).toBeVisible()
      await userEvent.click(trigger('Overview'))
      await expect.element(page.getByTestId('content-overview')).toBeVisible()
    })

    it('supports v-model (controlled)', async () => {
      const value = ref<string | null>(null)
      await renderMenu({ rootProps: 'v-model="value"', setup: () => ({ value }) })
      await userEvent.click(trigger('Handbook'))
      expect(value.value).toBe('handbook')
      await expect.element(page.getByTestId('content-handbook')).toBeVisible()
      value.value = 'overview'
      await expect.element(page.getByTestId('content-overview')).toBeVisible()
      value.value = null
      await expect.element(page.getByTestId('popup')).not.toBeInTheDocument()
    })

    it('does not change when controlled value is not updated', async () => {
      const { onValueChange } = await renderMenu({ rootProps: ':model-value="null"' })
      await userEvent.click(trigger('Overview'))
      expect(onValueChange).toHaveBeenCalledWith('overview', expect.anything())
      await expect.element(page.getByTestId('popup')).not.toBeInTheDocument()
    })

    it('closes through the exposed close() action', async () => {
      const menu = ref<{ close: () => void } | null>(null)
      await renderMenu({
        rootProps: 'ref="menu" default-value="overview"',
        setup: () => ({ menu }),
      })
      await expect.element(page.getByTestId('popup')).toBeInTheDocument()
      menu.value?.close()
      await expect.element(page.getByTestId('popup')).not.toBeInTheDocument()
    })
  })

  describe('disabled', () => {
    it('does not open a disabled trigger on press or hover', async () => {
      const { onValueChange } = await renderMenu({ disabled: true })
      await expect.element(trigger('Handbook')).toHaveAttribute('data-disabled', '')
      await expect.element(trigger('Handbook')).toBeDisabled()
      await userEvent.click(trigger('Handbook'), { force: true })
      await userEvent.hover(trigger('Handbook'), { force: true })
      await new Promise((resolve) => setTimeout(resolve, 120))
      expect(onValueChange).not.toHaveBeenCalled()
    })
  })

  describe('data attributes & CSS variables', () => {
    it('sets open, side and align attributes on the floating parts', async () => {
      await renderMenu()
      await userEvent.click(trigger('Overview'))
      await expect.element(trigger('Overview')).toHaveAttribute('data-popup-open', '')
      await expect.element(page.getByTestId('icon')).toHaveAttribute('data-popup-open', '')
      for (const id of ['positioner', 'popup', 'arrow']) {
        await expect.element(page.getByTestId(id)).toHaveAttribute('data-open', '')
        await expect.element(page.getByTestId(id)).toHaveAttribute('data-side', 'bottom')
        await expect.element(page.getByTestId(id)).toHaveAttribute('data-align', 'center')
      }
      await expect.element(page.getByTestId('backdrop')).toHaveAttribute('data-open', '')
      await expect.element(page.getByTestId('content-overview')).toHaveAttribute('data-open', '')
      const positioner = testEl('positioner')
      expect(positioner.getAttribute('role')).toBe('presentation')
      expect(positioner.style.getPropertyValue('--anchor-width')).toMatch(/px$/)
      expect(positioner.style.getPropertyValue('--transform-origin')).not.toBe('')
      await expect
        .poll(() => testEl('popup').getBoundingClientRect().top)
        .toBeGreaterThan(
          (trigger('Overview').element() as HTMLElement).getBoundingClientRect().bottom,
        )
    })

    it('exposes the active content size as CSS variables', async () => {
      await renderMenu()
      await userEvent.click(trigger('Overview'))
      await expect.poll(() => testEl('popup').style.getPropertyValue('--popup-width')).toBe('200px')
      expect(testEl('popup').style.getPropertyValue('--popup-height')).toBe('80px')
      expect(testEl('positioner').style.getPropertyValue('--positioner-width')).toBe('200px')
      await userEvent.hover(trigger('Handbook'))
      await expect.poll(() => testEl('popup').style.getPropertyValue('--popup-width')).toBe('300px')
      expect(testEl('positioner').style.getPropertyValue('--positioner-height')).toBe('120px')
    })

    it('measures content styled to fill the popup at its natural size', async () => {
      await render({
        components,
        template: `
          <NmRoot>
            <component is="style">
              .fill-popup { width: var(--popup-width); height: var(--popup-height) }
              .fill-viewport { height: 100% }
              .fill-content { width: max-content; height: 100% }
            </component>
            <NmList style="display: flex; gap: 16px; list-style: none">
              <NmItem value="tall">
                <NmTrigger>Tall</NmTrigger>
                <NmContent class="fill-content"><div style="height: 150px">Tall</div></NmContent>
              </NmItem>
              <NmItem value="short">
                <NmTrigger>Short</NmTrigger>
                <NmContent class="fill-content"><div style="height: 40px">Short</div></NmContent>
              </NmItem>
            </NmList>
            <NmPortal>
              <NmPositioner>
                <NmPopup data-testid="popup" class="fill-popup">
                  <NmViewport class="fill-viewport" />
                </NmPopup>
              </NmPositioner>
            </NmPortal>
          </NmRoot>`,
      })
      await userEvent.click(trigger('Tall'))
      await expect
        .poll(() => testEl('popup').style.getPropertyValue('--popup-height'))
        .toBe('150px')
      await userEvent.click(trigger('Short'))
      await expect.poll(() => testEl('popup').style.getPropertyValue('--popup-height')).toBe('40px')
    })

    it('keeps the popup mounted while closed with keepMounted', async () => {
      await renderMenu({ portalProps: 'keep-mounted' })
      await expect.element(page.getByTestId('popup')).toBeInTheDocument()
      await expect.element(page.getByTestId('popup')).not.toBeVisible()
      await expect.element(page.getByTestId('popup')).toHaveAttribute('data-closed', '')
      await userEvent.click(trigger('Overview'))
      await expect.element(page.getByTestId('popup')).toBeVisible()
    })
  })

  describe('transitions', () => {
    it('applies starting/ending styles and waits for the exit transition', async () => {
      const { onOpenChangeComplete } = await renderMenu({
        style: `
          [data-testid="popup"] { transition: opacity 150ms; }
          [data-testid="popup"][data-starting-style], [data-testid="popup"][data-ending-style] { opacity: 0; }`,
      })
      await userEvent.click(trigger('Overview'))
      await expect.poll(() => onOpenChangeComplete.mock.calls).toEqual([[true]])
      expect(testEl('popup').hasAttribute('data-starting-style')).toBe(false)
      await userEvent.click(page.getByTestId('outside'))
      await expect.element(page.getByTestId('popup')).toHaveAttribute('data-ending-style', '')
      await expect.element(page.getByTestId('popup')).toHaveAttribute('data-closed', '')
      await expect.element(page.getByTestId('content-overview')).toBeInTheDocument()
      await expect.element(page.getByTestId('popup')).not.toBeInTheDocument()
      expect(onOpenChangeComplete).toHaveBeenLastCalledWith(false)
    })
  })

  describe('nested', () => {
    const nestedTemplate = `
      <div>
        <NmRoot data-testid="root">
          <NmList>
            <NmItem value="products">
              <NmTrigger>Products</NmTrigger>
              <NmContent>
                <NmRoot data-testid="nested-root" orientation="vertical">
                  <NmList>
                    <NmItem value="hardware">
                      <NmTrigger>Hardware</NmTrigger>
                      <NmContent data-testid="nested-content">
                        <p data-testid="nested-text">Hardware</p>
                        <NmLink href="#laptops" close-on-click>Laptops</NmLink>
                      </NmContent>
                    </NmItem>
                  </NmList>
                  <NmPortal>
                    <NmPositioner side="right" align="start">
                      <NmPopup data-testid="nested-popup"><NmViewport /></NmPopup>
                    </NmPositioner>
                  </NmPortal>
                </NmRoot>
              </NmContent>
            </NmItem>
          </NmList>
          <NmPortal>
            <NmPositioner><NmPopup data-testid="popup"><NmViewport /></NmPopup></NmPositioner>
          </NmPortal>
        </NmRoot>
        <button data-testid="outside" style="margin-top: 300px">Outside</button>
      </div>`

    it('renders a nested root as a div and opens its own popup', async () => {
      await render({ components, template: nestedTemplate })
      await userEvent.click(trigger('Products'))
      await expect.element(page.getByTestId('nested-root')).toBeVisible()
      expect(testEl('nested-root').tagName).toBe('DIV')
      await userEvent.click(trigger('Hardware'))
      await expect.element(page.getByTestId('nested-content')).toBeVisible()
      await expect.element(page.getByTestId('nested-popup')).toHaveAttribute('data-side', 'right')
      await userEvent.click(page.getByTestId('nested-text'))
      await expect.element(page.getByTestId('popup')).toBeInTheDocument()
      await expect.element(page.getByTestId('nested-popup')).toBeInTheDocument()
    })

    it('opens the nested submenu with ArrowRight in a vertical list', async () => {
      await render({ components, template: nestedTemplate })
      await userEvent.click(trigger('Products'))
      ;(trigger('Hardware').element() as HTMLElement).focus()
      await userEvent.keyboard('{ArrowRight}')
      await expect.element(page.getByRole('link', { name: 'Laptops' })).toHaveFocus()
    })

    it('closes the topmost menu first on Escape', async () => {
      await render({ components, template: nestedTemplate })
      await userEvent.click(trigger('Products'))
      await userEvent.click(trigger('Hardware'))
      await expect.element(page.getByTestId('nested-popup')).toBeInTheDocument()
      await userEvent.keyboard('{Escape}')
      await expect.element(page.getByTestId('nested-popup')).not.toBeInTheDocument()
      await expect.element(page.getByTestId('popup')).toBeInTheDocument()
      await expect.element(trigger('Hardware')).toHaveFocus()
      await userEvent.keyboard('{Escape}')
      await expect.element(page.getByTestId('popup')).not.toBeInTheDocument()
    })

    it('keeps the parent open while hovering the nested popup', async () => {
      await render({ components, template: nestedTemplate })
      await userEvent.hover(trigger('Products'))
      await expect.element(page.getByTestId('popup')).toBeInTheDocument()
      await userEvent.hover(trigger('Hardware'))
      await userEvent.hover(page.getByTestId('nested-content'))
      await new Promise((resolve) => setTimeout(resolve, 150))
      await expect.element(page.getByTestId('popup')).toBeInTheDocument()
      await expect.element(page.getByTestId('nested-popup')).toBeInTheDocument()
    })

    it('closes all menus when a closeOnClick link in a nested menu is pressed', async () => {
      await render({ components, template: nestedTemplate })
      await userEvent.click(trigger('Products'))
      await userEvent.click(trigger('Hardware'))
      await userEvent.click(page.getByRole('link', { name: 'Laptops' }))
      await expect.element(page.getByTestId('nested-popup')).not.toBeInTheDocument()
      await expect.element(page.getByTestId('popup')).not.toBeInTheDocument()
    })

    it('keeps ancestor menus open when the nested link-press close is canceled', async () => {
      const onNested = vi.fn((value: unknown, details: { reason: string; cancel: () => void }) => {
        if (value === null && details.reason === 'link-press') details.cancel()
      })
      const onRoot = vi.fn()
      await render({
        components,
        setup: () => ({ onNested, onRoot }),
        template: nestedTemplate
          .replace('data-testid="root"', 'data-testid="root" @value-change="onRoot"')
          .replace(
            'data-testid="nested-root"',
            'data-testid="nested-root" @value-change="onNested"',
          ),
      })
      await userEvent.click(trigger('Products'))
      await userEvent.click(trigger('Hardware'))
      onRoot.mockClear()
      await userEvent.click(page.getByRole('link', { name: 'Laptops' }))
      expect(onNested).toHaveBeenLastCalledWith(
        null,
        expect.objectContaining({ reason: 'link-press' }),
      )
      await expect.element(page.getByTestId('nested-popup')).toBeInTheDocument()
      await expect.element(page.getByTestId('popup')).toBeInTheDocument()
      expect(onRoot).not.toHaveBeenCalledWith(
        null,
        expect.objectContaining({ reason: 'link-press' }),
      )
    })

    it('renders an inline nested menu without a portal', async () => {
      await render({
        components,
        template: `
          <NmRoot>
            <NmList>
              <NmItem value="docs">
                <NmTrigger>Docs</NmTrigger>
                <NmContent>
                  <NmRoot default-value="guides" orientation="vertical">
                    <NmList>
                      <NmItem value="guides">
                        <NmTrigger>Guides</NmTrigger>
                        <NmContent data-testid="inline-content">Guide links</NmContent>
                      </NmItem>
                    </NmList>
                    <NmViewport data-testid="inline-viewport" />
                  </NmRoot>
                </NmContent>
              </NmItem>
            </NmList>
            <NmPortal><NmPositioner><NmPopup><NmViewport /></NmPopup></NmPositioner></NmPortal>
          </NmRoot>`,
      })
      await userEvent.click(trigger('Docs'))
      await expect.element(page.getByTestId('inline-content')).toBeVisible()
      expect(testEl('inline-viewport').contains(testEl('inline-content'))).toBe(true)
    })

    it('keeps an inline nested menu open: Escape and outside press close the parent', async () => {
      await render({
        components,
        template: `
          <div>
            <NmRoot>
              <NmList>
                <NmItem value="docs">
                  <NmTrigger>Docs</NmTrigger>
                  <NmContent>
                    <NmRoot default-value="guides" orientation="vertical">
                      <NmList>
                        <NmItem value="guides">
                          <NmTrigger>Guides</NmTrigger>
                          <NmContent data-testid="inline-content">
                            <NmLink href="#guide">Guide</NmLink>
                          </NmContent>
                        </NmItem>
                      </NmList>
                      <NmViewport />
                    </NmRoot>
                  </NmContent>
                </NmItem>
              </NmList>
              <NmPortal>
                <NmPositioner><NmPopup data-testid="popup"><NmViewport /></NmPopup></NmPositioner>
              </NmPortal>
            </NmRoot>
            <button data-testid="outside" style="margin-top: 300px">Outside</button>
          </div>`,
      })
      await userEvent.click(trigger('Docs'))
      await userEvent.click(trigger('Guides'))
      await expect.element(trigger('Guides')).toHaveAttribute('aria-expanded', 'true')
      await userEvent.click(page.getByRole('link', { name: 'Guide' }))
      await userEvent.keyboard('{Escape}')
      await expect.element(page.getByTestId('popup')).not.toBeInTheDocument()
      await expect.element(trigger('Docs')).toHaveFocus()

      await userEvent.click(trigger('Docs'))
      await expect.element(page.getByTestId('inline-content')).toBeVisible()
      await userEvent.click(page.getByTestId('outside'))
      await expect.element(page.getByTestId('popup')).not.toBeInTheDocument()
    })
  })
  describe('parity additions', () => {
    it('passes cancelable details without a trigger element', async () => {
      const { onValueChange } = await renderMenu()
      await userEvent.click(trigger('Overview'))
      const details = onValueChange.mock.calls[0][1]
      expect(details.reason).toBe('trigger-press')
      expect(details.trigger).toBeUndefined()
      expect(details.isCanceled).toBe(false)
      expect(typeof details.preventUnmountOnClose).toBe('function')
    })

    it('cancel() keeps the menu closed', async () => {
      await renderMenu({
        setup: () => ({ cancel: (_v: unknown, d: { cancel: () => void }) => d.cancel() }),
        rootProps: '@value-change="cancel"',
      })
      await userEvent.click(trigger('Overview'))
      await new Promise((r) => setTimeout(r, 50))
      await expect.element(trigger('Overview')).toHaveAttribute('aria-expanded', 'false')
      await expect.element(page.getByTestId('popup')).not.toBeInTheDocument()
    })

    it('cancel() on outside press keeps the menu open', async () => {
      await renderMenu({
        rootProps: 'default-value="overview" @value-change="cancelClose"',
        setup: () => ({
          cancelClose: (v: unknown, d: { cancel: () => void }) => v === null && d.cancel(),
        }),
      })
      await expect.element(page.getByTestId('popup')).toBeVisible()
      await userEvent.click(page.getByTestId('outside'))
      await new Promise((r) => setTimeout(r, 50))
      await expect.element(page.getByTestId('popup')).toBeVisible()
    })

    it('preventUnmountOnClose keeps the popup mounted until the unmount() action', async () => {
      const menu = ref<NavigationMenu.NavigationMenuRootActions | null>(null)
      const { onOpenChangeComplete } = await renderMenu({
        rootProps: 'ref="menu" default-value="overview" @value-change="hold"',
        setup: () => ({
          menu,
          hold: (_v: unknown, d: { preventUnmountOnClose: () => void }) =>
            d.preventUnmountOnClose(),
        }),
      })
      await expect.element(page.getByTestId('popup')).toBeVisible()
      await userEvent.click(page.getByTestId('outside'))
      await expect.element(trigger('Overview')).toHaveAttribute('aria-expanded', 'false')
      await new Promise((r) => setTimeout(r, 80))
      await expect.element(page.getByTestId('popup')).toBeInTheDocument()
      await expect.element(page.getByTestId('popup')).toHaveAttribute('data-ending-style', '')
      await expect.element(page.getByTestId('popup')).toHaveAttribute('data-closed', '')
      await expect.element(page.getByTestId('content-overview')).toBeInTheDocument()
      expect(onOpenChangeComplete).not.toHaveBeenCalledWith(false)
      menu.value!.unmount()
      await expect.element(page.getByTestId('popup')).not.toBeInTheDocument()
      expect(onOpenChangeComplete).toHaveBeenLastCalledWith(false)
    })

    it('reopening while held cancels the pending unmount', async () => {
      await renderMenu({
        rootProps: 'default-value="overview" @value-change="hold"',
        setup: () => ({
          hold: (_v: unknown, d: { preventUnmountOnClose: () => void }) =>
            d.preventUnmountOnClose(),
        }),
      })
      await userEvent.click(page.getByTestId('outside'))
      await expect.element(page.getByTestId('popup')).toHaveAttribute('data-ending-style', '')
      await userEvent.click(trigger('Handbook'))
      await expect.element(page.getByTestId('popup')).toHaveAttribute('data-open', '')
      await expect.element(page.getByTestId('popup')).not.toHaveAttribute('data-ending-style')
      await expect.element(page.getByTestId('content-handbook')).toBeVisible()
    })

    it('unmount() is a no-op when nothing is held', async () => {
      const menu = ref<NavigationMenu.NavigationMenuRootActions | null>(null)
      const { onOpenChangeComplete } = await renderMenu({
        rootProps: 'ref="menu" default-value="overview"',
        setup: () => ({ menu }),
      })
      menu.value!.unmount()
      await new Promise((r) => setTimeout(r, 30))
      await expect.element(page.getByTestId('popup')).toBeVisible()
      expect(onOpenChangeComplete).not.toHaveBeenCalled()
    })

    it('sets data-instant on the positioner for a fresh open but not when switching items', async () => {
      await renderMenu()
      ;(trigger('Overview').element() as HTMLElement).click()
      await nextTick()
      await nextTick()
      expect(testEl('positioner').hasAttribute('data-instant')).toBe(true)
      await expect.element(page.getByTestId('positioner')).not.toHaveAttribute('data-instant')
      ;(trigger('Handbook').element() as HTMLElement).click()
      await nextTick()
      await nextTick()
      expect(testEl('positioner').hasAttribute('data-instant')).toBe(false)
      await expect.element(page.getByTestId('content-handbook')).toBeVisible()
    })

    it('exposes positioner and backdrop state to slots', async () => {
      await render({
        components,
        template: `
          <NmRoot default-value="a">
            <NmList><NmItem value="a"><NmTrigger>A</NmTrigger><NmContent>Content A</NmContent></NmItem></NmList>
            <NmPortal>
              <NmBackdrop v-slot="{ open, transitionStatus }"><i data-testid="backdrop-state">{{ open }}|{{ transitionStatus }}</i></NmBackdrop>
              <NmPositioner v-slot="{ side, instant }">
                <i data-testid="positioner-state">{{ side }}|{{ instant }}</i>
                <NmPopup><NmViewport /></NmPopup>
              </NmPositioner>
            </NmPortal>
          </NmRoot>`,
      })
      await expect.element(page.getByTestId('backdrop-state')).toHaveTextContent('true|idle')
      await expect.element(page.getByTestId('positioner-state')).toHaveTextContent('bottom|false')
    })

    it('exposes arrow state to its slot', async () => {
      await render({
        components,
        template: `
          <NmRoot default-value="a">
            <NmList><NmItem value="a"><NmTrigger>A</NmTrigger><NmContent>Content A</NmContent></NmItem></NmList>
            <NmPortal>
              <NmPositioner side="top" align="start">
                <NmPopup>
                  <NmArrow v-slot="{ open, side, align, uncentered }">
                    <i data-testid="arrow-state">{{ open }}|{{ side }}|{{ align }}|{{ typeof uncentered }}</i>
                  </NmArrow>
                  <NmViewport />
                </NmPopup>
              </NmPositioner>
            </NmPortal>
          </NmRoot>`,
      })
      await expect
        .poll(() => page.getByTestId('arrow-state').element().textContent?.trim())
        .toMatch(/^true\|(top|bottom)\|start\|boolean$/)
    })

    it('exports the Base UI state and value types', () => {
      const states: [
        NavigationMenu.NavigationMenuRootValue<string>,
        NavigationMenu.NavigationMenuListState,
        NavigationMenu.NavigationMenuItemState,
        NavigationMenu.NavigationMenuIconState,
        NavigationMenu.NavigationMenuLinkState,
        NavigationMenu.NavigationMenuPortalState,
        NavigationMenu.NavigationMenuViewportState,
        NavigationMenu.NavigationMenuArrowState,
        NavigationMenu.NavigationMenuPopupState['side'],
        NavigationMenu.NavigationMenuPositionerState['align'],
      ] = [
        null,
        { open: false },
        { open: false },
        { open: true },
        { active: true },
        {},
        {},
        { open: true, side: 'bottom', align: 'center', uncentered: false },
        'inline-start',
        'end',
      ]
      expect(states).toHaveLength(10)
    })

    it('exports Base UI data attribute and CSS variable maps', () => {
      expect(NavigationMenu.NavigationMenuPositionerDataAttributes.instant).toBe('data-instant')
      expect(NavigationMenu.NavigationMenuPopupCssVariables.popupWidth).toBe('--popup-width')
    })
  })
})
