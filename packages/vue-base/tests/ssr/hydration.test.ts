import { afterEach, describe, expect, it } from 'vitest'
import { commands, page, userEvent } from 'vitest/browser'
import { createSSRApp, nextTick, type App } from 'vue'
import type { SSRResult } from './entry-server'
import { fixtureNames, fixtures } from './fixtures'

declare module 'vitest/browser' {
  interface BrowserCommands {
    ssrRender: (name: string) => Promise<SSRResult>
  }
}

const mounted: { app: App; container: HTMLElement }[] = []

afterEach(() => {
  for (const { app, container } of mounted.splice(0)) {
    app.unmount()
    container.remove()
  }
})

const frame = () => new Promise((resolve) => requestAnimationFrame(resolve))

/** Server-renders a fixture in Node, puts the HTML in the page and hydrates it. */
async function hydrate(name: string) {
  const server = await commands.ssrRender(name)
  expect(server.warnings).toEqual([])
  expect(server.teleports).toEqual({})

  const container = document.createElement('div')
  container.innerHTML = server.html
  document.body.append(container)
  const serverHtml = container.innerHTML

  const { default: component } = await fixtures[name]()
  const warnings: string[] = []
  const app = createSSRApp(component)
  app.config.warnHandler = (message, _instance, trace) => warnings.push(`${message}\n${trace}`)
  app.mount(container)
  mounted.push({ app, container })
  await nextTick()
  await frame()
  return { container, warnings, serverHtml }
}

describe('hydration', () => {
  it.each(fixtureNames)('hydrates %s without mismatches', async (name) => {
    const { warnings } = await hydrate(name)
    expect(warnings).toEqual([])
  })

  it('renders server-closed portals after hydration (defaultOpen)', async () => {
    const { warnings } = await hydrate('OpenStates')
    expect(warnings).toEqual([])
    await expect.element(page.getByText('Rendered open')).toBeInTheDocument()
    await expect
      .element(page.getByRole('option', { name: 'Banana', includeHidden: true }))
      .toBeInTheDocument()
    await expect.element(page.getByText('Added during setup')).toBeInTheDocument()
  })

  it('keeps Select, nested Dialog and Toast interactive after hydration', async () => {
    const { warnings } = await hydrate('NestedScenarios')
    expect(warnings).toEqual([])

    await userEvent.click(page.getByRole('button', { name: 'Open dialog', exact: true }))
    const dialog = page.getByRole('dialog', { name: 'Dialog with a select' })
    await expect.element(dialog).toBeVisible()

    const select = dialog.getByRole('combobox', { name: 'Fruit' })
    await userEvent.click(select)
    await userEvent.click(page.getByRole('option', { name: 'Banana' }))
    await expect.element(page.getByRole('listbox')).not.toBeInTheDocument()
    await expect.poll(() => select.element().textContent).toContain('Banana')
    await expect.element(dialog).toBeVisible()

    await userEvent.click(dialog.getByRole('button', { name: 'Show toast' }))
    await expect.element(page.getByText('Triggered from the dialog')).toBeInTheDocument()
    await userEvent.click(page.getByRole('button', { name: 'Undo' }))
    await expect.element(page.getByText('Undo pressed on toast 1')).toBeInTheDocument()
    await expect.element(dialog).toBeVisible()

    await userEvent.click(dialog.getByRole('heading', { name: 'Dialog with a select' }))
    await userEvent.keyboard('{Escape}')
    await expect.element(dialog).not.toBeInTheDocument()

    await userEvent.click(page.getByRole('button', { name: 'Open outer dialog' }))
    const outer = page.getByRole('dialog', { name: 'Outer dialog' })
    await expect.element(outer).toBeVisible()
    await userEvent.click(outer.getByRole('button', { name: 'Open inner dialog' }))
    const inner = page.getByRole('dialog', { name: 'Inner dialog' })
    await expect.element(inner).toBeVisible()
    await userEvent.click(inner.getByRole('combobox', { name: 'Inner fruit' }))
    await userEvent.click(page.getByRole('option', { name: 'Cherry' }))
    await expect.element(inner).toBeVisible()
    await userEvent.keyboard('{Escape}')
    await expect.element(inner).not.toBeInTheDocument()
    await expect.element(outer).toBeVisible()
    await userEvent.keyboard('{Escape}')
    await expect.element(outer).not.toBeInTheDocument()
    expect(warnings).toEqual([])
  })
})
