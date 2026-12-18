import { describe, expect, expectTypeOf, it, vi } from 'vitest'
import { page, userEvent } from 'vitest/browser'
import { render } from 'vitest-browser-vue'
import { createApp, createSSRApp, h, nextTick, ref, type Component } from 'vue'
import { renderToString } from 'vue/server-renderer'
import * as Slider from '.'
import type {
  SliderChangeEventDetails,
  SliderChangeReason,
  SliderCommitEventDetails,
  SliderControlState,
  SliderIndicatorState,
  SliderLabelState,
  SliderRootChangeEventCustomProperties,
  SliderRootChangeEventDetails,
  SliderRootChangeEventReason,
  SliderRootCommitEventDetails,
  SliderRootCommitEventReason,
  SliderRootState,
  SliderTrackState,
  SliderValueState,
  ThumbMetadata,
} from '../../index'
import { DirectionProvider } from '../direction-provider'
import * as Field from '../field'
import * as Fieldset from '../fieldset'
import { Form } from '../form'

const components = {
  SliderRoot: Slider.Root,
  SliderLabel: Slider.Label,
  SliderValue: Slider.Value,
  SliderControl: Slider.Control,
  SliderTrack: Slider.Track,
  SliderIndicator: Slider.Indicator,
  SliderThumb: Slider.Thumb,
  DirectionProvider,
  FieldRoot: Field.Root,
  FieldLabel: Field.Label,
  FieldDescription: Field.Description,
  FieldError: Field.Error,
  FieldsetRoot: Fieldset.Root,
  Form,
}

const horizontal = 'style="width: 200px; height: 20px; position: relative"'
const thumbStyle = 'style="width: 10px; height: 10px"'

const control = (thumbs = 1, thumbAttrs = '') => `
  <SliderControl data-testid="control" ${horizontal}>
    <SliderTrack data-testid="track" style="height: 4px">
      <SliderIndicator data-testid="indicator" />
      ${Array.from(
        { length: thumbs },
        (_, i) => `<SliderThumb data-testid="thumb-${i}" ${thumbStyle} ${thumbAttrs} />`,
      ).join('')}
    </SliderTrack>
  </SliderControl>`

const sliders = () => page.getByRole('slider')
const slider = (i = 0) => sliders().nth(i)
const sliderEl = (i = 0) => slider(i).element() as HTMLInputElement
const focusSlider = (i = 0) => sliderEl(i).focus()

function pointer(target: EventTarget, type: string, init: PointerEventInit = {}) {
  target.dispatchEvent(
    new PointerEvent(type, {
      bubbles: true,
      cancelable: true,
      button: 0,
      pointerType: 'mouse',
      isPrimary: true,
      pointerId: 1,
      ...init,
    }),
  )
}

function controlPoint(percent: number, vertical = false) {
  const rect = page.getByTestId('control').element().getBoundingClientRect()
  return vertical
    ? { clientX: rect.left + rect.width / 2, clientY: rect.bottom - (rect.height * percent) / 100 }
    : { clientX: rect.left + (rect.width * percent) / 100, clientY: rect.top + rect.height / 2 }
}

async function renderSlider(rootAttrs = '', thumbs = 1, setup = () => ({}), thumbAttrs = '') {
  return render({
    components,
    setup,
    template: `<SliderRoot data-testid="root" ${rootAttrs}>${control(thumbs, thumbAttrs)}</SliderRoot>`,
  })
}

const sliderApp =
  (props: Record<string, unknown> = {}) =>
  () =>
    h(Slider.Root, { defaultValue: 1234.5, max: 2000, ...props }, () =>
      h(Slider.Value, { 'data-testid': 'ssr-value' }),
    )

function fakeRuntimeLocale(runtimeLocale: string) {
  const NumberFormat = Intl.NumberFormat
  const logs = [vi.spyOn(console, 'warn'), vi.spyOn(console, 'error')]
  Intl.NumberFormat = function (locale?: Intl.LocalesArgument, options?: Intl.NumberFormatOptions) {
    return new NumberFormat((locale ?? runtimeLocale) as string, options)
  } as unknown as typeof Intl.NumberFormat
  return {
    hydrationWarnings: () =>
      logs
        .flatMap((spy) => spy.mock.calls.flat())
        .map(String)
        .join(' '),
    restore: () => {
      Intl.NumberFormat = NumberFormat
      logs.forEach((spy) => spy.mockRestore())
    },
  }
}

async function serverRender(App: Component) {
  const host = document.createElement('div')
  host.innerHTML = await renderToString(createSSRApp(App))
  document.body.appendChild(host)
  return host
}

