import { afterAll, beforeAll } from 'vitest'
import { page, userEvent } from 'vitest/browser'
import { render } from 'vitest-browser-vue'
import type { Component } from 'vue'
import * as VueBase from '../../src'

function isComponent(value: unknown): value is Component {
  return typeof value === 'object' && value !== null && ('setup' in value || 'render' in value)
}

/** Every public part registered as `<NamespacePart>` (e.g. `DialogRoot`) or by its own name. */
export const components: Record<string, Component> = {}
for (const [name, value] of Object.entries(VueBase)) {
  if (!/^[A-Z]/.test(name)) continue
  if (isComponent(value)) {
    components[name] = value
  } else if (typeof value === 'object' && value !== null) {
    for (const [part, partValue] of Object.entries(value)) {
      if (/^[A-Z]/.test(part) && isComponent(partValue)) components[`${name}${part}`] = partValue
    }
  }
}

export function renderScenario(
  template: string,
  setup: () => Record<string, unknown> = () => ({}),
  extraComponents: Record<string, Component> = {},
) {
  return render({ components: { ...components, ...extraComponents }, setup, template })
}

export function useScenarioStyles() {
  const style = document.createElement('style')
  style.textContent = `
    .backdrop { position: fixed; inset: 0; background: rgb(0 0 0 / 0.2); }
    .dialog { position: fixed; top: 40px; left: 40px; width: 360px; min-height: 240px; padding: 12px; background: #eee; }
    .dialog[data-nested] { top: 120px; left: 120px; background: #ddd; }
    .popup { background: white; min-width: 120px; }
    .item { height: 24px; line-height: 24px; padding: 0 8px; }
  `
  beforeAll(() => {
    document.head.appendChild(style)
  })
  afterAll(() => style.remove())
}

export const byTestId = (id: string) => page.getByTestId(id)
export const button = (name: string) => page.getByRole('button', { name, exact: true })
export const hiddenButton = (name: string) =>
  page.getByRole('button', { name, exact: true, includeHidden: true })
export const isHidden = (el: Element) => !!el.closest('[aria-hidden="true"], [inert]')

/** Clicks the top-left corner of an element (an area with no children). */
export const clickCorner = (locator: ReturnType<typeof page.getByTestId>) =>
  userEvent.click(locator, { position: { x: 4, y: 4 } })

export const sleep = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms))
