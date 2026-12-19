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

const pages = [
  '/',
  '/components/select',
  '/guides/installation',
  '/harness',
  '/harness/forms',
  '/harness/overlays',
  '/harness/display',
  '/harness/scenarios',
]

test.describe('prerendered pages', () => {
  for (const path of pages) {
    test(`${path} hydrates without errors`, async ({ visit }) => {
      await visit(path)
    })
  }

  test('server HTML contains the components and no portaled popups', async ({ request }) => {
    const forms = await (await request.get('/harness/forms')).text()
    expect(forms).toContain('role="switch"')
    expect(forms).toContain('role="radiogroup"')
    expect(forms).toContain('type="range"')
    expect(forms.match(/id="([^"]+)"/g)!.length).toBe(new Set(forms.match(/id="([^"]+)"/g)).size)
    const display = await (await request.get('/harness/display')).text()
    expect(display).toContain('role="tablist"')
    expect(display).toContain('Panel one')
    const overlays = await (await request.get('/harness/overlays')).text()
    expect(overlays).toContain('Toggle initial dialog')
    expect(overlays).not.toContain('Initially open')
  })

  test('client-side navigation keeps working', async ({ visit, press }) => {
    const page = await visit('/harness')
    for (const name of ['Forms', 'Overlays', 'Display', 'Layered scenarios']) {
      await press(page.getByRole('navigation', { name: 'Pages' }).getByRole('link', { name }))
      await expect(page.getByRole('heading', { level: 1, name })).toBeVisible()
    }
  })
})

