import { describe, expect, expectTypeOf, it, vi } from 'vitest'
import { page } from 'vitest/browser'
import { render } from 'vitest-browser-vue'
import { createApp, createSSRApp, h, nextTick, ref, type Component } from 'vue'
import { renderToString } from 'vue/server-renderer'
import * as Progress from '.'
import type {
  ProgressIndicatorState,
  ProgressLabelState,
  ProgressRootState,
  ProgressStatus,
  ProgressTrackState,
  ProgressValueState,
} from '../../index'

const components = {
  ProgressRoot: Progress.Root,
  ProgressTrack: Progress.Track,
  ProgressIndicator: Progress.Indicator,
  ProgressValue: Progress.Value,
  ProgressLabel: Progress.Label,
}

function renderProgress(value: { value: number | null }, extra = '') {
  return render({
    components,
    setup: () => ({ state: value }),
    template: `
      <ProgressRoot :value="state" data-testid="root" ${extra}>
        <ProgressLabel data-testid="label">Export</ProgressLabel>
        <ProgressValue data-testid="value" />
        <ProgressTrack data-testid="track"><ProgressIndicator data-testid="indicator" /></ProgressTrack>
      </ProgressRoot>`,
  })
}

const parts = ['root', 'label', 'value', 'track', 'indicator']

const progressApp =
  (props: Record<string, unknown> = {}) =>
  () =>
    h(Progress.Root, { value: 50, 'aria-label': 'Upload', ...props }, () => h(Progress.Value))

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

describe('Progress', () => {
  it('renders role=progressbar with value attributes and label', async () => {
    await renderProgress(ref(30))
    const bar = page.getByRole('progressbar', { name: 'Export' })
    await expect.element(bar).toHaveAttribute('aria-valuenow', '30')
    await expect.element(bar).toHaveAttribute('aria-valuemin', '0')
    await expect.element(bar).toHaveAttribute('aria-valuemax', '100')
    await expect.element(bar).toHaveAttribute('aria-valuetext', '30%')
    const value = page.getByTestId('value')
    expect(value.element().textContent).toBe('30%')
    await expect.element(value).toHaveAttribute('aria-hidden', 'true')
    expect(page.getByTestId('label').element().tagName).toBe('SPAN')
    const indicator = page.getByTestId('indicator').element() as HTMLElement
    expect(indicator.style.width).toBe('30%')
    expect(indicator.style.insetInlineStart).toBe('0px')
  })

  it('sets status data attributes on every part and updates them', async () => {
    const value = ref<number | null>(30)
    await renderProgress(value)
    for (const id of parts) {
      await expect.element(page.getByTestId(id)).toHaveAttribute('data-progressing', '')
      await expect.element(page.getByTestId(id)).not.toHaveAttribute('data-complete')
    }
    value.value = 100
    for (const id of parts) {
      await expect.element(page.getByTestId(id)).toHaveAttribute('data-complete', '')
      await expect.element(page.getByTestId(id)).not.toHaveAttribute('data-progressing')
    }
    value.value = null
    for (const id of parts) {
      await expect.element(page.getByTestId(id)).toHaveAttribute('data-indeterminate', '')
      await expect.element(page.getByTestId(id)).not.toHaveAttribute('data-complete')
    }
  })

  it('indeterminate: no aria-valuenow, no width, default valuetext', async () => {
    await renderProgress(ref(null))
    const bar = page.getByRole('progressbar')
    await expect.element(bar).not.toHaveAttribute('aria-valuenow')
    await expect.element(bar).toHaveAttribute('aria-valuetext', 'indeterminate progress')
    expect(page.getByTestId('value').element().textContent).toBe('')
    expect((page.getByTestId('indicator').element() as HTMLElement).style.width).toBe('')
  })

  it('respects min/max, format, locale and getAriaValueText', async () => {
    await render({
      components,
      setup: () => ({
        format: { style: 'decimal', maximumFractionDigits: 1 },
        text: (formatted: string | null, value: number | null) => `${formatted} of 50 (${value})`,
      }),
      template: `
        <ProgressRoot :value="25.25" :min="0" :max="50" :format="format" locale="en-US" :get-aria-value-text="text" aria-label="A">
          <ProgressValue data-testid="value" />
          <ProgressIndicator data-testid="indicator" />
        </ProgressRoot>
        <ProgressRoot :value="10" aria-valuetext="ten" aria-label="B" />`,
    })
    await expect.element(page.getByTestId('value')).toHaveTextContent('25.3')
    expect((page.getByTestId('indicator').element() as HTMLElement).style.width).toBe('50.5%')
    await expect
      .element(page.getByRole('progressbar', { name: 'A' }))
      .toHaveAttribute('aria-valuetext', '25.3 of 50 (25.25)')
    await expect
      .element(page.getByRole('progressbar', { name: 'B' }))
      .toHaveAttribute('aria-valuetext', 'ten')
  })

  it('exposes state to slots', async () => {
    await render({
      components,
      template: `
        <ProgressRoot :value="null" aria-label="x" v-slot="{ status }">
          <i data-testid="status">{{ status }}</i>
          <ProgressValue v-slot="{ formattedValue, value }">{{ formattedValue ?? 'none' }}/{{ value }}</ProgressValue>
        </ProgressRoot>`,
    })
    await expect.element(page.getByTestId('status')).toHaveTextContent('indeterminate')
    await expect.element(page.getByText('indeterminate/')).toBeInTheDocument()
  })

  it('clamps out-of-range values and formats the percentage of the range', async () => {
    const text = vi.fn((formatted: string) => formatted)
    await render({
      components,
      setup: () => ({ text }),
      template: `
        <ProgressRoot :value="150" :min="100" :max="200" locale="en-US" aria-label="A">
          <ProgressValue data-testid="a" />
        </ProgressRoot>
        <ProgressRoot :value="500" aria-label="B" data-testid="b" :get-aria-value-text="text">
          <ProgressValue data-testid="bv" />
          <ProgressIndicator data-testid="bi" />
        </ProgressRoot>`,
    })
    await expect.element(page.getByTestId('a')).toHaveTextContent('50%')
    const b = page.getByRole('progressbar', { name: 'B' })
    await expect.element(b).toHaveAttribute('aria-valuenow', '100')
    await expect.element(b).toHaveAttribute('data-complete', '')
    expect((page.getByTestId('bi').element() as HTMLElement).style.width).toBe('100%')
    expect(text).toHaveBeenLastCalledWith('100%', 500)
  })

  it('renders Label as presentation and a visually hidden text node for NVDA', async () => {
    await render({
      components,
      template: `
        <ProgressRoot :value="10" data-testid="root">
          <ProgressLabel data-testid="label">Upload</ProgressLabel>
        </ProgressRoot>`,
    })
    await expect.element(page.getByTestId('label')).toHaveAttribute('role', 'presentation')
    await expect.element(page.getByRole('progressbar', { name: 'Upload' })).toBeInTheDocument()
    const hidden = page.getByTestId('root').element().lastElementChild as HTMLElement
    expect(hidden.getAttribute('role')).toBe('presentation')
    expect(hidden.textContent).toBe('x')
    expect(hidden.style.position).toBe('absolute')
  })

  it('exports data attribute names', () => {
    expect(Progress.ProgressRootDataAttributes.complete).toBe('data-complete')
    expect(Progress.ProgressIndicatorDataAttributes.indeterminate).toBe('data-indeterminate')
    expect(Progress.ProgressValueDataAttributes.progressing).toBe('data-progressing')
  })

  it('throws when parts are used outside Root', async () => {
    await expect(render(Progress.Track)).rejects.toThrow(/Progress.Root/)
  })
})

