import { describe, expect, expectTypeOf, it, vi } from 'vitest'
import { page, userEvent } from 'vitest/browser'
import { render } from 'vitest-browser-vue'
import { ref } from 'vue'
import * as Toolbar from '.'
import { DirectionProvider } from '../direction-provider'
import * as Menu from '../menu'
import * as NumberField from '../number-field'
import * as Tooltip from '../tooltip'
import { Toggle } from '../toggle'
import { ToggleGroup } from '../toggle-group'

const components = {
  ToolbarRoot: Toolbar.Root,
  ToolbarButton: Toolbar.Button,
  ToolbarLink: Toolbar.Link,
  ToolbarInput: Toolbar.Input,
  ToolbarGroup: Toolbar.Group,
  ToolbarSeparator: Toolbar.Separator,
  Toggle,
  ToggleGroup,
  DirectionProvider,
  MenuRoot: Menu.Root,
  MenuTrigger: Menu.Trigger,
  MenuPortal: Menu.Portal,
  MenuPositioner: Menu.Positioner,
  MenuPopup: Menu.Popup,
  MenuItem: Menu.Item,
  TooltipRoot: Tooltip.Root,
  TooltipTrigger: Tooltip.Trigger,
  NumberFieldRoot: NumberField.Root,
  NumberFieldGroup: NumberField.Group,
  NumberFieldInput: NumberField.Input,
  NumberFieldIncrement: NumberField.Increment,
}
const active = () => document.activeElement as HTMLElement | null
const label = () => active()?.textContent || active()?.getAttribute('aria-label')

