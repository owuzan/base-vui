import { readFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { expect, test } from '../fixtures'

const photo = readFileSync(fileURLToPath(new URL('../../public/avatars/lena.jpg', import.meta.url)))

test.describe('Avatar page', () => {
  test('server HTML has the page content, fallbacks and no portaled popups', async ({
    request,
  }) => {
    const html = await (await request.get('/components/avatar')).text()
    expect(html).toContain('<h1 class="doc-title">Avatar</h1>')
    expect(html).toContain('API reference')
    expect(html).toContain('class="shiki')
    expect(html).toMatch(/class="avatar-fallback"><!--\[-->PS<!--]--><\/span>/)
    expect(html).toContain('loading="lazy"')
    expect(html).not.toContain('role="menu"')
    expect(html).not.toContain('role="dialog"')
    const ids = html.match(/ id="([^"]+)"/g)!
    expect(ids.length).toBe(new Set(ids).size)
  })

  test('images replace their fallbacks once loaded', async ({ visit }) => {
    const page = await visit('/components/avatar')
    const hero = page.locator('.example-preview').first()
    await expect(hero.getByRole('img', { name: 'Maya Collins' })).toBeVisible()
    await expect(hero.getByText('MC', { exact: true })).toHaveCount(0)
    await expect(hero.getByText('PS', { exact: true })).toBeVisible()

    const fallback = page
      .locator('section.example', { has: page.locator('#fallback') })
      .locator('.example-preview')
    await expect(fallback.getByRole('img', { name: 'Sofia Marin' })).toBeVisible()
    await expect(fallback.getByRole('img', { name: 'Guest' })).toBeVisible()
  })

  test('uploading and removing a photo reports the loading status', async ({ visit, press }) => {
    const page = await visit('/components/avatar')
    const status = page.getByTestId('avatar-status')
    await expect(status).toHaveText('error')
    await page.getByLabel('Upload photo').setInputFiles({
      name: 'me.jpg',
      mimeType: 'image/jpeg',
      buffer: photo,
    })
    await expect(status).toHaveText('loaded')
    await expect(page.getByRole('img', { name: 'Your profile photo' })).toBeVisible()
    await press(page.getByRole('button', { name: 'Remove' }))
    await expect(status).toHaveText('error')
    await expect(page.locator('.avatar-profile').getByText('JD', { exact: true })).toBeVisible()
  })

  test('avatar group toggles filter by assignee and show names', async ({
    visit,
    press,
    hasTouch,
  }) => {
    const page = await visit('/components/avatar')
    const group = page.getByRole('group', { name: 'Filter tasks by assignee' })
    await press(group.getByRole('button', { name: 'Kai Tanaka' }))
    await press(group.getByRole('button', { name: 'Priya Shah' }))
    await expect(page.getByTestId('assignees')).toHaveText('Kai Tanaka, Priya Shah')
    await expect(group.getByRole('button', { name: 'Kai Tanaka' })).toHaveAttribute(
      'aria-pressed',
      'true',
    )
    if (!hasTouch) {
      await group.getByRole('button', { name: 'Maya Collins' }).hover()
      await expect(page.locator('.tooltip-popup', { hasText: 'Maya Collins' })).toBeVisible()
    }
  })

  test('account menu switches accounts from a submenu', async ({ visit, press }) => {
    const page = await visit('/components/avatar')
    await press(page.getByRole('button', { name: 'Account menu' }))
    const menu = page.getByRole('menu')
    await expect(menu).toContainText('maya@northwind.dev')
    await press(menu.getByRole('menuitem', { name: 'Switch account' }))
    await press(page.getByRole('menuitemradio', { name: 'Priya Shah' }))
    await expect(page.getByTestId('account')).toHaveText('Priya Shah')
  })

  test('lazy images load in place inside the scroll area', async ({ visit }) => {
    const page = await visit('/components/avatar')
    const directory = page.getByLabel('Team directory')
    const images = directory.locator('img')
    await expect(images).toHaveCount(6)
    await expect(images.first()).toHaveAttribute('loading', 'lazy')
    await directory.scrollIntoViewIfNeeded()
    await directory.evaluate((el) => el.scrollTo({ top: el.scrollHeight }))
    await expect(images.last()).not.toHaveAttribute('data-loading')
    await expect(images.last()).not.toHaveAttribute('aria-hidden')
    await expect(directory.getByText('LN', { exact: true })).toHaveCount(0)
    await expect(directory.getByText('TR', { exact: true })).toBeVisible()
  })

  test('removing a member from a dialog menu raises an undoable toast', async ({
    visit,
    press,
  }) => {
    const page = await visit('/components/avatar')
    await press(page.getByRole('button', { name: 'Manage team' }))
    const dialog = page.getByRole('dialog', { name: 'Team members' })
    await press(dialog.getByRole('button', { name: 'Actions for Daniel Reyes' }))
    await press(page.getByRole('menuitem', { name: 'Remove from team' }))
    await expect(page.getByTestId('team-size')).toHaveText('3 members')
    await expect(dialog.getByText('Daniel Reyes')).toHaveCount(0)
    await expect(dialog).toBeVisible()

    const toast = page.locator('.toast', { hasText: 'Daniel Reyes removed' })
    await press(toast.getByRole('button', { name: 'Undo' }))
    await expect(page.getByTestId('team-size')).toHaveText('4 members')
    await expect(dialog.getByText('Daniel Reyes')).toBeVisible()
    await expect(dialog).toBeVisible()
  })
})
