import { expect, test } from '../fixtures'

test.describe('Animation guide', () => {
  test('server HTML has the guide and no portaled popups', async ({ request }) => {
    const html = await (await request.get('/guides/animation')).text()
    expect(html).toContain('<h1 class="doc-title">Animation</h1>')
    expect(html).toContain('Reduced motion')
    expect(html).toContain('class="shiki')
    expect(html).not.toContain('role="dialog"')
    const ids = html.match(/ id="([^"]+)"/g)!
    expect(ids.length).toBe(new Set(ids).size)
  })

  test('a keyframe exit keeps the dialog mounted until it ends', async ({ visit, press }) => {
    const page = await visit('/guides/animation')
    const settled = page.getByTestId('animation-dialog-settled')
    await expect(settled).toHaveText('closed')

    await press(page.getByRole('button', { name: 'Release notes' }))
    const dialog = page.getByRole('dialog', { name: 'Version 2.4' })
    await expect(dialog).toHaveAttribute('data-open', '')
    await expect(settled).toHaveText('open')

    // Measures how long the dialog stays in the DOM after its 180ms exit animation starts.
    await dialog.evaluate((el) => {
      const body = el.ownerDocument.body
      el.addEventListener('animationstart', (event) => {
        if ((event as AnimationEvent).animationName === 'animation-dialog-out')
          body.dataset.exitStart = `${performance.now()}`
      })
      new MutationObserver((_, observer) => {
        if (el.isConnected) return
        observer.disconnect()
        body.dataset.removedAfter = `${performance.now() - Number(body.dataset.exitStart)}`
      }).observe(body, { childList: true, subtree: true })
    })
    await press(dialog.getByRole('button', { name: 'Got it' }))
    await expect(page.locator('body')).toHaveAttribute('data-removed-after')
    const removedAfter = Number(await page.locator('body').getAttribute('data-removed-after'))
    expect(removedAfter).toBeGreaterThan(120)
    await expect(dialog).toHaveCount(0)
    await expect(settled).toHaveText('closed')
  })

  test('a Web Animations exit is waited for and the popup stays mounted', async ({
    visit,
    press,
  }) => {
    const page = await visit('/guides/animation')
    const popup = page.getByRole('dialog', { name: 'Notifications', includeHidden: true })
    const settled = page.getByTestId('animation-popover-settled')
    await expect(popup).toHaveAttribute('hidden', '')

    await press(page.getByRole('button', { name: 'Notifications' }))
    await expect(popup).toBeVisible()
    await expect(settled).toHaveText('open')

    // Records whether the popup was still visible when its exit animation finished.
    await popup.evaluate((el: HTMLElement) => {
      new MutationObserver((_, observer) => {
        const exit = el.getAnimations().find((animation) => animation.playState === 'running')
        if (!exit) return
        observer.disconnect()
        exit.finished.then(() => (el.ownerDocument.body.dataset.exit = `hidden: ${el.hidden}`))
      }).observe(el, { attributes: true })
    })
    await page.keyboard.press('Escape')
    await expect(page.locator('body')).toHaveAttribute('data-exit', 'hidden: false')
    await expect(popup).toHaveAttribute('hidden', '')
    await expect(settled).toHaveText('closed')
    await expect(popup).toHaveCount(1)
  })

  test('the keep-mounted table scrolls inside its scroll area on narrow screens', async ({
    visit,
  }) => {
    const page = await visit('/guides/animation')
    await page.setViewportSize({ width: 390, height: 800 })
    const viewport = page.locator('.animation-table .scroll-area-viewport')
    await expect(viewport.getByRole('table')).toBeVisible()
    expect(await viewport.evaluate((el) => el.scrollWidth > el.clientWidth)).toBe(true)
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(390)
  })
})
