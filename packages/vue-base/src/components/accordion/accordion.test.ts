import { afterAll, beforeAll, describe, expect, it, vi } from 'vitest'
import { page, userEvent } from 'vitest/browser'
import { render } from 'vitest-browser-vue'
import { nextTick, ref } from 'vue'
import * as Accordion from '.'
import DirectionProvider from '../direction-provider/DirectionProvider.vue'

const components = {
  AccordionRoot: Accordion.Root,
  AccordionItem: Accordion.Item,
  AccordionHeader: Accordion.Header,
  AccordionTrigger: Accordion.Trigger,
  AccordionPanel: Accordion.Panel,
  DirectionProvider,
}

const style = document.createElement('style')
style.textContent = `
  .animated { overflow: hidden; height: var(--accordion-panel-height); transition: height 120ms linear; }
  .animated[data-starting-style], .animated[data-ending-style] { height: 0; }
  .animated .content { height: 60px; }
`
beforeAll(() => document.head.appendChild(style))
afterAll(() => style.remove())

function items(itemAttrs: Record<string, string> = {}, panelAttrs = '') {
  return ['a', 'b', 'c']
    .map(
      (v) => `
      <AccordionItem value="${v}" data-testid="item-${v}" ${itemAttrs[v] ?? ''}>
        <AccordionHeader data-testid="header-${v}">
          <AccordionTrigger>Trigger ${v}</AccordionTrigger>
        </AccordionHeader>
        <AccordionPanel data-testid="panel-${v}" ${panelAttrs}>Panel ${v}</AccordionPanel>
      </AccordionItem>`,
    )
    .join('')
}

const trigger = (v: string) => page.getByRole('button', { name: `Trigger ${v}` })
const panelEl = (v: string) => document.querySelector<HTMLElement>(`[data-testid="panel-${v}"]`)
const focused = () => document.activeElement?.textContent?.trim()

