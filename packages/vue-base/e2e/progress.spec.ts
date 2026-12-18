import { expect, section, test } from './fixtures'

test.describe('Progress', () => {
  test('determinate progress advances and exposes its value', async ({ demo }) => {
    const page = await demo('progress')
    const bar = section(page, 'Determinate').getByRole('progressbar')
    await expect(bar).toHaveAccessibleName('Exporting')
    const first = Number(await bar.getAttribute('aria-valuenow'))
    await expect.poll(async () => Number(await bar.getAttribute('aria-valuenow'))).not.toBe(first)
    await expect(bar).toHaveAttribute('aria-valuetext', /%$/)
    await expect(bar).toHaveAttribute('data-progressing', '')
  })

  test('custom range clamps the value and the indeterminate bar has no value', async ({ demo }) => {
    const page = await demo('progress')
    const custom = section(page, 'Custom range').getByRole('progressbar')
    await expect(custom).toHaveAttribute('aria-valuemin', '50')
    await expect(custom).toHaveAttribute('aria-valuemax', '150')
    await page.getByLabel('Auto advance').uncheck()
    const slider = page.getByRole('slider', { name: 'Value' })
    await slider.fill('100')
    await expect(custom).toHaveAttribute('aria-valuenow', '140')
    await slider.fill('0')
    await expect(custom).toHaveAttribute('aria-valuenow', '50')
    await expect(section(page, 'Determinate').getByRole('progressbar')).toHaveAttribute(
      'aria-valuenow',
      '0',
    )

    const loading = section(page, 'Indeterminate').getByRole('progressbar')
    await expect(loading).toHaveAccessibleName('Loading')
    await expect(loading).not.toHaveAttribute('aria-valuenow')
    await expect(loading).toHaveAttribute('data-indeterminate', '')
  })
})
