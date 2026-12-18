import { expect, section, test } from './fixtures'

test.describe('Tooltip', () => {
  test('hover opens after the delay, then neighbours open instantly', async ({ demo, mobile }) => {
    test.skip(mobile, 'tooltips open on hover or keyboard focus')
    const page = await demo('tooltip')
    const s = section(page, 'Provider group')
    await s.getByRole('button', { name: 'B', exact: true }).hover()
    const bold = page.getByRole('tooltip', { name: 'Bold' })
    await page.waitForTimeout(200)
    await expect(bold).toBeHidden()
    await expect(bold).toBeVisible()
    await s.getByRole('button', { name: 'I', exact: true }).hover()
    await expect(page.getByRole('tooltip', { name: 'Italic' })).toBeVisible({ timeout: 300 })
    await expect(bold).toBeHidden()
    await page.mouse.move(5, 700)
    await expect(page.getByRole('tooltip')).toHaveCount(0)
  })

  test('keyboard focus opens and Escape closes', async ({ demo }) => {
    const page = await demo('tooltip')
    const s = section(page, 'Provider group')
    const u = s.getByRole('button', { name: 'U', exact: true })
    await page.keyboard.press('Shift')
    await u.focus()
    const tip = page.getByRole('tooltip', { name: 'Underline' })
    await expect(tip).toBeVisible()
    await expect(u).toHaveAccessibleDescription('Underline')
    await page.keyboard.press('Escape')
    await expect(tip).toBeHidden()
  })

  test('cursor tracking follows the pointer and disabled tooltips stay closed', async ({
    demo,
    mobile,
  }) => {
    test.skip(mobile, 'hover only')
    const page = await demo('tooltip')
    const s = section(page, 'Track cursor')
    const trigger = s.getByRole('button', { name: 'Follows the cursor on x' })
    const box = (await trigger.boundingBox())!
    await page.mouse.move(box.x + 10, box.y + box.height / 2)
    const tip = page.getByRole('tooltip', { name: 'Tracking' })
    await expect(tip).toBeVisible()
    const first = (await tip.boundingBox())!.x
    await page.mouse.move(box.x + box.width - 10, box.y + box.height / 2, { steps: 5 })
    await expect.poll(async () => (await tip.boundingBox())!.x).toBeGreaterThan(first + 40)

    await s.getByRole('button', { name: 'Maybe disabled' }).hover()
    await expect(page.getByRole('tooltip', { name: 'Enabled tooltip' })).toBeVisible()
    await s.getByLabel('disabled').check()
    await expect(page.getByRole('tooltip', { name: 'Enabled tooltip' })).toBeHidden()
    await s.getByRole('button', { name: 'Maybe disabled' }).hover()
    await page.waitForTimeout(300)
    await expect(page.getByRole('tooltip', { name: 'Enabled tooltip' })).toBeHidden()
  })

  test('detached triggers share one tooltip with their payload', async ({ demo, mobile }) => {
    test.skip(mobile, 'hover only')
    const page = await demo('tooltip')
    const s = section(page, 'Detached triggers')
    await s.getByRole('button', { name: 'Cut' }).hover()
    const tip = page.getByRole('tooltip')
    await expect(tip).toHaveText('Cut')
    await s.getByRole('button', { name: 'Paste' }).hover()
    await expect(tip).toHaveText('Paste the clipboard contents')
    await expect(tip).toHaveCount(1)
    await page.mouse.move(5, 700)
    await expect(tip).toHaveCount(0)
  })

  test('tapping a trigger does not leave a tooltip open', async ({ demo, mobile }) => {
    test.skip(!mobile, 'touch only')
    const page = await demo('tooltip')
    await section(page, 'Provider group').getByRole('button', { name: 'B', exact: true }).tap()
    await page.waitForTimeout(700)
    await expect(page.getByRole('tooltip')).toHaveCount(0)
  })
})
