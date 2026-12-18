import { describe, expect, it, vi } from 'vitest'
import { page, userEvent } from 'vitest/browser'
import { render } from 'vitest-browser-vue'
import { ref } from 'vue'
import { ToggleGroup, ToggleGroupDataAttributes } from '.'
import { Toggle } from '../toggle'
import { DirectionProvider } from '../direction-provider'

const components = { ToggleGroup, Toggle, DirectionProvider }
const btn = (name: string) => page.getByRole('button', { name })
const active = () => document.activeElement?.textContent

function renderGroup(groupAttrs = '', setup: () => Record<string, unknown> = () => ({})) {
  return render({
    components,
    setup,
    template: `
      <ToggleGroup aria-label="Align" ${groupAttrs}>
        <Toggle value="left">Left</Toggle>
        <Toggle value="center">Center</Toggle>
        <Toggle value="right">Right</Toggle>
      </ToggleGroup>`,
  })
}

describe('ToggleGroup', () => {
  describe('rendering', () => {
    it('renders role=group with data attributes', async () => {
      await renderGroup()
      const group = page.getByRole('group', { name: 'Align' })
      await expect.element(group).toHaveAttribute('data-orientation', 'horizontal')
      await expect.element(group).not.toHaveAttribute('data-multiple')
      await expect.element(group).not.toHaveAttribute('data-disabled')
      await expect.element(btn('Left')).toHaveAttribute('aria-pressed', 'false')
    })

    it('sets data-multiple and vertical orientation', async () => {
      await renderGroup('multiple orientation="vertical"')
      const group = page.getByRole('group')
      await expect.element(group).toHaveAttribute('data-multiple', '')
      await expect.element(group).toHaveAttribute('data-orientation', 'vertical')
    })
  })

  describe('state', () => {
    it('single: pressing selects one value and pressing again clears it', async () => {
      const onValueChange = vi.fn()
      await renderGroup('@value-change="onValueChange"', () => ({ onValueChange }))
      await userEvent.click(btn('Left'))
      await expect.element(btn('Left')).toHaveAttribute('data-pressed', '')
      expect(onValueChange).toHaveBeenLastCalledWith(
        ['left'],
        expect.objectContaining({ reason: 'none', event: expect.any(MouseEvent) }),
      )
      await userEvent.click(btn('Center'))
      await expect.element(btn('Center')).toHaveAttribute('aria-pressed', 'true')
      await expect.element(btn('Left')).toHaveAttribute('aria-pressed', 'false')
      await userEvent.click(btn('Center'))
      await expect.element(btn('Center')).toHaveAttribute('aria-pressed', 'false')
      expect(onValueChange).toHaveBeenLastCalledWith([], expect.anything())
    })

    it('multiple: several toggles can be pressed', async () => {
      await renderGroup('multiple :default-value="[\'right\']"')
      await expect.element(btn('Right')).toHaveAttribute('aria-pressed', 'true')
      await userEvent.click(btn('Left'))
      await expect.element(btn('Left')).toHaveAttribute('aria-pressed', 'true')
      await expect.element(btn('Right')).toHaveAttribute('aria-pressed', 'true')
      await userEvent.click(btn('Right'))
      await expect.element(btn('Right')).toHaveAttribute('aria-pressed', 'false')
    })

    it('controlled: follows v-model', async () => {
      const value = ref(['center'])
      await renderGroup('v-model="value" multiple', () => ({ value }))
      await expect.element(btn('Center')).toHaveAttribute('aria-pressed', 'true')
      await userEvent.click(btn('Left'))
      expect(value.value).toEqual(['center', 'left'])
      value.value = []
      await expect.element(btn('Center')).toHaveAttribute('aria-pressed', 'false')
      await expect.element(btn('Left')).toHaveAttribute('aria-pressed', 'false')
    })

    it('toggles emit pressedChange inside a group', async () => {
      const onPressedChange = vi.fn()
      await render({
        components,
        setup: () => ({ onPressedChange }),
        template: `<ToggleGroup><Toggle value="a" @pressed-change="onPressedChange">A</Toggle></ToggleGroup>`,
      })
      await userEvent.click(btn('A'))
      expect(onPressedChange).toHaveBeenCalledWith(
        true,
        expect.objectContaining({ reason: 'none' }),
      )
    })
  })

  describe('keyboard', () => {
    it('roving focus with arrow keys, Home/End and looping', async () => {
      await renderGroup()
      await expect.element(btn('Left')).toHaveAttribute('tabindex', '0')
      await expect.element(btn('Center')).toHaveAttribute('tabindex', '-1')
      await userEvent.tab()
      expect(active()).toBe('Left')
      await userEvent.keyboard('{ArrowRight}')
      expect(active()).toBe('Center')
      await expect.element(btn('Center')).toHaveAttribute('tabindex', '0')
      await expect.element(btn('Left')).toHaveAttribute('tabindex', '-1')
      await userEvent.keyboard('{ArrowRight}{ArrowRight}')
      expect(active()).toBe('Left')
      await userEvent.keyboard('{ArrowLeft}')
      expect(active()).toBe('Right')
      await userEvent.keyboard('{Home}')
      expect(active()).toBe('Left')
      await userEvent.keyboard('{End}')
      expect(active()).toBe('Right')
      await userEvent.keyboard('{ArrowDown}')
      expect(active()).toBe('Right')
      await userEvent.keyboard(' ')
      await expect.element(btn('Right')).toHaveAttribute('aria-pressed', 'true')
    })

    it('does not loop when loopFocus is false', async () => {
      await renderGroup(':loop-focus="false"')
      await userEvent.tab()
      await userEvent.keyboard('{ArrowLeft}')
      expect(active()).toBe('Left')
    })

    it('uses up/down in vertical orientation', async () => {
      await renderGroup('orientation="vertical"')
      await userEvent.tab()
      await userEvent.keyboard('{ArrowRight}')
      expect(active()).toBe('Left')
      await userEvent.keyboard('{ArrowDown}')
      expect(active()).toBe('Center')
      await userEvent.keyboard('{ArrowUp}')
      expect(active()).toBe('Left')
    })

    it('mirrors arrow keys in RTL', async () => {
      await render({
        components,
        template: `
          <DirectionProvider direction="rtl">
            <ToggleGroup><Toggle value="a">A</Toggle><Toggle value="b">B</Toggle></ToggleGroup>
          </DirectionProvider>`,
      })
      await userEvent.tab()
      await userEvent.keyboard('{ArrowLeft}')
      expect(active()).toBe('B')
    })

    it('makes the pressed toggle the tab stop initially', async () => {
      await renderGroup(':default-value="[\'center\']"')
      await expect.element(btn('Center')).toHaveAttribute('tabindex', '0')
      await expect.element(btn('Left')).toHaveAttribute('tabindex', '-1')
      await userEvent.tab()
      expect(active()).toBe('Center')
    })

    it('skips disabled toggles', async () => {
      await render({
        components,
        template: `
          <ToggleGroup>
            <Toggle value="a">A</Toggle><Toggle value="b" disabled>B</Toggle><Toggle value="c">C</Toggle>
          </ToggleGroup>`,
      })
      await userEvent.tab()
      await userEvent.keyboard('{ArrowRight}')
      expect(active()).toBe('C')
    })
  })

  describe('disabled', () => {
    it('disables every toggle', async () => {
      const onValueChange = vi.fn()
      await renderGroup('disabled @value-change="onValueChange"', () => ({ onValueChange }))
      await expect.element(page.getByRole('group')).toHaveAttribute('data-disabled', '')
      await expect.element(btn('Left')).toBeDisabled()
      await expect.element(btn('Left')).toHaveAttribute('data-disabled', '')
      await userEvent.click(btn('Left'), { force: true })
      expect(onValueChange).not.toHaveBeenCalled()
    })
  })
  describe('change event details', () => {
    it('shares cancelable details between the toggle and the group', async () => {
      const onValueChange = vi.fn()
      const onPressedChange = vi.fn()
      await render({
        components,
        setup: () => ({ onValueChange, onPressedChange }),
        template: `<ToggleGroup @value-change="onValueChange"><Toggle value="a" @pressed-change="onPressedChange">A</Toggle></ToggleGroup>`,
      })
      await userEvent.click(page.getByRole('button', { name: 'A' }))
      expect(onValueChange).toHaveBeenCalledWith(['a'], onPressedChange.mock.calls[0][1])
      expect(onValueChange.mock.calls[0][1].trigger).toBe(
        page.getByRole('button', { name: 'A' }).element(),
      )
    })

    it('cancel() in the group valueChange keeps the value', async () => {
      const value = ref(['b'])
      await render({
        components,
        setup: () => ({ value, cancel: (_v: unknown, d: { cancel: () => void }) => d.cancel() }),
        template: `<ToggleGroup v-model="value" @value-change="cancel"><Toggle value="a">A</Toggle><Toggle value="b">B</Toggle></ToggleGroup>`,
      })
      await userEvent.click(page.getByRole('button', { name: 'A' }))
      await new Promise((r) => setTimeout(r, 20))
      expect(value.value).toEqual(['b'])
      await expect
        .element(page.getByRole('button', { name: 'A' }))
        .toHaveAttribute('aria-pressed', 'false')
    })

    it('cancel() in a toggle pressedChange skips the group update', async () => {
      const onValueChange = vi.fn()
      await render({
        components,
        setup: () => ({
          onValueChange,
          cancel: (_p: boolean, d: { cancel: () => void }) => d.cancel(),
        }),
        template: `<ToggleGroup @value-change="onValueChange"><Toggle value="a" @pressed-change="cancel">A</Toggle></ToggleGroup>`,
      })
      await userEvent.click(page.getByRole('button', { name: 'A' }))
      await new Promise((r) => setTimeout(r, 20))
      expect(onValueChange).not.toHaveBeenCalled()
    })

    it('exports the Base UI data attribute map', () => {
      expect(ToggleGroupDataAttributes.multiple).toBe('data-multiple')
    })
  })
})