describe('Toolbar', () => {
  describe('rendering', () => {
    it('renders role=toolbar with orientation attributes on every part', async () => {
      await render({
        components,
        template: `
          <ToolbarRoot aria-label="Tools">
            <ToolbarGroup aria-label="Format"><ToolbarButton>Bold</ToolbarButton></ToolbarGroup>
            <ToolbarSeparator />
            <ToolbarLink href="#x">Docs</ToolbarLink>
            <ToolbarInput aria-label="Search" />
          </ToolbarRoot>`,
      })
      const root = page.getByRole('toolbar', { name: 'Tools' })
      await expect.element(root).toHaveAttribute('aria-orientation', 'horizontal')
      await expect.element(root).toHaveAttribute('data-orientation', 'horizontal')
      await expect
        .element(page.getByRole('group', { name: 'Format' }))
        .toHaveAttribute('data-orientation', 'horizontal')
      const button = page.getByRole('button', { name: 'Bold' })
      await expect.element(button).toHaveAttribute('data-orientation', 'horizontal')
      await expect.element(button).toHaveAttribute('data-focusable', '')
      await expect.element(button).toHaveAttribute('type', 'button')
      await expect
        .element(page.getByRole('link', { name: 'Docs' }))
        .toHaveAttribute('data-orientation', 'horizontal')
      await expect
        .element(page.getByRole('textbox', { name: 'Search' }))
        .toHaveAttribute('data-orientation', 'horizontal')
      const separator = page.getByRole('separator')
      await expect.element(separator).toHaveAttribute('data-orientation', 'vertical')
      await expect.element(separator).toHaveAttribute('aria-orientation', 'vertical')
    })

    it('throws when parts are used outside Root', async () => {
      await expect(render(Toolbar.Button)).rejects.toThrow(/Toolbar.Root/)
    })
  })

  describe('keyboard', () => {
    it('moves focus with arrow keys, Home/End, with roving tabindex and looping', async () => {
      await render({
        components,
        template: `
          <ToolbarRoot>
            <ToolbarButton>One</ToolbarButton>
            <ToolbarSeparator />
            <ToolbarLink href="#x">Two</ToolbarLink>
            <ToolbarButton>Three</ToolbarButton>
          </ToolbarRoot>`,
      })
      const one = page.getByRole('button', { name: 'One' })
      await expect.element(one).toHaveAttribute('tabindex', '0')
      await expect.element(page.getByRole('link')).toHaveAttribute('tabindex', '-1')
      await userEvent.tab()
      expect(label()).toBe('One')
      await userEvent.keyboard('{ArrowRight}')
      expect(label()).toBe('Two')
      await expect.element(page.getByRole('link')).toHaveAttribute('tabindex', '0')
      await expect.element(one).toHaveAttribute('tabindex', '-1')
      await userEvent.keyboard('{ArrowRight}{ArrowRight}')
      expect(label()).toBe('One')
      await userEvent.keyboard('{ArrowLeft}')
      expect(label()).toBe('Three')
      await userEvent.keyboard('{Home}')
      expect(label()).toBe('One')
      await userEvent.keyboard('{End}')
      expect(label()).toBe('Three')
      await userEvent.keyboard('{ArrowDown}')
      expect(label()).toBe('Three')
    })

    it('respects loopFocus=false, vertical orientation and RTL', async () => {
      const orientation = ref<'horizontal' | 'vertical'>('vertical')
      await render({
        components,
        setup: () => ({ orientation }),
        template: `
          <DirectionProvider direction="rtl">
            <ToolbarRoot :orientation="orientation" :loop-focus="false">
              <ToolbarButton>One</ToolbarButton><ToolbarButton>Two</ToolbarButton>
            </ToolbarRoot>
          </DirectionProvider>`,
      })
      await expect
        .element(page.getByRole('toolbar'))
        .toHaveAttribute('aria-orientation', 'vertical')
      await userEvent.tab()
      await userEvent.keyboard('{ArrowUp}')
      expect(label()).toBe('One')
      await userEvent.keyboard('{ArrowRight}')
      expect(label()).toBe('One')
      await userEvent.keyboard('{ArrowDown}')
      expect(label()).toBe('Two')
      await userEvent.keyboard('{ArrowDown}')
      expect(label()).toBe('Two')
      orientation.value = 'horizontal'
      await userEvent.keyboard('{ArrowRight}')
      expect(label()).toBe('One')
    })

    it('keeps arrow keys in the input until the caret reaches an edge', async () => {
      await render({
        components,
        template: `
          <ToolbarRoot>
            <ToolbarButton>One</ToolbarButton>
            <ToolbarInput aria-label="Search" default-value="ab" />
          </ToolbarRoot>`,
      })
      const input = page.getByRole('textbox').element() as HTMLInputElement
      await userEvent.tab()
      await userEvent.keyboard('{ArrowRight}')
      expect(active()).toBe(input)
      input.setSelectionRange(2, 2)
      await userEvent.keyboard('{ArrowLeft}')
      expect(active()).toBe(input)
      expect(input.selectionStart).toBe(1)
      await userEvent.keyboard('{Home}')
      expect(active()).toBe(input)
      expect(input.selectionStart).toBe(0)
      await userEvent.keyboard('{ArrowLeft}')
      expect(label()).toBe('One')
    })
  })

  describe('pointer', () => {
    it('clicking an item makes it the tab stop', async () => {
      const onClick = vi.fn()
      await render({
        components,
        setup: () => ({ onClick }),
        template: `
          <ToolbarRoot>
            <ToolbarButton>One</ToolbarButton><ToolbarButton @click="onClick">Two</ToolbarButton>
          </ToolbarRoot>`,
      })
      await userEvent.click(page.getByRole('button', { name: 'Two' }))
      expect(onClick).toHaveBeenCalledTimes(1)
      await expect
        .element(page.getByRole('button', { name: 'Two' }))
        .toHaveAttribute('tabindex', '0')
      await userEvent.keyboard('{ArrowLeft}')
      expect(label()).toBe('One')
    })
  })

  describe('input', () => {
    it('supports v-model and defaultValue', async () => {
      const text = ref('hi')
      await render({
        components,
        setup: () => ({ text }),
        template: `
          <ToolbarRoot>
            <ToolbarInput aria-label="A" v-model="text" />
            <ToolbarInput aria-label="B" default-value="x" />
          </ToolbarRoot>`,
      })
      const a = page.getByRole('textbox', { name: 'A' })
      await expect.element(a).toHaveValue('hi')
      await userEvent.type(a, '!')
      expect(text.value).toBe('hi!')
      text.value = 'reset'
      await expect.element(a).toHaveValue('reset')
      const b = page.getByRole('textbox', { name: 'B' })
      await expect.element(b).toHaveValue('x')
      await userEvent.type(b, 'y')
      await expect.element(b).toHaveValue('xy')
    })
  })

  describe('disabled', () => {
    it('disabled buttons stay focusable and reachable but do not activate', async () => {
      const onClick = vi.fn()
      await render({
        components,
        setup: () => ({ onClick }),
        template: `
          <ToolbarRoot>
            <ToolbarButton>One</ToolbarButton>
            <ToolbarButton disabled @click="onClick">Two</ToolbarButton>
            <ToolbarButton disabled :focusable-when-disabled="false">Three</ToolbarButton>
            <ToolbarButton>Four</ToolbarButton>
          </ToolbarRoot>`,
      })
      const two = page.getByRole('button', { name: 'Two' })
      await expect.element(two).toHaveAttribute('aria-disabled', 'true')
      await expect.element(two).toHaveAttribute('data-disabled', '')
      await expect.element(two).toHaveAttribute('data-focusable', '')
      await expect.element(two).not.toHaveAttribute('disabled')
      const three = page.getByRole('button', { name: 'Three' })
      await expect.element(three).toBeDisabled()
      await expect.element(three).not.toHaveAttribute('data-focusable')
      await userEvent.tab()
      await userEvent.keyboard('{ArrowRight}')
      expect(label()).toBe('Two')
      await userEvent.keyboard('{Enter}')
      await userEvent.click(two, { force: true })
      expect(onClick).not.toHaveBeenCalled()
      await userEvent.keyboard('{ArrowRight}')
      expect(label()).toBe('Four')
    })

    it('disables everything through Root and Group', async () => {
      const disabled = ref(true)
      await render({
        components,
        setup: () => ({ disabled }),
        template: `
          <ToolbarRoot :disabled="disabled">
            <ToolbarButton>One</ToolbarButton>
            <ToolbarGroup disabled data-testid="group"><ToolbarButton>Two</ToolbarButton></ToolbarGroup>
            <ToolbarInput aria-label="Search" />
          </ToolbarRoot>`,
      })
      await expect.element(page.getByRole('toolbar')).toHaveAttribute('data-disabled', '')
      await expect
        .element(page.getByRole('button', { name: 'One' }))
        .toHaveAttribute('aria-disabled', 'true')
      const input = page.getByRole('textbox')
      await expect.element(input).toHaveAttribute('aria-disabled', 'true')
      await expect.element(input).toHaveAttribute('readonly')
      await expect.element(input).toHaveAttribute('data-disabled', '')
      const click = new MouseEvent('click', { bubbles: true, cancelable: true })
      const pointerdown = new PointerEvent('pointerdown', { bubbles: true, cancelable: true })
      input.element().dispatchEvent(click)
      input.element().dispatchEvent(pointerdown)
      expect(click.defaultPrevented).toBe(true)
      expect(pointerdown.defaultPrevented).toBe(true)
      disabled.value = false
      await expect
        .element(page.getByRole('button', { name: 'One' }))
        .not.toHaveAttribute('aria-disabled')
      await expect.element(page.getByTestId('group')).toHaveAttribute('data-disabled', '')
      await expect
        .element(page.getByRole('button', { name: 'Two' }))
        .toHaveAttribute('aria-disabled', 'true')
      await expect.element(input).not.toHaveAttribute('readonly')
      const enabledClick = new MouseEvent('click', { bubbles: true, cancelable: true })
      input.element().dispatchEvent(enabledClick)
      expect(enabledClick.defaultPrevented).toBe(false)
    })
  })

  describe('with ToggleGroup', () => {
    it('toggles wrapped in Toolbar.Button join the toolbar focus order', async () => {
      const value = ref<string[]>([])
      await render({
        components,
        setup: () => ({ value }),
        template: `
          <ToolbarRoot>
            <ToggleGroup v-model="value" aria-label="Align">
              <ToolbarButton as-child value="left"><Toggle>Left</Toggle></ToolbarButton>
              <ToolbarButton as-child value="right"><Toggle>Right</Toggle></ToolbarButton>
            </ToggleGroup>
            <ToolbarButton>Other</ToolbarButton>
          </ToolbarRoot>`,
      })
      const left = page.getByRole('button', { name: 'Left' })
      await expect.element(left).toHaveAttribute('tabindex', '0')
      await expect.element(left).toHaveAttribute('data-orientation', 'horizontal')
      await expect
        .element(page.getByRole('button', { name: 'Right' }))
        .toHaveAttribute('tabindex', '-1')
      await userEvent.tab()
      expect(label()).toBe('Left')
      await userEvent.keyboard('{ArrowRight}')
      expect(label()).toBe('Right')
      await userEvent.keyboard(' ')
      expect(value.value).toEqual(['right'])
      await expect
        .element(page.getByRole('button', { name: 'Right' }))
        .toHaveAttribute('aria-pressed', 'true')
      await userEvent.keyboard('{ArrowRight}')
      expect(label()).toBe('Other')
    })
  })
  describe('using with other components', () => {
    it('composes Menu.Trigger, Tooltip.Trigger and NumberField.Input into toolbar parts', async () => {
      const num = ref(1)
      await render({
        components,
        setup: () => ({ num }),
        template: `
          <ToolbarRoot>
            <MenuRoot>
              <ToolbarButton as-child><MenuTrigger>Menu</MenuTrigger></ToolbarButton>
              <MenuPortal>
                <MenuPositioner><MenuPopup><MenuItem>Item</MenuItem></MenuPopup></MenuPositioner>
              </MenuPortal>
            </MenuRoot>
            <TooltipRoot>
              <TooltipTrigger as-child><ToolbarButton>Tip</ToolbarButton></TooltipTrigger>
            </TooltipRoot>
            <NumberFieldRoot v-model="num">
              <NumberFieldGroup>
                <ToolbarInput as-child><NumberFieldInput aria-label="Amount" /></ToolbarInput>
                <NumberFieldIncrement>+</NumberFieldIncrement>
              </NumberFieldGroup>
            </NumberFieldRoot>
          </ToolbarRoot>`,
      })
      const menu = page.getByRole('button', { name: 'Menu' })
      await expect.element(menu).toHaveAttribute('tabindex', '0')
      await expect.element(menu).toHaveAttribute('aria-haspopup', 'menu')
      await expect.element(menu).toHaveAttribute('data-orientation', 'horizontal')
      await userEvent.tab()
      expect(label()).toBe('Menu')
      await userEvent.keyboard('{ArrowRight}')
      expect(label()).toBe('Tip')
      await userEvent.keyboard('{ArrowRight}')
      expect(active()?.getAttribute('aria-label')).toBe('Amount')
      expect(active()?.getAttribute('aria-roledescription')).toBe('Number field')
      await userEvent.keyboard('{ArrowUp}')
      expect(num.value).toBe(2)
      const amount = page.getByLabelText('Amount')
      await expect.element(amount).toHaveValue('2')
      await expect.element(amount).toHaveAttribute('data-orientation', 'horizontal')
      await expect.element(amount).toHaveAttribute('tabindex', '0')
      await userEvent.click(menu)
      await expect.element(menu).toHaveAttribute('data-popup-open', '')
      await expect.element(page.getByRole('menuitem', { name: 'Item' })).toBeVisible()
    })
  })

  it('exports the Base UI data attribute maps', () => {
    expect(Toolbar.ToolbarButtonDataAttributes.focusable).toBe('data-focusable')
    expect(Toolbar.ToolbarSeparatorDataAttributes.orientation).toBe('data-orientation')
  })

  it('exports ToolbarRootItemMetadata with the Base UI shape', () => {
    expectTypeOf<Toolbar.ToolbarRootItemMetadata>().toEqualTypeOf<{
      disabled: boolean
      focusableWhenDisabled: boolean
    }>()
  })

  it('accepts a string[] defaultValue on Input like Base UI', async () => {
    await render({
      components: { ToolbarRoot: Toolbar.Root, ToolbarInput: Toolbar.Input },
      setup: () => ({ value: ['a', 'b'] }),
      template: `<ToolbarRoot><ToolbarInput :default-value="value" data-testid="input" /></ToolbarRoot>`,
    })
    await expect.element(page.getByTestId('input')).toHaveValue('a,b')
  })
})
