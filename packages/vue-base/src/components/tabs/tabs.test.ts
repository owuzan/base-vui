import { afterAll, beforeAll, describe, expect, it, vi } from 'vitest'
import { page, userEvent } from 'vitest/browser'
import { render } from 'vitest-browser-vue'
import { nextTick, ref } from 'vue'
import * as Tabs from '.'
import DirectionProvider from '../direction-provider/DirectionProvider.vue'
import { CSPProvider } from '../csp-provider'

const components = {
  TabsRoot: Tabs.Root,
  TabsList: Tabs.List,
  TabsTab: Tabs.Tab,
  TabsIndicator: Tabs.Indicator,
  TabsPanel: Tabs.Panel,
  DirectionProvider,
  CSPProvider,
}

const style = document.createElement('style')
style.textContent = `
  .list { display: flex; position: relative; width: 400px; }
  .list[data-orientation="vertical"] { flex-direction: column; }
  .list button { width: 100px; height: 30px; margin: 0; padding: 0; border: 0; }
  .fade { transition: opacity 120ms linear; }
  .fade[data-starting-style], .fade[data-ending-style] { opacity: 0; }
`
beforeAll(() => document.head.appendChild(style))
afterAll(() => style.remove())

function tabs(root = '', list = '', tabAttrs: Record<number, string> = {}, panel = '') {
  return `
    <TabsRoot data-testid="root" ${root}>
      <TabsList class="list" data-testid="list" ${list}>
        ${[0, 1, 2].map((i) => `<TabsTab :value="${i}" ${tabAttrs[i] ?? ''}>Tab ${i}</TabsTab>`).join('')}
        <TabsIndicator data-testid="indicator" />
      </TabsList>
      ${[0, 1, 2].map((i) => `<TabsPanel :value="${i}" data-testid="panel-${i}" ${panel}>Panel ${i}</TabsPanel>`).join('')}
    </TabsRoot>`
}

const tab = (i: number) => page.getByRole('tab', { name: `Tab ${i}` })
const panelEl = (i: number) => document.querySelector<HTMLElement>(`[data-testid="panel-${i}"]`)
const focused = () => document.activeElement?.textContent?.trim()

