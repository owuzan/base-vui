import { test as base, expect, type Locator, type Page } from '@playwright/test'

const test = base.extend<{
  visit: (path: string) => Promise<Page>
  press: (l: Locator) => Promise<void>
}>({
  visit: async ({ page }, use) => {
    const errors: string[] = []
    page.on('console', (message) => {
      if (message.type() === 'error' || message.text().includes('[Vue warn]')) {
        errors.push(`console.${message.type()}: ${message.text()}`)
      }
    })
    page.on('pageerror', (error) => errors.push(`pageerror: ${error.message}`))
    await use(async (path) => {
      await page.goto(path)
      await expect(page.locator('html[data-hydrated]')).toHaveCount(1)
      return page
    })
    expect(errors, 'console errors, Vue warnings or page errors').toEqual([])
  },
  press: async ({ hasTouch }, use) => {
    await use((locator) => (hasTouch ? locator.tap() : locator.click()))
  },
})

const pages = ['/', '/forms', '/overlays', '/display', '/scenarios']

test.describe('prerendered pages', () => {
  for (const path of pages) {
    test(`${path} hydrates without errors`, async ({ visit }) => {
      await visit(path)
    })
  }

  test('server HTML contains the components and no portaled popups', async ({ request }) => {
    const forms = await (await request.get('/forms')).text()
    expect(forms).toContain('role="switch"')
    expect(forms).toContain('role="radiogroup"')
    expect(forms).toContain('type="range"')
    expect(forms.match(/id="([^"]+)"/g)!.length).toBe(new Set(forms.match(/id="([^"]+)"/g)).size)
    const display = await (await request.get('/display')).text()
    expect(display).toContain('role="tablist"')
    expect(display).toContain('Panel one')
    const overlays = await (await request.get('/overlays')).text()
    expect(overlays).toContain('Toggle initial dialog')
    expect(overlays).not.toContain('Initially open')
  })

  test('client-side navigation keeps working', async ({ visit, press }) => {
    const page = await visit('/')
    for (const name of ['Forms', 'Overlays', 'Display', 'Layered scenarios']) {
      await press(page.getByRole('navigation', { name: 'Pages' }).getByRole('link', { name }))
      await expect(page.getByRole('heading', { level: 1, name })).toBeVisible()
    }
  })
})

test.describe('interactions after hydration', () => {
  test('form controls', async ({ visit, press }) => {
    const page = await visit('/forms')
    await press(page.getByTestId('button'))
    await expect(page.getByTestId('button')).toHaveText('Pressed 1')
    await press(page.getByTestId('checkbox'))
    await expect(page.getByTestId('checkbox-state')).toHaveText('false')
    await press(page.getByRole('radio', { name: 'free' }))
    await expect(page.getByTestId('radio-state')).toHaveText('free')
    await press(page.getByRole('switch', { name: 'Wi-Fi' }))
    await expect(page.getByTestId('switch-state')).toHaveText('true')
    await press(page.getByRole('button', { name: 'Submit' }))
    await expect(page.getByText('Please enter a username.')).toBeVisible()
  })

  test('overlays', async ({ visit, press }) => {
    const page = await visit('/overlays')
    await expect(page.getByRole('dialog', { name: 'Initially open' })).toBeVisible()
    await press(page.getByRole('button', { name: 'Close initial' }))
    await expect(page.getByRole('dialog', { name: 'Initially open' })).toBeHidden()

    await press(page.getByRole('button', { name: 'Open dialog' }))
    await expect(page.getByRole('dialog', { name: 'Dialog' })).toBeVisible()
    await press(page.getByRole('button', { name: 'Close', exact: true }))
    await expect(page.getByRole('dialog', { name: 'Dialog' })).toBeHidden()

    await press(page.getByRole('combobox', { name: 'Fruit' }))
    await press(page.getByRole('option', { name: 'Cherry' }))
    await expect(page.getByTestId('select-state')).toHaveText('Cherry')

    await press(page.getByRole('button', { name: 'Open menu' }))
    await press(page.getByRole('menuitem', { name: 'Copy' }))
    await expect(page.getByTestId('last')).toHaveText('Copy')

    await press(page.getByRole('button', { name: 'Open popover' }))
    await expect(page.getByRole('dialog', { name: 'Popover' })).toBeVisible()
  })

  test('Select inside Dialog and a toast while the dialog is open', async ({ visit, press }) => {
    const page = await visit('/scenarios')
    await press(page.getByRole('button', { name: 'Open select dialog' }))
    const dialog = page.getByRole('dialog', { name: 'Select dialog' })
    await expect(dialog).toBeVisible()
    await press(dialog.getByRole('combobox', { name: 'Fruit' }))
    await press(page.getByRole('option', { name: 'Banana' }))
    await expect(page.getByRole('listbox')).toBeHidden()
    await expect(dialog).toBeVisible()
    await expect(page.getByTestId('fruit')).toHaveText('Banana')

    await press(dialog.getByRole('button', { name: 'Show toast' }))
    const toast = page.getByText('From select dialog')
    await expect(toast).toBeVisible()
    // Toast.Close is aria-hidden until the toast stack is expanded (hover or focus).
    await press(page.locator('button[aria-label="Dismiss"]'))
    await expect(toast).toBeHidden()
    await expect(dialog).toBeVisible()

    await page.keyboard.press('Escape')
    await expect(dialog).toBeHidden()
  })

  test('Dialog inside Dialog with a Select', async ({ visit, press }) => {
    const page = await visit('/scenarios')
    await press(page.getByRole('button', { name: 'Open outer dialog' }))
    const outer = page.getByRole('dialog', { name: 'Outer dialog' })
    await press(outer.getByRole('button', { name: 'Open inner dialog' }))
    const inner = page.getByRole('dialog', { name: 'Inner dialog' })
    await expect(inner).toBeVisible()
    await press(inner.getByRole('combobox', { name: 'Inner fruit' }))
    await press(page.getByRole('option', { name: 'Apple' }))
    await expect(page.getByTestId('inner-fruit')).toHaveText('Apple')
    await expect(inner).toBeVisible()

    await page.keyboard.press('Escape')
    await expect(inner).toBeHidden()
    await expect(outer).toBeVisible()
    await page.keyboard.press('Escape')
    await expect(outer).toBeHidden()
  })

  test('Menu and Combobox inside Dialog', async ({ visit, press }) => {
    const page = await visit('/scenarios')
    await press(page.getByRole('button', { name: 'Open layers dialog' }))
    const dialog = page.getByRole('dialog', { name: 'Layers dialog' })
    await press(dialog.getByRole('button', { name: 'Actions' }))
    await press(page.getByRole('menuitem', { name: 'Rename' }))
    await expect(page.getByTestId('last')).toHaveText('Rename')
    await expect(dialog).toBeVisible()

    await dialog.getByRole('combobox', { name: 'City' }).fill('ber')
    await press(page.getByRole('option', { name: 'Berlin' }))
    await expect(page.getByTestId('last')).toHaveText('City Berlin')
    await expect(dialog).toBeVisible()
  })
})