describe('Accordion', () => {
  describe('rendering and ARIA', () => {
    it('renders headers as h3 and triggers as buttons with aria-expanded', async () => {
      await render({
        components,
        template: `<AccordionRoot data-testid="root">${items()}</AccordionRoot>`,
      })
      expect(page.getByTestId('header-a').element().tagName).toBe('H3')
      await expect.element(trigger('a')).toHaveAttribute('aria-expanded', 'false')
      await expect.element(trigger('a')).not.toHaveAttribute('aria-controls')
      expect(panelEl('a')).toBeNull()
      await expect.element(page.getByTestId('root')).toHaveAttribute('data-orientation', 'vertical')
    })

    it('links trigger and panel (region labelled by trigger)', async () => {
      await render({
        components,
        template: `<AccordionRoot :default-value="['a']">${items()}</AccordionRoot>`,
      })
      const region = page.getByRole('region', { name: 'Trigger a' })
      await expect.element(region).toHaveTextContent('Panel a')
      const panelId = region.element().id
      await expect.element(trigger('a')).toHaveAttribute('aria-controls', panelId)
      await expect.element(trigger('a')).toHaveAttribute('aria-expanded', 'true')
      await expect.element(region).toHaveAttribute('aria-labelledby', trigger('a').element().id)
    })

    it('generates item values when omitted', async () => {
      const value = ref<unknown[]>([])
      await render({
        components,
        setup: () => ({ value }),
        template: `
          <AccordionRoot v-model="value">
            <AccordionItem><AccordionHeader><AccordionTrigger>Trigger x</AccordionTrigger></AccordionHeader>
              <AccordionPanel>X</AccordionPanel></AccordionItem>
          </AccordionRoot>`,
      })
      await userEvent.click(trigger('x'))
      expect(value.value).toHaveLength(1)
      expect(typeof value.value[0]).toBe('string')
    })

    it('exposes item state to slots', async () => {
      await render({
        components,
        template: `
          <AccordionRoot>
            <AccordionItem value="a" v-slot="{ open, index }">
              <AccordionHeader><AccordionTrigger>Trigger a</AccordionTrigger></AccordionHeader>
              <span data-testid="state">{{ open }}-{{ index }}</span>
            </AccordionItem>
          </AccordionRoot>`,
      })
      await expect.element(page.getByTestId('state')).toHaveTextContent('false-0')
      await userEvent.click(trigger('a'))
      await expect.element(page.getByTestId('state')).toHaveTextContent('true-0')
    })
  })

  describe('state', () => {
    it('single mode: opening one item closes the other', async () => {
      const onValueChange = vi.fn()
      const onOpenChange = vi.fn()
      await render({
        components,
        setup: () => ({ onValueChange, onOpenChange }),
        template: `<AccordionRoot @value-change="onValueChange">${items({ b: '@open-change="onOpenChange"' })}</AccordionRoot>`,
      })
      await userEvent.click(trigger('a'))
      await expect.element(page.getByTestId('panel-a')).toBeVisible()
      expect(onValueChange).toHaveBeenLastCalledWith(
        ['a'],
        expect.objectContaining({ reason: 'trigger-press' }),
      )
      await userEvent.click(trigger('b'))
      await expect.element(page.getByTestId('panel-b')).toBeVisible()
      await expect.poll(() => panelEl('a')).toBeNull()
      expect(onValueChange).toHaveBeenLastCalledWith(['b'], expect.anything())
      expect(onOpenChange).toHaveBeenLastCalledWith(
        true,
        expect.objectContaining({ reason: 'trigger-press' }),
      )
      await userEvent.click(trigger('b'))
      expect(onValueChange).toHaveBeenLastCalledWith([], expect.anything())
      expect(onOpenChange).toHaveBeenLastCalledWith(false, expect.anything())
    })

    it('multiple mode keeps several items open', async () => {
      const onValueChange = vi.fn()
      await render({
        components,
        setup: () => ({ onValueChange }),
        template: `<AccordionRoot multiple @value-change="onValueChange">${items()}</AccordionRoot>`,
      })
      await userEvent.click(trigger('a'))
      await userEvent.click(trigger('c'))
      expect(onValueChange).toHaveBeenLastCalledWith(['a', 'c'], expect.anything())
      await expect.element(page.getByTestId('panel-a')).toBeVisible()
      await expect.element(page.getByTestId('panel-c')).toBeVisible()
      await userEvent.click(trigger('a'))
      expect(onValueChange).toHaveBeenLastCalledWith(['c'], expect.anything())
    })

    it('is controlled with v-model', async () => {
      const value = ref<unknown[]>(['b'])
      await render({
        components,
        setup: () => ({ value }),
        template: `<AccordionRoot v-model="value">${items()}</AccordionRoot>`,
      })
      await expect.element(page.getByTestId('panel-b')).toBeVisible()
      value.value = ['c']
      await expect.element(page.getByTestId('panel-c')).toBeVisible()
      await expect.poll(() => panelEl('b')).toBeNull()
      await userEvent.click(trigger('a'))
      expect(value.value).toEqual(['a'])
    })

    it('does not change when controlled without a listener', async () => {
      await render({
        components,
        template: `<AccordionRoot :model-value="['a']">${items()}</AccordionRoot>`,
      })
      await userEvent.click(trigger('b'))
      await new Promise((r) => setTimeout(r, 30))
      expect(panelEl('b')).toBeNull()
      await expect.element(page.getByTestId('panel-a')).toBeVisible()
    })
  })

  describe('keyboard', () => {
    it('does not use roving focus: arrow keys keep focus and Tab moves between triggers', async () => {
      await render({ components, template: `<AccordionRoot>${items()}</AccordionRoot>` })
      ;(trigger('a').element() as HTMLElement).focus()
      await userEvent.keyboard('{ArrowDown}')
      expect(focused()).toBe('Trigger a')
      await userEvent.keyboard('{End}')
      expect(focused()).toBe('Trigger a')
      await userEvent.keyboard('{Tab}')
      expect(focused()).toBe('Trigger b')
      expect(trigger('c').element().getAttribute('tabindex')).toBeNull()
    })

    it('ignores the deprecated loopFocus and orientation props for focus', async () => {
      await render({
        components,
        template: `<DirectionProvider direction="rtl"><AccordionRoot orientation="horizontal" :loop-focus="false" data-testid="root">${items()}</AccordionRoot></DirectionProvider>`,
      })
      await expect
        .element(page.getByTestId('root'))
        .toHaveAttribute('data-orientation', 'horizontal')
      ;(trigger('a').element() as HTMLElement).focus()
      await userEvent.keyboard('{ArrowLeft}')
      expect(focused()).toBe('Trigger a')
    })

    it('skips disabled triggers with Tab and toggles with Enter/Space', async () => {
      await render({
        components,
        template: `<AccordionRoot>${items({ b: 'disabled' })}</AccordionRoot>`,
      })
      ;(trigger('a').element() as HTMLElement).focus()
      await userEvent.keyboard('{Tab}')
      expect(focused()).toBe('Trigger c')
      await userEvent.keyboard('{Enter}')
      await expect.element(page.getByTestId('panel-c')).toBeVisible()
      await userEvent.keyboard(' ')
      await expect.poll(() => panelEl('c')).toBeNull()
    })
  })

  describe('change event details', () => {
    it('passes cancelable details with the trigger element to item and root', async () => {
      const onValueChange = vi.fn()
      const onOpenChange = vi.fn()
      await render({
        components,
        setup: () => ({ onValueChange, onOpenChange }),
        template: `<AccordionRoot @value-change="onValueChange">
          <AccordionItem value="a" @open-change="onOpenChange"><AccordionHeader><AccordionTrigger>Trigger a</AccordionTrigger></AccordionHeader><AccordionPanel>Panel a</AccordionPanel></AccordionItem>
        </AccordionRoot>`,
      })
      await userEvent.click(trigger('a'))
      await expect.element(page.getByText('Panel a')).toBeVisible()
      const [, itemDetails] = onOpenChange.mock.calls[0]
      const [value, rootDetails] = onValueChange.mock.calls[0]
      expect(value).toEqual(['a'])
      expect(rootDetails).toBe(itemDetails)
      expect(itemDetails.reason).toBe('trigger-press')
      expect(itemDetails.trigger).toBe(trigger('a').element())
      expect(itemDetails.isCanceled).toBe(false)
      expect(typeof itemDetails.allowPropagation).toBe('function')
    })

    it('cancel() in the item openChange keeps the item closed and skips valueChange', async () => {
      const onValueChange = vi.fn()
      await render({
        components,
        setup: () => ({
          onValueChange,
          cancel: (_open: boolean, details: { cancel: () => void }) => details.cancel(),
        }),
        template: `<AccordionRoot @value-change="onValueChange">
          <AccordionItem value="a" @open-change="cancel"><AccordionHeader><AccordionTrigger>Trigger a</AccordionTrigger></AccordionHeader><AccordionPanel data-testid="panel-a">Panel a</AccordionPanel></AccordionItem>
        </AccordionRoot>`,
      })
      await userEvent.click(trigger('a'))
      await new Promise((r) => setTimeout(r, 30))
      expect(panelEl('a')).toBeNull()
      expect(onValueChange).not.toHaveBeenCalled()
      await expect.element(trigger('a')).toHaveAttribute('aria-expanded', 'false')
    })

    it('cancel() in the root valueChange keeps the value', async () => {
      const value = ref(['b'])
      await render({
        components,
        setup: () => ({
          value,
          cancel: (_v: unknown, details: { cancel: () => void }) => details.cancel(),
        }),
        template: `<AccordionRoot v-model="value" @value-change="cancel">${items()}</AccordionRoot>`,
      })
      await userEvent.click(trigger('a'))
      await new Promise((r) => setTimeout(r, 30))
      expect(value.value).toEqual(['b'])
      expect(panelEl('a')).toBeNull()
    })

    it('exposes hidden, value and orientation in part state', async () => {
      await render({
        components,
        template: `<AccordionRoot :default-value="['a']">
          <AccordionItem value="a" v-slot="{ hidden, value, orientation }">
            <span data-testid="state">{{ hidden }}|{{ value.join(',') }}|{{ orientation }}</span>
          </AccordionItem>
        </AccordionRoot>`,
      })
      await expect.element(page.getByTestId('state')).toHaveTextContent('false|a|vertical')
    })

    it('exports Base UI data attribute and CSS variable maps', () => {
      expect(Accordion.AccordionTriggerDataAttributes.panelOpen).toBe('data-panel-open')
      expect(Accordion.AccordionPanelCssVariables.accordionPanelHeight).toBe(
        '--accordion-panel-height',
      )
    })
  })

  describe('disabled', () => {
    it('disables a single item', async () => {
      const onValueChange = vi.fn()
      await render({
        components,
        setup: () => ({ onValueChange }),
        template: `<AccordionRoot @value-change="onValueChange">${items({ a: 'disabled' })}</AccordionRoot>`,
      })
      await expect.element(trigger('a')).toBeDisabled()
      await expect.element(page.getByTestId('item-a')).toHaveAttribute('data-disabled', '')
      await expect.element(page.getByTestId('header-a')).toHaveAttribute('data-disabled', '')
      await expect.element(trigger('a')).toHaveAttribute('data-disabled', '')
      await userEvent.click(trigger('a'), { force: true })
      expect(onValueChange).not.toHaveBeenCalled()
      await expect.element(trigger('b')).toBeEnabled()
    })

    it('disables all items from the root', async () => {
      await render({
        components,
        template: `<AccordionRoot disabled data-testid="root">${items()}</AccordionRoot>`,
      })
      await expect.element(page.getByTestId('root')).toHaveAttribute('data-disabled', '')
      await expect.element(trigger('a')).toBeDisabled()
      await expect.element(trigger('c')).toBeDisabled()
    })
  })

  describe('data attributes', () => {
    it('sets open and index attributes on every part', async () => {
      await render({
        components,
        template: `<AccordionRoot orientation="horizontal">${items()}</AccordionRoot>`,
      })
      await expect.element(page.getByTestId('item-b')).toHaveAttribute('data-index', '1')
      await expect.element(page.getByTestId('header-c')).toHaveAttribute('data-index', '2')
      await expect.element(trigger('b')).toHaveAttribute('data-index', '1')
      await userEvent.click(trigger('b'))
      await expect.element(page.getByTestId('item-b')).toHaveAttribute('data-open', '')
      await expect.element(page.getByTestId('header-b')).toHaveAttribute('data-open', '')
      await expect.element(trigger('b')).toHaveAttribute('data-panel-open', '')
      const panel = page.getByTestId('panel-b')
      await expect.element(panel).toHaveAttribute('data-open', '')
      await expect.element(panel).toHaveAttribute('data-index', '1')
      await expect.element(panel).toHaveAttribute('data-orientation', 'horizontal')
      await expect.element(page.getByTestId('item-a')).not.toHaveAttribute('data-open')
    })
  })

  describe('keepMounted and hiddenUntilFound', () => {
    it('keepMounted from the root keeps closed panels hidden', async () => {
      await render({
        components,
        template: `<AccordionRoot keep-mounted>${items()}</AccordionRoot>`,
      })
      expect(panelEl('a')?.hidden).toBe(true)
      await userEvent.click(trigger('a'))
      await expect.element(page.getByTestId('panel-a')).toBeVisible()
    })

    it('panel keepMounted overrides the root', async () => {
      await render({
        components,
        template: `<AccordionRoot keep-mounted>${items({}, ':keep-mounted="false"')}</AccordionRoot>`,
      })
      expect(panelEl('a')).toBeNull()
    })

    it('hiddenUntilFound opens the item on beforematch', async () => {
      const onValueChange = vi.fn()
      await render({
        components,
        setup: () => ({ onValueChange }),
        template: `<AccordionRoot hidden-until-found @value-change="onValueChange">${items()}</AccordionRoot>`,
      })
      await expect.element(page.getByTestId('panel-b')).toHaveAttribute('hidden', 'until-found')
      panelEl('b')!.dispatchEvent(new Event('beforematch'))
      await expect.element(page.getByTestId('panel-b')).not.toHaveAttribute('hidden')
      await expect.element(trigger('b')).toHaveAttribute('aria-expanded', 'true')
      expect(onValueChange).toHaveBeenCalledWith(['b'], expect.objectContaining({ reason: 'none' }))
    })
  })

  describe('transitions', () => {
    it('animates with --accordion-panel-height and starting/ending styles', async () => {
      await render({
        components,
        template: `<AccordionRoot>
          <AccordionItem value="a"><AccordionHeader><AccordionTrigger>Trigger a</AccordionTrigger></AccordionHeader>
            <AccordionPanel data-testid="panel-a" class="animated"><div class="content">A</div></AccordionPanel></AccordionItem>
        </AccordionRoot>`,
      })
      const el = () => panelEl('a')!
      ;(trigger('a').element() as HTMLElement).click()
      await nextTick()
      expect(el().hasAttribute('data-starting-style')).toBe(true)
      expect(el().style.getPropertyValue('--accordion-panel-height')).toBe('60px')
      expect(el().style.getPropertyValue('--accordion-panel-width')).toMatch(/px$/)
      await expect.poll(() => el().style.getPropertyValue('--accordion-panel-height')).toBe('auto')

      ;(trigger('a').element() as HTMLElement).click()
      await nextTick()
      expect(el().hasAttribute('data-ending-style')).toBe(true)
      expect(el().style.getPropertyValue('--accordion-panel-height')).toBe('60px')
      await new Promise((r) => setTimeout(r, 50))
      expect(panelEl('a')).not.toBeNull()
      await expect.poll(() => panelEl('a')).toBeNull()
    })
  })
})