describe('Progress types', () => {
  it('exports a per-part state type for every part', () => {
    expectTypeOf<ProgressRootState>().toEqualTypeOf<{ status: ProgressStatus }>()
    expectTypeOf<ProgressTrackState>().toEqualTypeOf<ProgressRootState>()
    expectTypeOf<ProgressIndicatorState>().toEqualTypeOf<ProgressRootState>()
    expectTypeOf<ProgressValueState>().toEqualTypeOf<ProgressRootState>()
    expectTypeOf<ProgressLabelState>().toEqualTypeOf<ProgressRootState>()
  })
  describe('locale during SSR', () => {
    it('formats with en-US while server rendering and hydrating, then with the runtime locale', async () => {
      const runtime = fakeRuntimeLocale('de-DE')
      const host = await serverRender(progressApp())
      try {
        const el = host.querySelector<HTMLElement>('[role="progressbar"]')!
        expect(el.getAttribute('aria-valuetext')).toBe('50%')
        const app = createSSRApp(progressApp())
        app.mount(host)
        expect(host.querySelector('[role="progressbar"]')).toBe(el)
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
      const host = await serverRender(progressApp({ locale: 'de-DE' }))
      try {
        const el = host.querySelector<HTMLElement>('[role="progressbar"]')!
        expect(el.getAttribute('aria-valuetext')).toBe('50\u00a0%')
        host.innerHTML = ''
        const app = createApp(progressApp())
        app.mount(host)
        const fresh = host.querySelector<HTMLElement>('[role="progressbar"]')!
        expect(fresh.getAttribute('aria-valuetext')).toBe('50\u00a0%')
        app.unmount()
      } finally {
        runtime.restore()
        host.remove()
      }
    })
  })
})