describe('Tabs', () => {
  describe('rendering and ARIA', () => {
    it('renders tablist, tabs and the first panel by default', async () => {
      await render({ components, template: tabs() })
      const list = page.getByRole('tablist')
      await expect.element(list).not.toHaveAttribute('aria-orientation')
      await expect.element(tab(0)).toHaveAttribute('aria-selected', 'true')
      await expect.element(tab(1)).toHaveAttribute('aria-selected', 'false')
      expect(tab(0).element().tagName).toBe('BUTTON')
      const panel = page.getByRole('tabpanel')
      await expect.element(panel).toHaveTextContent('Panel 0')
      await expect.element(panel).toHaveAttribute('aria-labelledby', tab(0).element().id)
      await expect.element(tab(0)).toHaveAttribute('aria-controls', panel.element().id)
      await expect.element(panel).toHaveAttribute('tabindex', '0')
      expect(panelEl(1)).toBeNull()
    })

    it('uses roving tabindex on tabs', async () => {
      await render({ components, template: tabs(':default-value="1"') })
      await expect.element(tab(1)).toHaveAttribute('tabindex', '0')
      await expect.element(tab(0)).toHaveAttribute('tabindex', '-1')
      await userEvent.click(page.getByTestId('panel-1'))
      await userEvent.tab({ shift: true })
      expect(focused()).toBe('Tab 1')
    })

    it('exposes state to the tab slot', async () => {
      await render({
        components,
        template: `<TabsRoot><TabsList>
          <TabsTab :value="0" v-slot="{ active }">{{ active ? 'on' : 'off' }}</TabsTab>
        </TabsList></TabsRoot>`,
      })
      await expect.element(page.getByRole('tab')).toHaveTextContent('on')
    })
  })

  describe('state', () => {
    it('is uncontrolled and emits valueChange', async () => {
      const onValueChange = vi.fn()
      await render({
        components,
        setup: () => ({ onValueChange }),
        template: tabs('@value-change="onValueChange"'),
      })
      await userEvent.click(tab(2))
      await expect.element(page.getByTestId('panel-2')).toBeVisible()
      expect(panelEl(0)).toBeNull()
      expect(onValueChange).toHaveBeenCalledWith(2, expect.objectContaining({ reason: 'none' }))
    })

    it('is controlled with v-model and supports string values and null', async () => {
      const value = ref<unknown>('b')
      await render({
        components,
        setup: () => ({ value }),
        template: `<TabsRoot v-model="value"><TabsList>
            <TabsTab value="a">Tab a</TabsTab><TabsTab value="b">Tab b</TabsTab>
          </TabsList>
          <TabsPanel value="a" data-testid="pa">A</TabsPanel><TabsPanel value="b" data-testid="pb">B</TabsPanel>
        </TabsRoot>`,
      })
      await expect.element(page.getByTestId('pb')).toBeVisible()
      await userEvent.click(page.getByRole('tab', { name: 'Tab a' }))
      expect(value.value).toBe('a')
      await expect.element(page.getByTestId('pa')).toBeVisible()
      value.value = null
      await expect.poll(() => document.querySelector('[role="tabpanel"]')).toBeNull()
      await expect
        .element(page.getByRole('tab', { name: 'Tab a' }))
        .toHaveAttribute('aria-selected', 'false')
    })

    it('skips a disabled first tab on initial selection', async () => {
      const onValueChange = vi.fn()
      await render({
        components,
        setup: () => ({ onValueChange }),
        template: tabs('@value-change="onValueChange"', '', { 0: 'disabled' }),
      })
      await expect.element(tab(1)).toHaveAttribute('aria-selected', 'true')
      expect(onValueChange).toHaveBeenCalledWith(1, expect.objectContaining({ reason: 'initial' }))
    })

    it('selects another tab when the active tab is removed', async () => {
      const show = ref(true)
      const onValueChange = vi.fn()
      await render({
        components,
        setup: () => ({ show, onValueChange }),
        template: `<TabsRoot :default-value="1" @value-change="onValueChange"><TabsList>
            <TabsTab :value="0">Tab 0</TabsTab><TabsTab v-if="show" :value="1">Tab 1</TabsTab>
          </TabsList></TabsRoot>`,
      })
      show.value = false
      await expect.element(tab(0)).toHaveAttribute('aria-selected', 'true')
      expect(onValueChange).toHaveBeenCalledWith(0, expect.objectContaining({ reason: 'missing' }))
    })
  })

  describe('keyboard', () => {
    it('arrow keys move focus without activating by default; Enter activates', async () => {
      await render({ components, template: tabs() })
      ;(tab(0).element() as HTMLElement).focus()
      await userEvent.keyboard('{ArrowRight}')
      expect(focused()).toBe('Tab 1')
      await expect.element(tab(0)).toHaveAttribute('aria-selected', 'true')
      await expect.element(tab(1)).toHaveAttribute('tabindex', '0')
      await userEvent.keyboard('{Enter}')
      await expect.element(tab(1)).toHaveAttribute('aria-selected', 'true')
      await userEvent.keyboard('{End}')
      expect(focused()).toBe('Tab 2')
      await userEvent.keyboard('{ArrowRight}')
      expect(focused()).toBe('Tab 0')
      await userEvent.keyboard('{ArrowLeft}')
      expect(focused()).toBe('Tab 2')
      await userEvent.keyboard('{Home}')
      expect(focused()).toBe('Tab 0')
      await userEvent.keyboard(' ')
      await expect.element(tab(0)).toHaveAttribute('aria-selected', 'true')
    })

    it('activateOnFocus selects tabs while navigating', async () => {
      await render({ components, template: tabs('', 'activate-on-focus') })
      ;(tab(0).element() as HTMLElement).focus()
      await userEvent.keyboard('{ArrowRight}')
      await expect.element(tab(1)).toHaveAttribute('aria-selected', 'true')
      await expect.element(page.getByTestId('panel-1')).toBeVisible()
    })

    it('does not loop with loop-focus=false and focuses disabled tabs without activating', async () => {
      await render({
        components,
        template: tabs('', ':loop-focus="false" activate-on-focus', { 1: 'disabled' }),
      })
      ;(tab(0).element() as HTMLElement).focus()
      await userEvent.keyboard('{ArrowRight}')
      expect(focused()).toBe('Tab 1')
      await expect.element(tab(0)).toHaveAttribute('aria-selected', 'true')
      await userEvent.keyboard('{Enter}')
      await expect.element(tab(0)).toHaveAttribute('aria-selected', 'true')
      await userEvent.keyboard('{ArrowRight}')
      expect(focused()).toBe('Tab 2')
      await userEvent.keyboard('{ArrowRight}')
      expect(focused()).toBe('Tab 2')
    })

    it('activateOnFocus ignores focus from a secondary press', async () => {
      await render({ components, template: tabs('', 'activate-on-focus') })
      const el = tab(1).element() as HTMLElement
      el.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true, button: 2 }))
      el.focus()
      await expect.element(tab(0)).toHaveAttribute('aria-selected', 'true')
      document.dispatchEvent(new PointerEvent('pointerup', { bubbles: true, button: 2 }))
      ;(tab(0).element() as HTMLElement).focus()
      el.focus()
      await expect.element(tab(1)).toHaveAttribute('aria-selected', 'true')
    })

    it('vertical orientation uses up/down', async () => {
      await render({ components, template: tabs('orientation="vertical"') })
      await expect
        .element(page.getByRole('tablist'))
        .toHaveAttribute('aria-orientation', 'vertical')
      ;(tab(0).element() as HTMLElement).focus()
      await userEvent.keyboard('{ArrowRight}')
      expect(focused()).toBe('Tab 0')
      await userEvent.keyboard('{ArrowDown}')
      expect(focused()).toBe('Tab 1')
      await userEvent.keyboard('{ArrowUp}')
      expect(focused()).toBe('Tab 0')
    })

    it('mirrors arrow keys in RTL', async () => {
      await render({
        components,
        template: `<DirectionProvider direction="rtl">${tabs()}</DirectionProvider>`,
      })
      ;(tab(0).element() as HTMLElement).focus()
      await userEvent.keyboard('{ArrowLeft}')
      expect(focused()).toBe('Tab 1')
    })

    it('returns the tab stop to the active tab when focus leaves the list', async () => {
      await render({ components, template: tabs() + '<button>after</button>' })
      ;(tab(0).element() as HTMLElement).focus()
      await userEvent.keyboard('{ArrowRight}')
      await expect.element(tab(1)).toHaveAttribute('tabindex', '0')
      ;(page.getByRole('button', { name: 'after' }).element() as HTMLElement).focus()
      await expect.element(tab(0)).toHaveAttribute('tabindex', '0')
      await expect.element(tab(1)).toHaveAttribute('tabindex', '-1')
    })
  })

  describe('disabled', () => {
    it('disabled tabs cannot be selected', async () => {
      const onValueChange = vi.fn()
      await render({
        components,
        setup: () => ({ onValueChange }),
        template: tabs('@value-change="onValueChange"', '', { 2: 'disabled' }),
      })
      await expect.element(tab(2)).not.toHaveAttribute('disabled')
      await expect.element(tab(2)).toHaveAttribute('aria-disabled', 'true')
      await expect.element(tab(2)).toHaveAttribute('data-disabled', '')
      await userEvent.click(tab(2), { force: true })
      expect(onValueChange).not.toHaveBeenCalledWith(2, expect.anything())
      await expect.element(tab(0)).toHaveAttribute('aria-selected', 'true')
    })
  })

  describe('data attributes', () => {
    it('sets active, orientation, index, hidden and activation direction', async () => {
      await render({ components, template: tabs('', '', {}, 'keep-mounted') })
      await expect.element(tab(0)).toHaveAttribute('data-active', '')
      await expect.element(tab(1)).not.toHaveAttribute('data-active')
      await expect.element(tab(0)).toHaveAttribute('data-orientation', 'horizontal')
      await expect
        .element(page.getByTestId('root'))
        .toHaveAttribute('data-activation-direction', 'none')
      await expect.element(page.getByTestId('panel-1')).toHaveAttribute('data-hidden', '')
      await expect.element(page.getByTestId('panel-1')).toHaveAttribute('data-index', '1')
      expect(panelEl(1)!.hidden).toBe(true)
      expect(panelEl(1)!.inert).toBe(true)
      expect(panelEl(0)!.inert).toBe(false)
      await expect.element(page.getByTestId('panel-0')).not.toHaveAttribute('data-hidden')

      await userEvent.click(tab(2))
      await expect
        .element(page.getByTestId('root'))
        .toHaveAttribute('data-activation-direction', 'right')
      await expect
        .element(page.getByTestId('list'))
        .toHaveAttribute('data-activation-direction', 'right')
      await expect.element(tab(2)).toHaveAttribute('data-activation-direction', 'right')
      await expect
        .element(page.getByTestId('panel-2'))
        .toHaveAttribute('data-activation-direction', 'right')
      await userEvent.click(tab(1))
      await expect
        .element(page.getByTestId('root'))
        .toHaveAttribute('data-activation-direction', 'left')
    })

    it('uses up/down activation directions when vertical', async () => {
      await render({ components, template: tabs('orientation="vertical"') })
      await userEvent.click(tab(1))
      await expect
        .element(page.getByTestId('root'))
        .toHaveAttribute('data-activation-direction', 'down')
      await userEvent.click(tab(0))
      await expect
        .element(page.getByTestId('root'))
        .toHaveAttribute('data-activation-direction', 'up')
    })
  })

  describe('indicator', () => {
    it('positions itself with --active-tab-* variables', async () => {
      await render({ components, template: tabs() })
      const indicator = page.getByTestId('indicator')
      await expect.element(indicator).toHaveAttribute('role', 'presentation')
      const v = (name: string) => (indicator.element() as HTMLElement).style.getPropertyValue(name)
      await expect.poll(() => v('--active-tab-width')).toBe('100px')
      expect(v('--active-tab-left')).toBe('0px')
      expect(v('--active-tab-height')).toBe('30px')
      expect(v('--active-tab-top')).toBe('0px')
      expect(v('--active-tab-right')).toBe('300px')
      expect(v('--active-tab-bottom')).toBe('0px')
      await userEvent.click(tab(2))
      await expect.poll(() => v('--active-tab-left')).toBe('200px')
      expect(v('--active-tab-right')).toBe('100px')
    })

    it('updates when the active tab resizes and hides without an active tab', async () => {
      const value = ref<unknown>(0)
      await render({ components, setup: () => ({ value }), template: tabs('v-model="value"') })
      const el = () => document.querySelector<HTMLElement>('[data-testid="indicator"]')
      await expect.poll(() => el()?.style.getPropertyValue('--active-tab-width')).toBe('100px')
      ;(tab(0).element() as HTMLElement).style.width = '150px'
      await expect.poll(() => el()?.style.getPropertyValue('--active-tab-width')).toBe('150px')
      value.value = null
      await expect.poll(() => el()).toBeNull()
    })
  })

  describe('transitions', () => {
    it('panels get starting and ending styles', async () => {
      await render({ components, template: tabs('', '', {}, 'class="fade"') })
      ;(tab(1).element() as HTMLElement).click()
      await nextTick()
      expect(panelEl(1)!.hasAttribute('data-starting-style')).toBe(true)
      expect(panelEl(0)!.hasAttribute('data-ending-style')).toBe(true)
      await expect.poll(() => panelEl(0)).toBeNull()
      expect(panelEl(1)!.hasAttribute('data-starting-style')).toBe(false)
    })
  })
  describe('change event details', () => {
    it('passes cancelable details with the tab element and activation direction', async () => {
      const onValueChange = vi.fn()
      await render({
        components,
        setup: () => ({ onValueChange }),
        template: tabs('@value-change="onValueChange"'),
      })
      await userEvent.click(tab(2))
      const details = onValueChange.mock.calls.at(-1)![1]
      expect(details.reason).toBe('none')
      expect(details.activationDirection).toBe('right')
      expect(details.trigger).toBe(tab(2).element())
      expect(details.isCanceled).toBe(false)
    })

    it('cancel() keeps the current tab', async () => {
      await render({
        components,
        setup: () => ({ cancel: (_v: unknown, d: { cancel: () => void }) => d.cancel() }),
        template: tabs('@value-change="cancel"'),
      })
      await userEvent.click(tab(1))
      await new Promise((r) => setTimeout(r, 30))
      await expect.element(tab(0)).toHaveAttribute('aria-selected', 'true')
      await expect.element(tab(1)).toHaveAttribute('aria-selected', 'false')
    })

    it('fallback selections carry an event and no trigger', async () => {
      const onValueChange = vi.fn()
      await render({
        components,
        setup: () => ({ onValueChange }),
        template: tabs('@value-change="onValueChange"', '', { 0: 'disabled' }),
      })
      await expect.poll(() => onValueChange.mock.calls.length).toBe(1)
      const details = onValueChange.mock.calls[0][1]
      expect(details.reason).toBe('initial')
      expect(details.event).toBeInstanceOf(Event)
      expect(details.trigger).toBeUndefined()
    })
  })

  describe('automatic changes', () => {
    const cancelAll = vi.fn((_v: unknown, d: { cancel: () => void }) => d.cancel())

    it('notifies once with reason initial when defaultValue is omitted', async () => {
      const onValueChange = vi.fn()
      await render({
        components,
        setup: () => ({ onValueChange }),
        template: tabs('@value-change="onValueChange"'),
      })
      await expect.poll(() => onValueChange.mock.calls.length).toBe(1)
      expect(onValueChange).toHaveBeenCalledWith(0, expect.objectContaining({ reason: 'initial' }))
      await nextTick()
      expect(onValueChange).toHaveBeenCalledTimes(1)
    })

    it('does not notify when an explicit defaultValue matches an enabled tab', async () => {
      const onValueChange = vi.fn()
      await render({
        components,
        setup: () => ({ onValueChange }),
        template: tabs(':default-value="1" @value-change="onValueChange"'),
      })
      await expect.element(tab(1)).toHaveAttribute('aria-selected', 'true')
      await nextTick()
      expect(onValueChange).not.toHaveBeenCalled()
    })

    it('cancel() cannot prevent the initial fallback off a disabled tab', async () => {
      cancelAll.mockClear()
      await render({
        components,
        setup: () => ({ cancelAll }),
        template: tabs('@value-change="cancelAll"', '', { 0: 'disabled' }),
      })
      await expect.element(tab(1)).toHaveAttribute('aria-selected', 'true')
      await expect.element(page.getByTestId('panel-1')).toBeVisible()
      await expect.poll(() => panelEl(0)).toBeNull()
      expect(cancelAll).toHaveBeenCalledWith(1, expect.objectContaining({ reason: 'initial' }))
    })

    it('falls back with reason missing when defaultValue matches no tab', async () => {
      const onValueChange = vi.fn()
      await render({
        components,
        setup: () => ({ onValueChange }),
        template: tabs(':default-value="9" @value-change="onValueChange"'),
      })
      await expect.element(tab(0)).toHaveAttribute('aria-selected', 'true')
      await expect.element(page.getByTestId('panel-0')).toBeVisible()
      expect(onValueChange).toHaveBeenCalledTimes(1)
      expect(onValueChange).toHaveBeenCalledWith(0, expect.objectContaining({ reason: 'missing' }))
    })

    it('cancel() cannot prevent the missing fallback', async () => {
      cancelAll.mockClear()
      await render({
        components,
        setup: () => ({ cancelAll }),
        template: tabs(':default-value="9" @value-change="cancelAll"'),
      })
      await expect.element(tab(0)).toHaveAttribute('aria-selected', 'true')
      expect(cancelAll).toHaveBeenCalledWith(0, expect.objectContaining({ reason: 'missing' }))
    })

    it('honors an explicit disabled defaultValue on mount, then falls back when disabled again', async () => {
      const disabled = ref(true)
      cancelAll.mockClear()
      await render({
        components,
        setup: () => ({ disabled, cancelAll }),
        template: `<TabsRoot :default-value="1" @value-change="cancelAll"><TabsList>
            <TabsTab :value="0">Tab 0</TabsTab><TabsTab :value="1" :disabled="disabled">Tab 1</TabsTab>
          </TabsList></TabsRoot>`,
      })
      await expect.element(tab(1)).toHaveAttribute('aria-selected', 'true')
      await nextTick()
      expect(cancelAll).not.toHaveBeenCalled()
      disabled.value = false
      await nextTick()
      disabled.value = true
      await expect.element(tab(0)).toHaveAttribute('aria-selected', 'true')
      expect(cancelAll).toHaveBeenCalledTimes(1)
      expect(cancelAll).toHaveBeenCalledWith(0, expect.objectContaining({ reason: 'disabled' }))
    })

    it('falls back to null with reason missing when every tab is removed', async () => {
      const show = ref(true)
      const onValueChange = vi.fn()
      await render({
        components,
        setup: () => ({ show, onValueChange }),
        template: `<TabsRoot :default-value="0" @value-change="onValueChange"><TabsList>
            <TabsTab v-if="show" :value="0">Tab 0</TabsTab>
          </TabsList><TabsPanel :value="0" data-testid="panel-0">P</TabsPanel></TabsRoot>`,
      })
      show.value = false
      await expect.poll(() => onValueChange.mock.calls.length).toBe(1)
      expect(onValueChange).toHaveBeenCalledWith(
        null,
        expect.objectContaining({ reason: 'missing' }),
      )
      await expect.poll(() => panelEl(0)).toBeNull()
    })

    it('keeps the tab stop on an enabled tab when a disabled tab is selected', async () => {
      const value = ref<unknown>(1)
      await render({
        components,
        setup: () => ({ value }),
        template: `<TabsRoot v-model="value"><TabsList>
            <TabsTab :value="0" disabled>Tab 0</TabsTab><TabsTab :value="1">Tab 1</TabsTab>
          </TabsList></TabsRoot>`,
      })
      value.value = 0
      await expect.element(tab(0)).toHaveAttribute('aria-selected', 'true')
      await expect.element(tab(1)).toHaveAttribute('tabindex', '0')
      await expect.element(tab(0)).toHaveAttribute('tabindex', '-1')
    })

    it('controlled roots keep a missing or disabled value without notifying', async () => {
      const value = ref<unknown>(9)
      const onValueChange = vi.fn()
      await render({
        components,
        setup: () => ({ value, onValueChange }),
        template: `<TabsRoot v-model="value" @value-change="onValueChange"><TabsList>
            <TabsTab :value="0" disabled>Tab 0</TabsTab><TabsTab :value="1">Tab 1</TabsTab>
          </TabsList></TabsRoot>`,
      })
      await nextTick()
      value.value = 0
      await expect.element(tab(0)).toHaveAttribute('aria-selected', 'true')
      await nextTick()
      expect(onValueChange).not.toHaveBeenCalled()
      expect(value.value).toBe(0)
    })
  })

  describe('panel state', () => {
    it('exposes transitionStatus to the panel slot', async () => {
      await render({
        components,
        template: `<TabsRoot><TabsList><TabsTab :value="0">Tab 0</TabsTab></TabsList>
          <TabsPanel :value="0" v-slot="{ transitionStatus }"><span data-testid="status">{{ transitionStatus }}</span></TabsPanel></TabsRoot>`,
      })
      await expect.element(page.getByTestId('status')).toHaveTextContent('idle')
    })
  })

  describe('renderBeforeHydration', () => {
    it('renders an inline script with the CSP nonce that positions the indicator', async () => {
      await render({
        components,
        template: `<CSPProvider nonce="n0nce">${tabs().replace('<TabsIndicator data-testid="indicator" />', '<TabsIndicator data-testid="indicator" render-before-hydration />')}</CSPProvider>`,
      })
      const indicator = page.getByTestId('indicator').element() as HTMLElement
      const script = indicator.nextElementSibling as HTMLScriptElement
      expect(script.tagName).toBe('SCRIPT')
      expect(script.nonce).toBe('n0nce')
      await expect.poll(() => indicator.style.getPropertyValue('--active-tab-width')).toBe('100px')

      // Run the script against static server-like markup to check it positions the indicator itself.
      const host = document.createElement('div')
      host.innerHTML = `<div role="tablist" class="list"><button role="tab" aria-selected="false">A</button><button role="tab" aria-selected="true">B</button><span id="ssr-indicator"></span></div>`
      document.body.appendChild(host)
      const fresh = document.createElement('script')
      fresh.textContent = script.textContent
      host.querySelector('[role="tablist"]')!.appendChild(fresh)
      const ssrIndicator = host.querySelector<HTMLElement>('#ssr-indicator')!
      expect(ssrIndicator.style.getPropertyValue('--active-tab-left')).toBe('100px')
      expect(ssrIndicator.style.getPropertyValue('--active-tab-width')).toBe('100px')
      host.remove()
    })

    it('renders no script by default', async () => {
      await render({ components, template: tabs() })
      expect(document.querySelector('script[nonce], [data-testid="list"] script')).toBeNull()
    })
  })

  it('exports Base UI data attribute and CSS variable maps', () => {
    expect(Tabs.TabsTabDataAttributes.active).toBe('data-active')
    expect(Tabs.TabsIndicatorCssVariables.activeTabWidth).toBe('--active-tab-width')
  })
})
