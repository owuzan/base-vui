import { describe, expect, expectTypeOf, it, vi } from 'vitest'
import { page } from 'vitest/browser'
import { render } from 'vitest-browser-vue'
import { createApp, createSSRApp, h, nextTick, ref, type Component } from 'vue'
import { renderToString } from 'vue/server-renderer'
import * as Meter from '.'
import type {
  MeterIndicatorState,
  MeterLabelState,
  MeterRootState,
  MeterTrackState,
  MeterValueState,
} from '../../index'

const components = {
  MeterRoot: Meter.Root,
  MeterTrack: Meter.Track,
  MeterIndicator: Meter.Indicator,
  MeterValue: Meter.Value,
  MeterLabel: Meter.Label,
}

const meterApp =
  (props: Record<string, unknown> = {}) =>
  () =>
    h(Meter.Root, { value: 50, 'aria-label': 'Load', ...props }, () => h(Meter.Value))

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

describe('Meter', () => {
  it('renders role=meter with value attributes and links the label', async () => {
    await render({
      components,
      template: `
        <MeterRoot :value="24" data-testid="root">
          <MeterLabel>Storage</MeterLabel>
          <MeterValue data-testid="value" />
          <MeterTrack data-testid="track"><MeterIndicator data-testid="indicator" /></MeterTrack>
        </MeterRoot>`,
    })
    const meter = page.getByRole('meter', { name: 'Storage' })
    await expect.element(meter).toHaveAttribute('aria-valuenow', '24')
    await expect.element(meter).toHaveAttribute('aria-valuemin', '0')
    await expect.element(meter).toHaveAttribute('aria-valuemax', '100')
    await expect.element(meter).toHaveAttribute('aria-valuetext', '24%')
    const value = page.getByTestId('value')
    expect(value.element().tagName).toBe('SPAN')
    await expect.element(value).toHaveTextContent('24%')
    expect(value.element().textContent).toBe('24%')
    await expect.element(value).toHaveAttribute('aria-hidden', 'true')
    expect(page.getByTestId('track').element().tagName).toBe('DIV')
    const indicator = page.getByTestId('indicator').element() as HTMLElement
    expect(indicator.style.width).toBe('24%')
    expect(indicator.style.insetInlineStart).toBe('0px')
  })

  it('updates reactively and maps value within min/max', async () => {
    const value = ref(150)
    await render({
      components,
      setup: () => ({ value }),
      template: `
        <MeterRoot :value="value" :min="100" :max="200" aria-label="Load">
          <MeterTrack><MeterIndicator data-testid="indicator" /></MeterTrack>
        </MeterRoot>`,
    })
    const indicator = () => page.getByTestId('indicator').element() as HTMLElement
    expect(indicator().style.width).toBe('50%')
    await expect.element(page.getByRole('meter')).toHaveAttribute('aria-valuemin', '100')
    value.value = 175
    await expect.poll(() => indicator().style.width).toBe('75%')
    await expect.element(page.getByRole('meter')).toHaveAttribute('aria-valuenow', '175')
  })

  it('formats with format and locale, and customizes aria-valuetext', async () => {
    await render({
      components,
      setup: () => ({
        format: { style: 'unit', unit: 'gigabyte' },
        text: (formatted: string, value: number) => `${formatted} used (${value})`,
      }),
      template: `
        <MeterRoot :value="1234.5" :max="2000" :format="format" locale="de-DE" :get-aria-value-text="text" aria-label="A">
          <MeterValue data-testid="value" />
        </MeterRoot>
        <MeterRoot :value="10" aria-valuetext="ten" aria-label="B" />`,
    })
    const expected = new Intl.NumberFormat('de-DE', { style: 'unit', unit: 'gigabyte' }).format(
      1234.5,
    )
    expect(expected).toMatch(/^1\.234,5\sGB$/)
    expect(page.getByTestId('value').element().textContent).toBe(expected)
    await expect
      .element(page.getByRole('meter', { name: 'A' }))
      .toHaveAttribute('aria-valuetext', `${expected} used (1234.5)`)
    await expect
      .element(page.getByRole('meter', { name: 'B' }))
      .toHaveAttribute('aria-valuetext', 'ten')
  })

  it('exposes formattedValue and value to the Value slot', async () => {
    await render({
      components,
      template: `
        <MeterRoot :value="40" aria-label="x">
          <MeterValue v-slot="{ formattedValue, value }">{{ value }} / {{ formattedValue }}</MeterValue>
        </MeterRoot>`,
    })
    await expect.element(page.getByText('40 / 40%')).toBeInTheDocument()
  })

  it('supports a custom label id and asChild', async () => {
    await render({
      components,
      template: `
        <MeterRoot :value="5" as-child><section data-testid="root">
          <MeterLabel id="my-label">Battery</MeterLabel>
        </section></MeterRoot>`,
    })
    const root = page.getByTestId('root')
    expect(root.element().tagName).toBe('SECTION')
    await expect.element(root).toHaveAttribute('role', 'meter')
    await expect.element(root).toHaveAttribute('aria-labelledby', 'my-label')
  })

  it('throws when parts are used outside Root', async () => {
    await expect(render(Meter.Indicator)).rejects.toThrow(/Meter.Root/)
  })

  it('clamps the value and formats the percentage of the range', async () => {
    await render({
      components,
      template: `
        <MeterRoot :value="150" :min="100" :max="200" locale="en-US" aria-label="A">
          <MeterValue data-testid="a" />
        </MeterRoot>
        <MeterRoot :value="-20" aria-label="B">
          <MeterValue data-testid="b" />
          <MeterIndicator data-testid="bi" />
        </MeterRoot>`,
    })
    await expect.element(page.getByTestId('a')).toHaveTextContent('50%')
    await expect
      .element(page.getByRole('meter', { name: 'B' }))
      .toHaveAttribute('aria-valuenow', '0')
    await expect.element(page.getByTestId('b')).toHaveTextContent('0%')
    expect((page.getByTestId('bi').element() as HTMLElement).style.width).toBe('0%')
  })

  it('renders Label as presentation and a visually hidden text node for NVDA', async () => {
    await render({
      components,
      template: `
        <MeterRoot :value="10" data-testid="root">
          <MeterLabel data-testid="label">Battery</MeterLabel>
        </MeterRoot>`,
    })
    await expect.element(page.getByTestId('label')).toHaveAttribute('role', 'presentation')
    await expect.element(page.getByRole('meter', { name: 'Battery' })).toBeInTheDocument()
    const hidden = page.getByTestId('root').element().lastElementChild as HTMLElement
    expect(hidden.getAttribute('role')).toBe('presentation')
    expect(hidden.textContent).toBe('x')
  })

  it('exports the empty part state types', () => {
    expectTypeOf<MeterRootState>().toEqualTypeOf<Record<string, never>>()
    expectTypeOf<MeterTrackState>().toEqualTypeOf<Record<string, never>>()
    expectTypeOf<MeterIndicatorState>().toEqualTypeOf<Record<string, never>>()
    expectTypeOf<MeterValueState>().toEqualTypeOf<Record<string, never>>()
    expectTypeOf<MeterLabelState>().toEqualTypeOf<Record<string, never>>()
  })
  describe('locale during SSR', () => {
    it('formats with en-US while server rendering and hydrating, then with the runtime locale', async () => {
      const runtime = fakeRuntimeLocale('de-DE')
      const host = await serverRender(meterApp())
      try {
        const el = host.querySelector<HTMLElement>('[role="meter"]')!
        expect(el.getAttribute('aria-valuetext')).toBe('50%')
        const app = createSSRApp(meterApp())
        app.mount(host)
        expect(host.querySelector('[role="meter"]')).toBe(el)
        expect(el.getAttribute('aria-valuetext')).toBe('50%')
        expect(runtime.hydrationWarnings()).not.toMatch(/mismatch/i)
        await nextTick()
        expect(el.getAttribute('aria-valuetext')).toBe('50\u00a0%')
        app.unmount()
      } finally {
        runtime.restore()
        host.remove()
      }
    })

    it('uses the runtime locale from the first client-only render and an explicit locale on the server', async () => {
      const runtime = fakeRuntimeLocale('de-DE')
      const host = await serverRender(meterApp({ locale: 'de-DE' }))
      try {
        const el = host.querySelector<HTMLElement>('[role="meter"]')!
        expect(el.getAttribute('aria-valuetext')).toBe('50\u00a0%')
        host.innerHTML = ''
        const app = createApp(meterApp())
        app.mount(host)
        const fresh = host.querySelector<HTMLElement>('[role="meter"]')!
        expect(fresh.getAttribute('aria-valuetext')).toBe('50\u00a0%')
        app.unmount()
      } finally {
        runtime.restore()
        host.remove()
      }
    })
  })
})
