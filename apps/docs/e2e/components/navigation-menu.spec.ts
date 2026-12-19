import { expect, test } from '../fixtures'
import type { Page } from '@playwright/test'

const example = (page: Page, id: string) =>
  page.locator('section.example', { has: page.locator(`#${id}`) })

const popupLink = (page: Page, name: string | RegExp) =>
  page.locator('.navigation-menu-popup').getByRole('link', { name })

test.describe('Navigation Menu page', () => {
  test('server HTML has the page content and no portaled popups', async ({ request }) => {
    const html = await (await request.get('/components/navigation-menu')).text()
    expect(html).toContain('<h1 class="doc-title">Navigation Menu</h1>')
    expect(html).toContain('API reference')
    expect(html).toContain('class="shiki')
    expect(html).not.toContain('class="navigation-menu-positioner')
    expect(html).not.toContain('class="navigation-menu-popup')
    const ids = html.match(/ id="([^"]+)"/g)!
    expect(ids.length).toBe(new Set(ids).size)
  })

  test('the hero opens on press, swaps content and closes on Escape', async ({
    visit,
    press,
    hasTouch,
  }) => {
    const page = await visit('/components/navigation-menu')
    const products = page.getByRole('button', { name: 'Products' }).first()
    await press(products)
    await expect(products).toHaveAttribute('aria-expanded', 'true')
    await expect(popupLink(page, /Analytics/)).toBeVisible()

    await press(page.getByRole('button', { name: 'Resources' }).first())
    await expect(popupLink(page, /Changelog/)).toBeVisible()
    await expect(popupLink(page, /Analytics/)).toHaveCount(0)
    const popup = page.locator('.navigation-menu-popup')
    await expect
      .poll(async () => {
        const box = (await popup.boundingBox())!
        const content = (await page.locator('.navigation-menu-content').last().boundingBox())!
        return Math.round(box.height - content.height)
      })
      .toBe(0)

    if (!hasTouch) {
      await page.keyboard.press('Escape')
      await expect(popup).toHaveCount(0)
      await expect(page.getByRole('button', { name: 'Resources' }).first()).toBeFocused()
    }
  })

  test('a vertical menu opens with the arrow keys and reports its value', async ({
    visit,
    hasTouch,
  }) => {
    test.skip(hasTouch, 'keyboard flow')
    const page = await visit('/components/navigation-menu')
    const demo = example(page, 'vertical')
    await demo.getByRole('button', { name: 'Account' }).focus()
    await page.keyboard.press('ArrowDown')
    await expect(demo.getByRole('button', { name: 'Workspace' })).toBeFocused()
    await page.keyboard.press('ArrowRight')
    await expect(demo.getByTestId('open-item')).toHaveText('workspace')
    await expect(demo.getByTestId('reason')).toHaveText('list-navigation')
    await expect(popupLink(page, /Members/)).toBeFocused()
  })

  test('a link in a nested submenu closes every menu', async ({ visit, press }) => {
    const page = await visit('/components/navigation-menu')
    await press(example(page, 'nested').getByRole('button', { name: 'Docs' }))
    await press(page.getByRole('button', { name: /Frameworks/ }))
    await expect(page.locator('.navigation-menu-popup')).toHaveCount(2)
    await press(popupLink(page, /Vite/))
    await expect(page.locator('.navigation-menu-popup')).toHaveCount(0)
    await expect(page).toHaveURL(/#vite$/)
  })

  test('an inline submenu switches in place and Escape closes the whole menu', async ({
    visit,
    press,
    hasTouch,
  }) => {
    const page = await visit('/components/navigation-menu')
    const solutions = example(page, 'nested-inline').getByRole('button', { name: 'Solutions' })
    await press(solutions)
    await expect(popupLink(page, /Startup credits/)).toBeVisible()
    const enterprise = page.getByRole('button', { name: /Enterprise/ })
    await press(enterprise)
    await expect(popupLink(page, /Single sign-on/)).toBeVisible()
    await press(enterprise)
    await expect(popupLink(page, /Single sign-on/)).toBeVisible()

    if (!hasTouch) {
      await page.keyboard.press('Escape')
      await expect(page.locator('.navigation-menu-popup')).toHaveCount(0)
      await expect(solutions).toBeFocused()
    }
  })

  test('router links mark the current page and navigate on the client', async ({
    visit,
    press,
  }) => {
    const page = await visit('/components/navigation-menu')
    await press(example(page, 'custom-links').getByRole('button', { name: 'Docs' }))
    await expect(popupLink(page, /^Navigation Menu/)).toHaveAttribute('aria-current', 'page')
    await press(popupLink(page, /^Select/))
    await expect(page).toHaveURL(/\/components\/select$/)
    await expect(page.getByRole('heading', { level: 1, name: 'Select' })).toBeVisible()
  })

  test('a large menu scrolls inside its content', async ({ visit, press }) => {
    const page = await visit('/components/navigation-menu')
    await press(example(page, 'large-menus').getByRole('button', { name: 'Components' }))
    const viewport = page.locator('.navigation-menu-scroll-viewport')
    await expect(viewport).toBeVisible()
    expect(await viewport.evaluate((el) => el.scrollHeight > el.clientHeight)).toBe(true)
    await viewport.evaluate((el) => el.scrollTo({ top: el.scrollHeight }))
    await expect(popupLink(page, 'Toast')).toBeInViewport()
  })

  test('inside a dialog, Escape closes the menu before the dialog', async ({
    visit,
    press,
    hasTouch,
  }) => {
    const page = await visit('/components/navigation-menu')
    await press(page.getByRole('button', { name: 'Open help center' }))
    const dialog = page.getByRole('dialog', { name: 'Help center' })
    await press(dialog.getByRole('button', { name: 'Guides' }))
    await expect(popupLink(page, /Getting started/)).toBeVisible()

    await press(dialog.getByText('Browse the guides or reach out to support.'))
    await expect(page.locator('.navigation-menu-popup')).toHaveCount(0)
    await expect(dialog).toBeVisible()

    if (!hasTouch) {
      await dialog.getByRole('button', { name: 'Troubleshooting' }).click()
      await expect(popupLink(page, /System status/)).toBeVisible()
      await page.keyboard.press('Escape')
      await expect(page.locator('.navigation-menu-popup')).toHaveCount(0)
      await expect(dialog).toBeVisible()
      await page.keyboard.press('Escape')
      await expect(dialog).toHaveCount(0)
    }
  })

  test('the closing animation keeps the popup mounted until it ends', async ({ visit, press }) => {
    const page = await visit('/components/navigation-menu')
    const company = example(page, 'closing-animations').getByRole('button', { name: 'Company' })
    await press(company)
    const popup = page.locator('.navigation-menu-popup')
    await expect(popupLink(page, /Careers/)).toBeVisible()
    await press(company)
    await expect(company).toHaveAttribute('aria-expanded', 'false')
    await expect(popup).toHaveAttribute('data-ending-style', '')
    await expect(popup).toHaveCount(0)
  })

  test('examples show their template and the CSS they use', async ({ visit, press }) => {
    const page = await visit('/components/navigation-menu')
    const demo = example(page, 'large-menus')
    await press(demo.getByRole('tab', { name: 'CSS' }))
    const css = demo.getByRole('tabpanel')
    await expect(css).toContainText('.navigation-menu-scroll-viewport {')
    await expect(css).not.toContainText('.navigation-menu-inline')
  })
})
