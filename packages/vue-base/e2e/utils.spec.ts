import { expect, section, test } from './fixtures'

test.describe('Utils', () => {
  test('useRender renders the default tag, `as` and `asChild`', async ({ demo }) => {
    const page = await demo('utils')
    const s = section(page, 'useRender: Text')
    await expect(s.getByTestId('text-p')).toHaveJSProperty('tagName', 'P')
    await expect(s.getByTestId('text-p')).toHaveClass('text')
    await expect(s.getByTestId('text-strong')).toHaveJSProperty('tagName', 'STRONG')
    await expect(s.getByTestId('text-link')).toHaveClass('text')
  })

  test('state becomes data attributes and reaches the render function', async ({ demo, press }) => {
    const page = await demo('utils')
    const s = section(page, 'useRender: state')
    const counter = s.getByTestId('counter')
    await expect(counter).toHaveAccessibleName('Count is 0, click to increase.')
    await expect(counter).not.toHaveAttribute('data-odd')
    await press(counter)
    await expect(counter.getByTestId('count')).toHaveText('1')
    await expect(counter).toHaveAttribute('data-odd', '')
    const fn = s.getByTestId('counter-fn')
    await expect(fn).toContainText('even')
    await press(fn)
    await expect(fn).toContainText('odd')
    await expect(fn).toHaveAttribute('data-odd', '')
  })

  test('preventBaseUIHandler blocks the internal handler until unlocked', async ({
    demo,
    press,
  }) => {
    const page = await demo('utils')
    const s = section(page, 'mergeProps')
    const counter = s.getByTestId('counter-locked')
    await press(counter)
    await expect(counter.getByTestId('count')).toHaveText('0')
    await press(s.getByRole('button', { name: 'Unlock' }))
    await press(counter)
    await expect(counter.getByTestId('count')).toHaveText('1')
  })
})
