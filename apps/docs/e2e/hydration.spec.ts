import { readdirSync } from 'node:fs'
import { exampleSection, expect, test } from './fixtures'

// Every docs page is checked as soon as its file exists.
const docPages = readdirSync(new URL('../app/pages', import.meta.url), { recursive: true })
  .map(String)
  .filter((file) => /^(components|guides|utilities)\/[\w-]+\.vue$/.test(file))
  .map((file) => `/${file.replace(/\.vue$/, '')}`)
  .sort()

const pages = [
  '/',
  ...docPages,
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

  test('Select inside Dialog and a toast while the dialog is open', async ({
    visit,
    press,
    dismissToast,
  }) => {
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
    await dismissToast(toast)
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

  test('theme menu picks light, dark and system and persists the choice', async ({
    visit,
    press,
  }) => {
    const page = await visit('/guides/installation')
    const html = page.locator('html')
    const trigger = page.getByRole('button', { name: /^Color theme/ })
    const menu = page.getByRole('menu')
    const option = (name: string) => menu.getByRole('menuitemradio', { name })

    await expect(trigger).toHaveAccessibleName('Color theme: system')
    await press(trigger)
    await expect(menu).toBeVisible()
    await expect(option('System')).toHaveAttribute('aria-checked', 'true')
    await expect(option('Light')).toHaveAttribute('aria-checked', 'false')

    await press(option('Light'))
    await expect(menu).toBeHidden()
    await expect(html).toHaveAttribute('data-theme', 'light')
    await expect(html).toHaveAttribute('data-mode', 'light')
    await expect(trigger).toHaveAccessibleName('Color theme: light')

    await press(trigger)
    await press(option('Dark'))
    await expect(html).toHaveAttribute('data-mode', 'dark')
    expect(await page.evaluate(() => localStorage.getItem('theme'))).toBe('dark')

    await page.reload()
    await expect(html).toHaveAttribute('data-theme', 'dark')
    await expect(html).toHaveAttribute('data-mode', 'dark')
    await expect(page.locator('html[data-hydrated]')).toHaveCount(1)
    await expect(trigger).toHaveAccessibleName('Color theme: dark')
    await press(trigger)
    await expect(option('Dark')).toHaveAttribute('aria-checked', 'true')
    await press(option('System'))
    await expect(menu).toBeHidden()
    await expect(html).toHaveAttribute('data-theme', 'system')
    expect(await page.evaluate(() => localStorage.getItem('theme'))).toBeNull()
  })

  test('theme menu works from the keyboard', async ({ visit, hasTouch }) => {
    test.skip(hasTouch, 'keyboard only')
    const page = await visit('/guides/installation')
    const trigger = page.getByRole('button', { name: /^Color theme/ })
    await trigger.focus()
    await page.keyboard.press('Enter')
    const menu = page.getByRole('menu')
    await expect(menu).toBeVisible()
    await expect(menu.getByRole('menuitemradio', { name: 'Light' })).toBeFocused()
    await page.keyboard.press('ArrowDown')
    await expect(menu.getByRole('menuitemradio', { name: 'Dark' })).toBeFocused()
    await page.keyboard.press('Enter')
    await expect(menu).toBeHidden()
    await expect(page.locator('html')).toHaveAttribute('data-mode', 'dark')
    await expect(trigger).toBeFocused()

    await page.keyboard.press('Enter')
    await expect(menu).toBeVisible()
    await page.keyboard.press('Escape')
    await expect(menu).toBeHidden()
    await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark')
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
    await dialog.getByRole('combobox', { name: 'Search' }).fill('alignItemWithTrigger')
    const result = dialog.getByRole('option', { name: /^Positioner\s*Select\b/ })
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
    const pending = sidebar.locator('[data-pending]')
    for (const entry of await pending.all()) {
      await expect(entry).toHaveAttribute('role', 'link')
      await expect(entry).toHaveAttribute('aria-disabled', 'true')
      await expect(entry.getByText('Soon')).toHaveCount(1)
    }
    if (await sidebar.isVisible()) {
      await expect(sidebar.getByRole('link', { name: 'Select', exact: true })).toBeInViewport()
    }
  })

  test('long code scrolls inside a focusable ScrollArea', async ({ visit, isMobile }) => {
    const page = await visit('/components/select')
    const example = exampleSection(page, 'field')
    const viewport = example.locator('.code-block-viewport')
    await expect(viewport).toHaveAttribute('tabindex', '0')
    const box = await viewport.evaluate((el) => ({
      height: el.clientHeight,
      overflow: el.scrollHeight - el.clientHeight,
    }))
    expect(box.height).toBeLessThanOrEqual(360)
    expect(box.overflow).toBeGreaterThan(0)
    await expect(example.locator('.scrollbar[data-orientation="vertical"]')).toHaveCount(1)
    if (isMobile) return
    await viewport.focus()
    await page.keyboard.press('End')
    // Fractional content heights leave the rounded scroll offset up to 1px short of the end.
    await expect
      .poll(() => viewport.evaluate((el) => el.scrollTop - (el.scrollHeight - el.clientHeight)))
      .toBeGreaterThanOrEqual(-1)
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