test.describe('interactions after hydration', () => {
  test('form controls', async ({ visit, press }) => {
    const page = await visit('/harness/forms')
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
    const page = await visit('/harness/overlays')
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
    const page = await visit('/harness/scenarios')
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
    const page = await visit('/harness/scenarios')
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
    const page = await visit('/harness/scenarios')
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

test.describe('documentation site', () => {
  test('server HTML of the Select page has its content and no portaled popups', async ({
    request,
  }) => {
    const html = await (await request.get('/components/select')).text()
    expect(html).toContain('<h1 class="doc-title">Select</h1>')
    expect(html).toContain('API reference')
    expect(html).toContain('class="shiki')
    expect(html).not.toContain('role="listbox"')
    const ids = html.match(/ id="([^"]+)"/g)!
    expect(ids.length).toBe(new Set(ids).size)
  })

  test('landing demo: select inside a dialog and a toast while it is open', async ({
    visit,
    press,
  }) => {
    const page = await visit('/')
    await press(page.getByRole('button', { name: 'Deploy', exact: true }))
    const dialog = page.getByRole('dialog', { name: 'Deploy to production' })
    await expect(dialog).toBeVisible()
    await press(dialog.getByRole('combobox', { name: 'Branch' }))
    await press(page.getByRole('option', { name: 'release-2.4' }))
    await expect(page.getByRole('listbox')).toBeHidden()
    await expect(dialog.getByRole('combobox', { name: 'Branch' })).toHaveText('release-2.4')

    await press(dialog.getByRole('button', { name: 'Notify team' }))
    await expect(page.getByText('Team notified')).toBeVisible()
    await expect(dialog).toBeVisible()

    await press(dialog.getByRole('button', { name: 'Deploy' }))
    await expect(dialog).toBeHidden()
    await expect(page.getByText('release-2.4 is live in Frankfurt.')).toBeVisible()
  })

  test('Select page demos respond after hydration', async ({ visit, press }) => {
    const page = await visit('/components/select')
    await press(page.getByRole('combobox', { name: 'Region' }))
    await press(page.getByRole('option', { name: 'EU West' }))
    await expect(page.getByTestId('region')).toHaveText('eu-west')

    await press(page.getByRole('button', { name: 'Invite teammate' }))
    const dialog = page.getByRole('dialog', { name: 'Invite teammate' })
    await press(dialog.getByRole('combobox', { name: 'Role' }))
    await press(page.getByRole('option', { name: 'Admin' }))
    await expect(dialog.getByRole('combobox', { name: 'Role' })).toHaveText('Admin')
    await expect(dialog).toBeVisible()
  })

  test('theme toggle cycles light, dark and system and persists the choice', async ({
    visit,
    press,
  }) => {
    const page = await visit('/guides/installation')
    const html = page.locator('html')
    const toggle = page.getByRole('button', { name: /^Color theme/ })
    await expect(toggle).toHaveAccessibleName('Color theme: system. Switch to light')
    await press(toggle)
    await expect(html).toHaveAttribute('data-mode', 'light')
    await expect(toggle).toHaveAccessibleName('Color theme: light. Switch to dark')
    await press(toggle)
    await expect(html).toHaveAttribute('data-mode', 'dark')
    await page.reload()
    await expect(html).toHaveAttribute('data-theme', 'dark')
    await expect(html).toHaveAttribute('data-mode', 'dark')
    await expect(page.locator('html[data-hydrated]')).toHaveCount(1)
    await expect(toggle).toHaveAccessibleName('Color theme: dark. Switch to system')
    await press(toggle)
    await expect(html).toHaveAttribute('data-theme', 'system')
    expect(await page.evaluate(() => localStorage.getItem('theme'))).toBeNull()
  })

  test('skip link moves focus to the main content', async ({ visit, browserName }) => {
    test.skip(browserName === 'webkit', 'Safari does not Tab to links by default')
    const page = await visit('/components/select')
    await page.keyboard.press('Tab')
    const skip = page.getByRole('link', { name: 'Skip to content' })
    await expect(skip).toBeFocused()
    await expect(skip).toBeInViewport()
    await page.keyboard.press('Enter')
    await expect(page.locator('main#main')).toBeFocused()
  })

  test('search finds sections of the prerendered pages', async ({ visit, press }) => {
    const page = await visit('/guides/installation')
    await press(page.getByRole('button', { name: 'Search documentation' }))
    const dialog = page.getByRole('dialog', { name: 'Search documentation' })
    await expect(dialog).toBeVisible()
    await dialog.getByRole('combobox', { name: 'Search' }).fill('positioner')
    const result = dialog.getByRole('option', { name: /^Positioner/ })
    await expect(result).toBeVisible()
    await press(result)
    await expect(dialog).toBeHidden()
    await expect(page).toHaveURL(/\/components\/select#api-positioner$/)
    await expect(page.getByRole('heading', { level: 1, name: 'Select' })).toBeVisible()
  })

  test('the search shortcut opens the dialog and Enter opens the highlighted result', async ({
    visit,
    isMobile,
  }) => {
    test.skip(isMobile, 'no keyboard shortcut on touch devices')
    const page = await visit('/')
    await page.keyboard.press('ControlOrMeta+k')
    const dialog = page.getByRole('dialog', { name: 'Search documentation' })
    await expect(dialog.getByRole('combobox', { name: 'Search' })).toBeFocused()
    await page.keyboard.type('installation')
    await expect(dialog.getByRole('option').first()).toBeVisible()
    await page.keyboard.press('Enter')
    await expect(page.getByRole('heading', { level: 1, name: 'Installation' })).toBeVisible()
  })

  test('pending entries are marked as disabled and the active link is in view', async ({
    visit,
  }) => {
    const page = await visit('/components/select')
    const sidebar = page.locator('.shell-sidebar')
    const pending = sidebar.locator('[data-pending]', { hasText: 'Tooltip' })
    await expect(pending).toHaveAttribute('role', 'link')
    await expect(pending).toHaveAttribute('aria-disabled', 'true')
    await expect(pending.getByText('Soon')).toHaveCount(1)
    if (await sidebar.isVisible()) {
      await expect(sidebar.getByRole('link', { name: 'Select', exact: true })).toBeInViewport()
    }
  })

  test('examples show their template and the CSS they use', async ({ visit, press }) => {
    const page = await visit('/components/select')
    const example = page.locator('section.example', { has: page.locator('#groups') })
    await press(example.getByRole('tab', { name: 'CSS' }))
    const css = example.getByRole('tabpanel')
    await expect(css).toContainText('.select-group-label {')
    await expect(css).not.toContainText('.dialog-popup')
  })

  test('selects overlap their trigger by default, in the page and in a dialog', async ({
    visit,
    hasTouch,
  }) => {
    test.skip(hasTouch, 'touch input always uses anchored positioning')
    const page = await visit('/components/select')
    await page.getByRole('combobox', { name: 'Region' }).click()
    const positioner = page.locator('.select-positioner')
    await expect(positioner).toHaveAttribute('data-side', 'none')
    await page.keyboard.press('Escape')

    await page.getByRole('button', { name: 'Invite teammate' }).click()
    const dialog = page.getByRole('dialog', { name: 'Invite teammate' })
    await dialog.getByRole('combobox', { name: 'Role' }).click()
    await expect(positioner).toHaveAttribute('data-side', 'none')
    const list = page.locator('.select-list')
    await expect(page.getByRole('option', { name: 'Admin' })).toBeInViewport({ ratio: 1 })
    expect(await list.evaluate((el) => el.scrollHeight - el.clientHeight)).toBe(0)
  })

  test('opening a modal dialog keeps the page scroll position', async ({ visit, press }) => {
    const page = await visit('/')
    await page.evaluate(() => window.scrollTo(0, 200))
    await expect.poll(() => page.evaluate(() => scrollY)).toBe(200)
    await press(page.getByRole('button', { name: 'Deploy', exact: true }))
    await expect(page.getByRole('dialog', { name: 'Deploy to production' })).toBeVisible()
    expect(await page.evaluate(() => scrollY)).toBe(200)
  })

  test('mobile navigation opens in a drawer and navigates', async ({ visit, press }) => {
    const page = await visit('/guides/installation')
    await page.setViewportSize({ width: 390, height: 844 })
    await press(page.getByRole('button', { name: 'Open navigation' }))
    const drawer = page.getByRole('dialog', { name: 'Navigation' })
    await expect(drawer).toBeVisible()
    await press(drawer.getByRole('link', { name: 'Select' }))
    await expect(page.getByRole('heading', { level: 1, name: 'Select' })).toBeVisible()
    await expect(drawer).toBeHidden()
  })
})
