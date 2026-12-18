import { expect, section, test } from './fixtures'

test.describe('Separator', () => {
  test('renders horizontal and vertical separators with the right orientation', async ({
    demo,
  }) => {
    const page = await demo('separator')
    const horizontal = section(page, 'Horizontal').getByRole('separator')
    await expect(horizontal).toHaveAttribute('aria-orientation', 'horizontal')
    const vertical = section(page, 'Vertical').getByRole('separator')
    await expect(vertical).toHaveCount(2)
    await expect(vertical.first()).toHaveAttribute('aria-orientation', 'vertical')
    await expect(vertical.first()).toHaveAttribute('data-orientation', 'vertical')
  })
})
