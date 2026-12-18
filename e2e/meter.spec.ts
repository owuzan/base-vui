import { expect, section, test } from './fixtures'

test.describe('Meter', () => {
  test('values, formatting and clamping follow the range input', async ({ demo }) => {
    const page = await demo('meter')
    const storage = section(page, 'Storage').getByRole('meter')
    await expect(storage).toHaveAccessibleName('Storage used')
    await expect(storage).toHaveAttribute('aria-valuenow', '24')
    await expect(storage).toHaveAttribute('aria-valuetext', '24%')
    await expect(section(page, 'Storage').locator('.indicator')).toHaveCSS('width', /.+/)

    const disk = section(page, 'Custom format').getByRole('meter')
    await expect(disk).toHaveAttribute('aria-valuemax', '25')
    await expect(section(page, 'Custom format').getByText(/6 GB of 25 GB/)).toBeVisible()

    const temp = section(page, 'Offset range').getByRole('meter')
    await expect(temp).toHaveAttribute('aria-valuemin', '100')

    await page.getByRole('slider', { name: 'Value' }).fill('60')
    await expect(storage).toHaveAttribute('aria-valuenow', '60')
    await expect(section(page, 'Custom format').getByText(/15 GB of 25 GB/)).toBeVisible()
    await expect(temp).toHaveAttribute('aria-valuenow', '180')

    await page.getByRole('slider', { name: 'Value' }).fill('100')
    await expect(temp).toHaveAttribute('aria-valuenow', '200')
    await expect
      .poll(() =>
        section(page, 'Storage')
          .locator('.indicator')
          .evaluate(
            (el) =>
              el.getBoundingClientRect().width / el.parentElement!.getBoundingClientRect().width,
          ),
      )
      .toBeCloseTo(1, 1)
  })
})
