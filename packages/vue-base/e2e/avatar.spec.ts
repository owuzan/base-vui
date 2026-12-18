import { expect, test } from './fixtures'

test.describe('Avatar', () => {
  test('shows the image, falls back on errors and after a delay', async ({ demo, press }) => {
    const page = await demo('avatar')
    await expect(page.getByRole('img', { name: 'User' })).toBeVisible()
    await expect(page.getByText('status: loaded')).toBeVisible()
    await expect(page.getByText('ER', { exact: true })).toBeVisible()
    await expect(page.getByRole('img', { name: 'Broken' })).toHaveCount(0)
    await expect(page.getByText('1s', { exact: true })).toBeVisible({ timeout: 3000 })

    await press(page.getByRole('button', { name: 'Toggle src' }))
    await expect(page.getByRole('img', { name: 'User' })).toHaveCount(0)
    await expect(page.getByText('LT', { exact: true })).toBeVisible()
    await press(page.getByRole('button', { name: 'Toggle src' }))
    await expect(page.getByRole('img', { name: 'User' })).toBeVisible()
    await expect(page.getByText('status: loaded')).toBeVisible()
  })

  test('keepMounted image loads in place', async ({ demo }) => {
    const page = await demo('avatar')
    const lazy = page.getByRole('img', { name: 'Lazy' })
    await expect(lazy).toBeAttached()
    await expect(lazy).toHaveAttribute('loading', 'lazy')
    await expect(lazy).toBeVisible()
    await expect(page.getByText('LZ', { exact: true })).toHaveCount(0)
  })
})
