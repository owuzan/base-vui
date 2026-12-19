import { describe, expect, it, vi } from 'vitest'
import { createSSRApp, defineComponent, h, renderSlot } from 'vue'
import { renderToString } from 'vue/server-renderer'
import { Checkbox, Switch, Toast, createToastManager, useRender } from 'base-vui-core'
import { Primitive } from '../../src/internal/primitive'
import { renderFixture } from './entry-server'
import { fixtureNames } from './fixtures'

describe('server rendering', () => {
  it('runs without DOM globals', () => {
    expect(typeof window).toBe('undefined')
    expect(typeof document).toBe('undefined')
    expect(typeof requestAnimationFrame).toBe('undefined')
  })

  it.each(fixtureNames)('renders %s without errors, warnings or pending timers', async (name) => {
    await renderFixture(name)
    const timers = () =>
      process.getActiveResourcesInfo().filter((type) => type === 'Timeout').length
    const before = timers()
    const result = await renderFixture(name)
    expect(result.warnings).toEqual([])
    expect(result.html.length).toBeGreaterThan(0)
    expect(timers()).toBe(before)
  })

  it.each(fixtureNames)('renders %s without duplicate ids', async (name) => {
    const { html } = await renderFixture(name)
    const ids = [...html.matchAll(/\sid="([^"]+)"/g)].map((match) => match[1])
    expect(ids.filter((id, i) => ids.indexOf(id) !== i)).toEqual([])
  })

  it.each(fixtureNames)('renders %s deterministically', async (name) => {
    const first = await renderFixture(name)
    const second = await renderFixture(name)
    expect(second.html).toBe(first.html)
  })

  it('renders a combobox input labelled by Combobox.Label, with a plain trigger next to it', async () => {
    const { html } = await renderFixture('ComboboxLabelled')
    const labelId = html.match(/<div id="([^"]+)">(?:<!--\[-->)?Fruit/)?.[1]
    expect(labelId).toBeTruthy()
    expect(html).toMatch(new RegExp(`<input[^>]*aria-labelledby="${labelId}"[^>]*role="combobox"`))
    expect(html.match(/role="combobox"/g)).toHaveLength(1)
  })

  it('renders closed state for portaled popups and keeps inline open state', async () => {
    const { html, teleports } = await renderFixture('OpenStates')
    expect(Object.values(teleports).join('')).toBe('')
    expect(html).not.toContain('Rendered open')
    expect(html).toContain('Panel A')
    expect(html).toContain('Panel B')
    expect(html).toMatch(/role="tab" aria-selected="true"/)
  })

  it('does not subscribe a Toast.Provider to a module-level manager on the server', async () => {
    const manager = createToastManager()
    const subscribe = vi.spyOn(manager, ' subscribe')
    const app = createSSRApp({
      render: () => h(Toast.Provider, { toastManager: manager }, () => 'content'),
    })
    expect(await renderToString(app)).toContain('content')
    expect(subscribe).not.toHaveBeenCalled()
  })

  it('renders a useRender element without slot content as empty, so a textarea has no text', async () => {
    const Textarea = defineComponent({
      setup: () => useRender(() => ({ defaultTagName: 'textarea', props: { rows: 2 } })),
    })
    expect(await renderToString(createSSRApp(Textarea))).toBe('<textarea rows="2"></textarea>')
    const Wrapped = defineComponent({
      setup: () => useRender(() => ({ render: h(Textarea), props: { rows: 3 } })),
    })
    expect(await renderToString(createSSRApp(Wrapped))).toBe('<textarea rows="3"></textarea>')
  })

  it('renders checkbox and switch hidden inputs without an indeterminate attribute', async () => {
    const app = createSSRApp({
      render: () => [
        h(Checkbox.Root, { 'aria-label': 'a' }),
        h(Checkbox.Root, { 'aria-label': 'b', indeterminate: true }),
        h(Switch.Root, { 'aria-label': 'c' }),
      ],
    })
    const html = await renderToString(app)
    expect(html.match(/<input/g)).toHaveLength(3)
    expect(html).not.toMatch(/<input[^>]*indeterminate/)
  })

  it('renders a Primitive textarea with an empty compiled slot as empty', async () => {
    const Part = defineComponent({
      setup:
        (_, { slots }) =>
        () =>
          h(
            Primitive,
            { as: 'textarea', rows: 2 },
            { default: () => [renderSlot(slots, 'default')] },
          ),
    })
    expect(await renderToString(createSSRApp(Part))).toBe('<textarea rows="2"></textarea>')
  })

  it('renders triggers of default-open popups as not yet owning the popup, like Base UI', async () => {
    const { html } = await renderFixture('OpenStates')
    const tagBefore = (text: string) =>
      html.match(new RegExp(`<(?:button|a|div)\\b[^>]*>(?:<!--\\[-->)?${text}<`))?.[0] ?? ''
    for (const text of ['Dialog', 'Popover', 'Menu']) {
      expect(tagBefore(text)).toContain('aria-expanded="false"')
    }
    for (const text of ['Dialog', 'Popover', 'Menu', 'Tooltip', 'Preview']) {
      expect(tagBefore(text)).toMatch(/^</)
      expect(tagBefore(text)).not.toContain('data-popup-open')
    }
  })
})