describe('Slider', () => {
  describe('rendering & ARIA', () => {
    it('renders a group with a range input per thumb', async () => {
      await renderSlider(':default-value="30" :min="10" :max="90" :step="5"')
      const root = page.getByTestId('root').element()
      expect(root.getAttribute('role')).toBe('group')
      expect(root.getAttribute('data-orientation')).toBe('horizontal')
      const input = sliderEl()
      expect(input.type).toBe('range')
      expect(input.min).toBe('10')
      expect(input.max).toBe('90')
      expect(input.step).toBe('5')
      expect(input.value).toBe('30')
      expect(input.getAttribute('aria-valuenow')).toBe('30')
      expect(input.getAttribute('aria-orientation')).toBe('horizontal')
      expect(input.parentElement).toBe(page.getByTestId('thumb-0').element())
      await expect.element(page.getByTestId('thumb-0')).toHaveAttribute('data-index', '0')
      for (const part of ['control', 'track', 'indicator', 'thumb-0']) {
        await expect
          .element(page.getByTestId(part))
          .toHaveAttribute('data-orientation', 'horizontal')
      }
    })

    it('labels thumbs with Slider.Label, getAriaLabel and getAriaValueText', async () => {
      const getAriaLabel = (i: number) => `Thumb ${i}`
      const getAriaValueText = (formatted: string, value: number, i: number) =>
        `${formatted}/${value}/${i}`
      await render({
        components,
        setup: () => ({ getAriaLabel, getAriaValueText }),
        template: `
          <SliderRoot data-testid="root" :default-value="[20, 40]">
            <SliderLabel>Price</SliderLabel>
            <SliderControl>
              <SliderThumb />
              <SliderThumb :get-aria-label="getAriaLabel" :get-aria-value-text="getAriaValueText" />
            </SliderControl>
          </SliderRoot>`,
      })
      const labelId = page.getByText('Price').element().id
      expect(page.getByTestId('root').element().getAttribute('aria-labelledby')).toBe(labelId)
      expect(sliderEl(0).getAttribute('aria-labelledby')).toBe(labelId)
      expect(sliderEl(0).getAttribute('aria-valuetext')).toBe('20 start range')
      await expect.element(page.getByRole('slider', { name: 'Thumb 1' })).toBeInTheDocument()
      expect(sliderEl(1).getAttribute('aria-valuetext')).toBe('40/40/1')
      await userEvent.click(page.getByText('Price'))
      await expect.element(slider(0)).toHaveFocus()
    })

    it('renders the formatted value in an output linked to the inputs', async () => {
      await render({
        components,
        template: `
          <SliderRoot :default-value="[0.2, 0.6]" :max="1" :step="0.1" :format="{ style: 'percent' }" locale="en-US">
            <SliderValue data-testid="value" />
            <SliderValue data-testid="custom" v-slot="{ formattedValues, values }">{{ formattedValues[1] }}|{{ values[0] }}</SliderValue>
            <SliderControl><SliderThumb /><SliderThumb /></SliderControl>
          </SliderRoot>`,
      })
      const output = page.getByTestId('value').element()
      expect(output.tagName).toBe('OUTPUT')
      expect(output.textContent).toBe('20% – 60%')
      expect(output.getAttribute('aria-live')).toBe('off')
      expect(output.getAttribute('for')).toBe(`${sliderEl(0).id} ${sliderEl(1).id}`)
      expect(page.getByTestId('custom').element().textContent).toBe('60%|0.2')
      expect(sliderEl(0).getAttribute('aria-valuetext')).toBe('20% start range')
    })

    it('positions thumbs and the indicator', async () => {
      await renderSlider(':default-value="25"')
      const thumb = page.getByTestId('thumb-0').element() as HTMLElement
      expect(thumb.style.position).toBe('absolute')
      expect(thumb.style.insetInlineStart).toBe('25%')
      const indicator = page.getByTestId('indicator').element() as HTMLElement
      expect(indicator.style.insetInlineStart).toBe('0%')
      expect(indicator.getBoundingClientRect().width).toBeCloseTo(50, 0)
      expect((page.getByTestId('track').element() as HTMLElement).style.position).toBe('relative')
    })

    it('positions a range indicator between the thumbs', async () => {
      await renderSlider(':default-value="[20, 70]"', 2)
      const indicator = page.getByTestId('indicator').element() as HTMLElement
      expect(indicator.style.insetInlineStart).toBe('20%')
      expect(indicator.getBoundingClientRect().width).toBeCloseTo(100, 0)
      expect((page.getByTestId('thumb-1').element() as HTMLElement).style.insetInlineStart).toBe(
        '70%',
      )
    })

    it('keeps edge aligned thumbs inside the control', async () => {
      await renderSlider(':default-value="0" thumb-alignment="edge"')
      const control = page.getByTestId('control').element().getBoundingClientRect()
      await expect
        .poll(() => page.getByTestId('thumb-0').element().getBoundingClientRect().left)
        .toBeCloseTo(control.left, 0)
    })

    it('supports vertical orientation', async () => {
      await render({
        components,
        template: `
          <SliderRoot data-testid="root" orientation="vertical" :default-value="40">
            <SliderControl data-testid="control" style="width: 20px; height: 200px">
              <SliderTrack><SliderIndicator data-testid="indicator" /><SliderThumb data-testid="thumb" ${thumbStyle} /></SliderTrack>
            </SliderControl>
          </SliderRoot>`,
      })
      await expect.element(page.getByTestId('root')).toHaveAttribute('data-orientation', 'vertical')
      expect(sliderEl().getAttribute('aria-orientation')).toBe('vertical')
      expect((page.getByTestId('thumb').element() as HTMLElement).style.bottom).toBe('40%')
      expect((page.getByTestId('indicator').element() as HTMLElement).style.bottom).toBe('0%')
    })
  })

  describe('state', () => {
    it('is uncontrolled with defaultValue and emits change and commit', async () => {
      const onValueChange = vi.fn()
      const onValueCommitted = vi.fn()
      await renderSlider(
        ':default-value="50" @value-change="onValueChange" @value-committed="onValueCommitted"',
        1,
        () => ({ onValueChange, onValueCommitted }),
      )
      focusSlider()
      await userEvent.keyboard('{ArrowRight}')
      await expect.element(slider()).toHaveValue('51')
      expect(onValueChange).toHaveBeenLastCalledWith(
        51,
        expect.objectContaining({ reason: 'keyboard', activeThumbIndex: 0 }),
      )
      expect(onValueCommitted).toHaveBeenLastCalledWith(
        51,
        expect.objectContaining({ reason: 'keyboard' }),
      )
    })

    it('commits the new keyboard value when controlled with v-model', async () => {
      const value = ref(40)
      const onValueCommitted = vi.fn()
      await renderSlider('v-model="value" @value-committed="onValueCommitted"', 1, () => ({
        value,
        onValueCommitted,
      }))
      focusSlider()
      await userEvent.keyboard('{ArrowRight}')
      expect(onValueCommitted).toHaveBeenLastCalledWith(
        41,
        expect.objectContaining({ reason: 'keyboard' }),
      )
      await userEvent.keyboard('{Home}')
      expect(onValueCommitted).toHaveBeenLastCalledWith(0, expect.anything())
      expect(value.value).toBe(0)
    })

    it('defaults to min', async () => {
      await renderSlider(':min="20"')
      await expect.element(slider()).toHaveValue('20')
    })

    it('supports v-model for single and range values', async () => {
      const single = ref(10)
      const range = ref([10, 20])
      await render({
        components,
        setup: () => ({ single, range }),
        template: `
          <SliderRoot v-model="single"><SliderControl><SliderThumb aria-label="single" /></SliderControl></SliderRoot>
          <SliderRoot v-model="range"><SliderControl><SliderThumb aria-label="a" /><SliderThumb aria-label="b" /></SliderControl></SliderRoot>`,
      })
      ;(page.getByRole('slider', { name: 'single' }).element() as HTMLElement).focus()
      await userEvent.keyboard('{ArrowUp}')
      expect(single.value).toBe(11)
      ;(page.getByRole('slider', { name: 'b' }).element() as HTMLElement).focus()
      await userEvent.keyboard('{ArrowUp}')
      expect(range.value).toEqual([10, 21])
      range.value = [5, 90]
      await expect.element(page.getByRole('slider', { name: 'a' })).toHaveValue('5')
      await expect.element(page.getByRole('slider', { name: 'b' })).toHaveValue('90')
    })

    it('stays unchanged when controlled without updates and when canceled', async () => {
      const onValueChange = vi.fn((_: unknown, details: { cancel: () => void }) => details.cancel())
      await render({
        components,
        setup: () => ({ onValueChange }),
        template: `
          <SliderRoot :model-value="5"><SliderControl><SliderThumb aria-label="controlled" /></SliderControl></SliderRoot>
          <SliderRoot :default-value="5" @value-change="onValueChange"><SliderControl><SliderThumb aria-label="canceled" /></SliderControl></SliderRoot>`,
      })
      ;(page.getByRole('slider', { name: 'controlled' }).element() as HTMLElement).focus()
      await userEvent.keyboard('{ArrowUp}')
      await expect.element(page.getByRole('slider', { name: 'controlled' })).toHaveValue('5')
      ;(page.getByRole('slider', { name: 'canceled' }).element() as HTMLElement).focus()
      await userEvent.keyboard('{ArrowUp}')
      expect(onValueChange).toHaveBeenCalled()
      await expect.element(page.getByRole('slider', { name: 'canceled' })).toHaveValue('5')
    })
  })

  describe('keyboard', () => {
    it('stops the propagation of arrow, Home and End keys but not Page keys', async () => {
      const parentKeys: string[] = []
      await render({
        components,
        setup: () => ({ onKeydown: (event: KeyboardEvent) => parentKeys.push(event.key) }),
        template: `<div @keydown="onKeydown"><SliderRoot :default-value="50">${control()}</SliderRoot></div>`,
      })
      focusSlider()
      await userEvent.keyboard('{ArrowRight}{ArrowUp}{ArrowLeft}{ArrowDown}{Home}{End}')
      await expect.element(slider()).toHaveValue('100')
      expect(parentKeys).toEqual([])
      await userEvent.keyboard('{PageDown}{Tab}')
      expect(parentKeys).toEqual(['PageDown', 'Tab'])
    })

    it('steps with arrows, Shift, PageUp/PageDown, Home and End', async () => {
      await renderSlider(':default-value="50" :large-step="20"')
      focusSlider()
      await userEvent.keyboard('{ArrowUp}{ArrowRight}')
      await expect.element(slider()).toHaveValue('52')
      await userEvent.keyboard('{ArrowDown}{ArrowLeft}{ArrowLeft}')
      await expect.element(slider()).toHaveValue('49')
      await userEvent.keyboard('{Shift>}{ArrowUp}{/Shift}')
      await expect.element(slider()).toHaveValue('69')
      await userEvent.keyboard('{PageUp}')
      await expect.element(slider()).toHaveValue('89')
      await userEvent.keyboard('{PageUp}')
      await expect.element(slider()).toHaveValue('100')
      await userEvent.keyboard('{PageDown}')
      await expect.element(slider()).toHaveValue('80')
      await userEvent.keyboard('{Home}')
      await expect.element(slider()).toHaveValue('0')
      await userEvent.keyboard('{ArrowDown}')
      await expect.element(slider()).toHaveValue('0')
      await userEvent.keyboard('{End}')
      await expect.element(slider()).toHaveValue('100')
    })

    it('snaps to the step and avoids floating point errors', async () => {
      await renderSlider(':default-value="0.1" :min="0" :max="1" :step="0.1"')
      focusSlider()
      await userEvent.keyboard('{ArrowUp}{ArrowUp}')
      await expect.element(slider()).toHaveValue('0.3')
    })

    it('flips horizontal arrows in RTL', async () => {
      await render({
        components,
        template: `
          <DirectionProvider direction="rtl">
            <SliderRoot :default-value="50">${control()}</SliderRoot>
          </DirectionProvider>`,
      })
      focusSlider()
      await userEvent.keyboard('{ArrowLeft}')
      await expect.element(slider()).toHaveValue('51')
      await userEvent.keyboard('{ArrowRight}{ArrowRight}')
      await expect.element(slider()).toHaveValue('49')
      expect((page.getByTestId('thumb-0').element() as HTMLElement).style.translate).toBe(
        '50% -50%',
      )
    })

    it('keeps range thumbs apart by minStepsBetweenValues', async () => {
      await renderSlider(':default-value="[40, 50]" :min-steps-between-values="5"', 2)
      focusSlider(0)
      await userEvent.keyboard('{ArrowUp}')
      await expect.element(slider(0)).toHaveValue('41')
      await userEvent.keyboard('{End}')
      await expect.element(slider(0)).toHaveValue('45')
      focusSlider(1)
      await userEvent.keyboard('{Home}')
      await expect.element(slider(1)).toHaveValue('50')
      await userEvent.keyboard('{End}')
      await expect.element(slider(1)).toHaveValue('100')
    })
  })

  describe('pointer', () => {
    it('jumps on track press and drags, committing once on release', async () => {
      const onValueChange = vi.fn()
      const onValueCommitted = vi.fn()
      await renderSlider(
        '@value-change="onValueChange" @value-committed="onValueCommitted"',
        1,
        () => ({ onValueChange, onValueCommitted }),
      )
      const control = page.getByTestId('control').element()
      pointer(control, 'pointerdown', controlPoint(30))
      await expect.element(slider()).toHaveValue('30')
      await expect.element(slider()).toHaveFocus()
      await expect.element(page.getByTestId('root')).not.toHaveAttribute('data-dragging')
      expect(onValueChange).toHaveBeenLastCalledWith(
        30,
        expect.objectContaining({ reason: 'track-press', activeThumbIndex: 0 }),
      )
      pointer(document, 'pointermove', controlPoint(40))
      pointer(document, 'pointermove', controlPoint(50))
      await expect.element(page.getByTestId('root')).not.toHaveAttribute('data-dragging')
      pointer(document, 'pointermove', controlPoint(62))
      await expect.element(slider()).toHaveValue('62')
      await expect.element(page.getByTestId('root')).toHaveAttribute('data-dragging', '')
      await expect.element(page.getByTestId('thumb-0')).toHaveAttribute('data-dragging', '')
      expect(onValueChange).toHaveBeenLastCalledWith(
        62,
        expect.objectContaining({ reason: 'drag' }),
      )
      pointer(document, 'pointermove', controlPoint(150))
      await expect.element(slider()).toHaveValue('100')
      pointer(document, 'pointerup', controlPoint(150))
      await expect.element(page.getByTestId('root')).not.toHaveAttribute('data-dragging')
      expect(onValueCommitted).toHaveBeenCalledExactlyOnceWith(
        100,
        expect.objectContaining({ reason: 'drag' }),
      )
    })

    it('commits a plain track press with reason track-press', async () => {
      const onValueCommitted = vi.fn()
      await renderSlider('@value-committed="onValueCommitted"', 1, () => ({ onValueCommitted }))
      await userEvent.click(page.getByTestId('control'), { position: { x: 100, y: 10 } })
      await expect.element(slider()).toHaveValue('50')
      expect(onValueCommitted).toHaveBeenCalledExactlyOnceWith(
        50,
        expect.objectContaining({ reason: 'track-press' }),
      )
    })

    it('snaps pointer values to the step', async () => {
      await renderSlider(':step="10"')
      pointer(page.getByTestId('control').element(), 'pointerdown', controlPoint(33))
      pointer(document, 'pointerup')
      await expect.element(slider()).toHaveValue('30')
    })

    it('does not jump when grabbing a thumb off-center', async () => {
      await renderSlider(':default-value="50"')
      const rect = page.getByTestId('thumb-0').element().getBoundingClientRect()
      const start = { clientX: rect.left + rect.width / 2 + 3, clientY: rect.top + 2 }
      pointer(page.getByTestId('thumb-0').element(), 'pointerdown', start)
      await expect.element(slider()).toHaveValue('50')
      pointer(document, 'pointermove', { ...start, clientX: start.clientX + 20 })
      await expect.element(slider()).toHaveValue('60')
      pointer(document, 'pointerup')
    })

    it('drags vertically', async () => {
      await render({
        components,
        template: `
          <SliderRoot orientation="vertical">
            <SliderControl data-testid="control" style="width: 20px; height: 200px">
              <SliderThumb ${thumbStyle} />
            </SliderControl>
          </SliderRoot>`,
      })
      pointer(page.getByTestId('control').element(), 'pointerdown', controlPoint(75, true))
      await expect.element(slider()).toHaveValue('75')
      pointer(document, 'pointerup')
    })

    it('moves the closest range thumb on track press', async () => {
      await renderSlider(':default-value="[20, 80]"', 2)
      pointer(page.getByTestId('control').element(), 'pointerdown', controlPoint(70))
      pointer(document, 'pointerup')
      await expect.element(slider(1)).toHaveValue('70')
      await expect.element(slider(0)).toHaveValue('20')
      await expect.element(slider(1)).toHaveFocus()
      pointer(page.getByTestId('control').element(), 'pointerdown', controlPoint(30))
      pointer(document, 'pointerup')
      await expect.element(slider(0)).toHaveValue('30')
    })

    it.each([
      ['push', ['60', '65']],
      ['none', ['45', '50']],
      ['swap', ['50', '60']],
    ])('handles collisions with thumbCollisionBehavior=%s', async (behavior, expected) => {
      await renderSlider(
        `:default-value="[20, 50]" thumb-collision-behavior="${behavior}" :min-steps-between-values="${behavior === 'swap' ? 0 : 5}"`,
        2,
      )
      const thumb = page.getByTestId('thumb-0').element()
      pointer(thumb, 'pointerdown', controlPoint(20))
      pointer(document, 'pointermove', controlPoint(60))
      pointer(document, 'pointerup', controlPoint(60))
      await expect.element(slider(0)).toHaveValue(expected[0])
      await expect.element(slider(1)).toHaveValue(expected[1])
    })

    it('moves focus to the swapped thumb', async () => {
      await renderSlider(':default-value="[20, 50]" thumb-collision-behavior="swap"', 2)
      pointer(page.getByTestId('thumb-0').element(), 'pointerdown', controlPoint(20))
      pointer(document, 'pointermove', controlPoint(70))
      await expect.element(slider(1)).toHaveFocus()
      await expect.element(slider(1)).toHaveValue('70')
      pointer(document, 'pointerup')
    })
  })

  describe('disabled', () => {
    it('ignores keyboard and pointer when disabled', async () => {
      await renderSlider(':default-value="50" disabled')
      await expect.element(slider()).toBeDisabled()
      for (const part of ['root', 'control', 'track', 'indicator', 'thumb-0']) {
        await expect.element(page.getByTestId(part)).toHaveAttribute('data-disabled', '')
      }
      pointer(page.getByTestId('control').element(), 'pointerdown', controlPoint(10))
      await expect.element(slider()).toHaveValue('50')
      await expect.element(page.getByTestId('root')).not.toHaveAttribute('data-dragging')
    })

    it('disables a single thumb', async () => {
      await render({
        components,
        template: `
          <SliderRoot :default-value="[20, 80]" thumb-collision-behavior="none">
            <SliderControl data-testid="control" ${horizontal}>
              <SliderThumb data-testid="t0" disabled ${thumbStyle} />
              <SliderThumb data-testid="t1" ${thumbStyle} />
            </SliderControl>
          </SliderRoot>`,
      })
      await expect.element(slider(0)).toBeDisabled()
      await expect.element(page.getByTestId('t0')).toHaveAttribute('data-disabled', '')
      await expect.element(page.getByTestId('t1')).not.toHaveAttribute('data-disabled')
      pointer(page.getByTestId('control').element(), 'pointerdown', controlPoint(10))
      pointer(document, 'pointerup')
      await expect.element(slider(0)).toHaveValue('20')
      await expect.element(slider(1)).toHaveValue('20')
    })
  })

  describe('forms & Field', () => {
    it('submits every thumb value under the name', async () => {
      await render({
        components,
        template: `
          <form data-testid="form">
            <SliderRoot name="price" :default-value="[10, 30]">
              <SliderControl><SliderThumb /><SliderThumb /></SliderControl>
            </SliderRoot>
          </form>`,
      })
      const data = new FormData(page.getByTestId('form').element() as HTMLFormElement)
      expect(data.getAll('price')).toEqual(['10', '30'])
    })

    it('integrates with Field and Form', async () => {
      const onFormSubmit = vi.fn()
      const validate = (value: unknown) => ((value as number) < 10 ? 'Too low' : null)
      await render({
        components,
        setup: () => ({ onFormSubmit, validate }),
        template: `
          <Form @form-submit="onFormSubmit">
            <FieldRoot name="volume" :validate="validate" data-testid="field">
              <FieldLabel>Volume</FieldLabel>
              <SliderRoot data-testid="root">${control()}</SliderRoot>
              <FieldDescription>Loudness</FieldDescription>
              <FieldError data-testid="error" />
            </FieldRoot>
            <button type="submit">Submit</button>
          </Form>`,
      })
      const input = page.getByRole('slider', { name: 'Volume' })
      expect(input.element()).toBe(sliderEl())
      const describedBy = sliderEl().getAttribute('aria-describedby') ?? ''
      expect(document.getElementById(describedBy)?.textContent).toBe('Loudness')
      expect(page.getByTestId('root').element().getAttribute('aria-labelledby')).toBe(
        page.getByText('Volume').element().id,
      )

      await userEvent.click(page.getByRole('button', { name: 'Submit' }))
      await expect.element(page.getByTestId('error')).toHaveTextContent('Too low')
      await expect.element(slider()).toHaveFocus()
      await expect.element(slider()).toHaveAttribute('aria-invalid', 'true')
      await expect.element(page.getByTestId('root')).toHaveAttribute('data-invalid', '')
      await expect.element(page.getByTestId('root')).toHaveAttribute('data-focused', '')
      expect(onFormSubmit).not.toHaveBeenCalled()

      await userEvent.keyboard('{PageUp}')
      await expect.element(page.getByTestId('error')).not.toBeInTheDocument()
      await expect.element(page.getByTestId('root')).toHaveAttribute('data-dirty', '')
      await expect.element(page.getByTestId('thumb-0')).toHaveAttribute('data-dirty', '')
      await userEvent.click(page.getByRole('button', { name: 'Submit' }))
      expect(onFormSubmit).toHaveBeenCalledWith({ volume: 10 }, expect.anything())
      await expect.element(page.getByTestId('root')).toHaveAttribute('data-touched', '')
    })

    it('renders the id on the root and gives range thumbs generated input ids', async () => {
      await render({
        components,
        template: `
          <SliderRoot id="single" data-testid="single" :default-value="5">${control()}</SliderRoot>
          <SliderRoot id="range" data-testid="range" :default-value="[1, 2]">${control(2)}</SliderRoot>`,
      })
      expect(page.getByTestId('single').element().id).toBe('single')
      expect(page.getByTestId('range').element().id).toBe('range')
      const ids = [0, 1, 2].map((i) => sliderEl(i).id)
      expect(ids.every(Boolean)).toBe(true)
      expect(new Set([...ids, 'single', 'range']).size).toBe(5)
    })

    it('points Field.Label at a single thumb and not at range thumbs', async () => {
      await render({
        components,
        template: `
          <FieldRoot><FieldLabel data-testid="single">Single</FieldLabel>
            <SliderRoot :default-value="5">${control()}</SliderRoot>
          </FieldRoot>
          <FieldRoot><FieldLabel data-testid="range">Range</FieldLabel>
            <SliderRoot :default-value="[1, 2]">${control(2)}</SliderRoot>
          </FieldRoot>`,
      })
      expect(page.getByTestId('single').element().getAttribute('for')).toBe(sliderEl(0).id)
      const rangeFor = page.getByTestId('range').element().getAttribute('for')
      expect(rangeFor).not.toBe(sliderEl(1).id)
      expect(rangeFor).not.toBe(sliderEl(2).id)
    })

    it('is disabled by Field.Root and Fieldset.Root', async () => {
      await render({
        components,
        template: `
          <FieldRoot disabled>
            <SliderRoot data-testid="a"><SliderControl><SliderThumb aria-label="a" /></SliderControl></SliderRoot>
          </FieldRoot>
          <FieldsetRoot disabled>
            <FieldRoot>
              <SliderRoot data-testid="b"><SliderControl><SliderThumb aria-label="b" /></SliderControl></SliderRoot>
            </FieldRoot>
          </FieldsetRoot>`,
      })
      await expect.element(page.getByRole('slider', { name: 'a' })).toBeDisabled()
      await expect.element(page.getByRole('slider', { name: 'b' })).toBeDisabled()
      await expect.element(page.getByTestId('a')).toHaveAttribute('data-disabled', '')
      await expect.element(page.getByTestId('b')).toHaveAttribute('data-disabled', '')
    })
  })

  describe('Base UI parity', () => {
    it('clamps values outside min/max', async () => {
      await renderSlider(':model-value="150" :max="100"')
      await expect.element(slider()).toHaveAttribute('aria-valuenow', '100')
      expect((page.getByTestId('thumb-0').element() as HTMLElement).style.insetInlineStart).toBe(
        '100%',
      )
    })

    it('reflects the value and name on eventDetails.event.target', async () => {
      const onValueChange = vi.fn()
      await renderSlider(
        'name="volume" :default-value="10" @value-change="onValueChange"',
        1,
        () => ({
          onValueChange,
        }),
      )
      focusSlider()
      await userEvent.keyboard('{ArrowRight}')
      const details = onValueChange.mock.lastCall![1]
      expect(details.event.target).toEqual({ value: 11, name: 'volume' })
      expect(details.event.type).toBe('keydown')
    })

    it('updates on the nested input event and does not repeat on the following change', async () => {
      const onValueChange = vi.fn()
      const onValueCommitted = vi.fn()
      await renderSlider(
        ':default-value="10" @value-change="onValueChange" @value-committed="onValueCommitted"',
        1,
        () => ({ onValueChange, onValueCommitted }),
      )
      sliderEl().value = '30'
      sliderEl().dispatchEvent(new Event('input', { bubbles: true }))
      await expect.element(slider()).toHaveAttribute('aria-valuenow', '30')
      expect(onValueChange).toHaveBeenCalledTimes(1)
      expect(onValueChange).toHaveBeenLastCalledWith(
        30,
        expect.objectContaining({ reason: 'input-change', activeThumbIndex: 0 }),
      )
      expect(onValueCommitted).toHaveBeenCalledTimes(1)
      sliderEl().dispatchEvent(new Event('change', { bubbles: true }))
      expect(onValueChange).toHaveBeenCalledTimes(1)
      expect(onValueCommitted).toHaveBeenCalledTimes(1)
    })

    it('omits aria-valuetext on a single thumb unless format is set', async () => {
      await render({
        components,
        template: `
          <SliderRoot :default-value="1000" :max="5000" locale="en-US"><SliderControl><SliderThumb data-testid="a" /></SliderControl></SliderRoot>
          <SliderRoot :default-value="1000" :max="5000" locale="en-US" :format="{ style: 'currency', currency: 'USD', maximumFractionDigits: 0 }"><SliderControl><SliderThumb data-testid="b" /></SliderControl></SliderRoot>`,
      })
      const a = page.getByTestId('a').element().querySelector('input')!
      const b = page.getByTestId('b').element().querySelector('input')!
      expect(a.hasAttribute('aria-valuetext')).toBe(false)
      expect(b.getAttribute('aria-valuetext')).toBe('$1,000')
    })

    it('sizes the nested input like the thumb and sets a vertical writing mode', async () => {
      await renderSlider('orientation="vertical" :default-value="5"')
      const style = sliderEl().style
      expect(style.width).toBe('100%')
      expect(style.height).toBe('100%')
      expect(style.top).toBe('0px')
      expect(style.writingMode).toBe('vertical-lr')
    })

    it('resets the active thumb on blur and keeps the last used thumb on top', async () => {
      await renderSlider(':default-value="[20, 60]"', 2)
      const thumb = (i: number) => page.getByTestId(`thumb-${i}`).element() as HTMLElement
      focusSlider(1)
      await expect.poll(() => thumb(1).style.zIndex).toBe('2')
      sliderEl(1).blur()
      await expect.poll(() => thumb(1).style.zIndex).toBe('1')
      expect(thumb(0).style.zIndex).toBe('')
      expect(thumb(0).getAttribute('data-index')).toBe('0')
      expect(thumb(1).getAttribute('data-index')).toBe('1')
    })

    it('does not mark the field touched while focus moves between thumbs', async () => {
      await render({
        components,
        template: `
          <FieldRoot data-testid="field">
            <SliderRoot :default-value="[20, 60]">${control(2)}</SliderRoot>
          </FieldRoot>
          <button>after</button>`,
      })
      focusSlider(0)
      await userEvent.tab()
      await expect.element(slider(1)).toHaveFocus()
      await expect.element(page.getByTestId('field')).not.toHaveAttribute('data-touched')
      await userEvent.tab()
      await expect.element(page.getByTestId('field')).toHaveAttribute('data-touched', '')
    })

    it('blurs a focused thumb when the slider becomes disabled', async () => {
      const disabled = ref(false)
      await render({
        components,
        setup: () => ({ disabled }),
        template: `<SliderRoot :disabled="disabled" :default-value="5">${control()}</SliderRoot>`,
      })
      focusSlider()
      await expect.element(slider()).toHaveFocus()
      disabled.value = true
      await expect.poll(() => document.activeElement).toBe(document.body)
    })

    it('hides the thumb when min equals max', async () => {
      await renderSlider(':min="5" :max="5" :default-value="5"')
      const thumb = page.getByTestId('thumb-0').element() as HTMLElement
      expect(thumb.style.overflow).toBe('hidden')
      expect(thumb.style.insetInlineStart).toBe('')
    })

    it('does not re-emit focus or blur while restoring focus-visible on keyboard use', async () => {
      const onFocus = vi.fn()
      const onBlur = vi.fn()
      await renderSlider(
        ':default-value="5"',
        1,
        () => ({ onFocus, onBlur }),
        '@focus="onFocus" @blur="onBlur"',
      )
      pointer(page.getByTestId('control').element(), 'pointerdown', controlPoint(50))
      pointer(document, 'pointerup', controlPoint(50))
      await expect.element(slider()).toHaveFocus()
      const focusCount = onFocus.mock.calls.length
      await userEvent.keyboard('{ArrowRight}')
      await expect.element(slider()).toHaveFocus()
      expect(onFocus).toHaveBeenCalledTimes(focusCount)
      expect(onBlur).not.toHaveBeenCalled()
    })

    it('exports data attribute names', () => {
      expect(Slider.SliderRootDataAttributes.dragging).toBe('data-dragging')
      expect(Slider.SliderThumbDataAttributes.index).toBe('data-index')
      expect(Slider.SliderValueDataAttributes.orientation).toBe('data-orientation')
    })
  })

  it('exports the per-part state, change event custom property and thumb metadata types', () => {
    expectTypeOf<SliderLabelState>().toEqualTypeOf<SliderRootState>()
    expectTypeOf<SliderValueState>().toEqualTypeOf<SliderRootState>()
    expectTypeOf<SliderControlState>().toEqualTypeOf<SliderRootState>()
    expectTypeOf<SliderTrackState>().toEqualTypeOf<SliderRootState>()
    expectTypeOf<SliderIndicatorState>().toEqualTypeOf<SliderRootState>()
    expectTypeOf<SliderRootChangeEventCustomProperties>().toEqualTypeOf<{
      activeThumbIndex: number
    }>()
    expectTypeOf<SliderChangeEventDetails>().toExtend<SliderRootChangeEventCustomProperties>()
    expectTypeOf<ThumbMetadata>().toEqualTypeOf<{ inputId: string | undefined }>()
    expectTypeOf<SliderRootChangeEventReason>().toEqualTypeOf<SliderChangeReason>()
    expectTypeOf<SliderRootChangeEventDetails>().toEqualTypeOf<SliderChangeEventDetails>()
    expectTypeOf<SliderRootCommitEventReason>().toEqualTypeOf<
      'input-change' | 'track-press' | 'drag' | 'keyboard' | 'none'
    >()
    expectTypeOf<SliderRootCommitEventDetails>().toEqualTypeOf<SliderCommitEventDetails>()
  })
  describe('locale during SSR', () => {
    it('formats with en-US while server rendering and hydrating, then with the runtime locale', async () => {
      const runtime = fakeRuntimeLocale('de-DE')
      const host = await serverRender(sliderApp())
      try {
        const el = host.querySelector<HTMLElement>('[data-testid="ssr-value"]')!
        expect(el.textContent).toBe('1,234.5')
        const app = createSSRApp(sliderApp())
        app.mount(host)
        expect(host.querySelector('[data-testid="ssr-value"]')).toBe(el)
        expect(el.textContent).toBe('1,234.5')
        expect(runtime.hydrationWarnings()).not.toMatch(/mismatch/i)
        await nextTick()
        expect(el.textContent).toBe('1.234,5')
        app.unmount()
      } finally {
        runtime.restore()
        host.remove()
      }
    })

    it('uses the runtime locale from the first client-only render and an explicit locale on the server', async () => {
      const runtime = fakeRuntimeLocale('de-DE')
      const host = await serverRender(sliderApp({ locale: 'de-DE' }))
      try {
        const el = host.querySelector<HTMLElement>('[data-testid="ssr-value"]')!
        expect(el.textContent).toBe('1.234,5')
        host.innerHTML = ''
        const app = createApp(sliderApp())
        app.mount(host)
        const fresh = host.querySelector<HTMLElement>('[data-testid="ssr-value"]')!
        expect(fresh.textContent).toBe('1.234,5')
        app.unmount()
      } finally {
        runtime.restore()
        host.remove()
      }
    })
  })
})
