import { expect, section, test } from './fixtures'

test.describe('Collapsible', () => {
  test('animated panel opens and closes from the trigger', async ({ demo, press }) => {
    const page = await demo('collapsible')
    const s = section(page, 'Animated')
    const trigger = s.getByRole('button', { name: 'Recovery keys' })
    await expect(trigger).toHaveAttribute('aria-expanded', 'false')
    await expect(s.getByText('alien-bean-pasta')).toBeHidden()
    await press(trigger)
    await expect(trigger).toHaveAttribute('aria-expanded', 'true')
    await expect(trigger).toHaveAttribute('data-panel-open', '')
    await expect(s.getByText('alien-bean-pasta')).toBeVisible()
    const panelId = await trigger.getAttribute('aria-controls')
    await expect(page.locator(`[id="${panelId}"]`)).toHaveAttribute('data-open', '')
    await press(trigger)
    await expect(s.getByText('alien-bean-pasta')).toBeHidden()
  })

  test('keyboard toggles the controlled keepMounted panel', async ({ demo }) => {
    const page = await demo('collapsible')
    const s = section(page, 'Controlled')
    const trigger = s.getByRole('button', { name: 'Toggle' })
    const content = s.getByText('Kept in the DOM while closed.')
    await expect(content).toBeAttached()
    await expect(content).toBeHidden()
    await trigger.focus()
    await page.keyboard.press('Enter')
    await expect(s.getByText('open: true')).toBeVisible()
    await expect(content).toBeVisible()
    await page.keyboard.press(' ')
    await expect(s.getByText('open: false')).toBeVisible()
    await expect(content).toBeHidden()
    await expect(content).toBeAttached()
  })

  test('hiddenUntilFound panel is in the DOM and opens via beforematch', async ({
    demo,
    browserName,
  }) => {
    const page = await demo('collapsible')
    const s = section(page, 'hiddenUntilFound')
    const trigger = s.getByRole('button', { name: 'Hidden until found' })
    const text = s.getByText('This searchable text opens the panel.')
    await expect(text).toBeAttached()
    await expect(text).toBeHidden()
    test.skip(browserName !== 'chromium', 'beforematch is only implemented in Chromium')
    await text.evaluate((el) => {
      const panel = el.closest('[hidden]') as HTMLElement
      panel.removeAttribute('hidden')
      panel.dispatchEvent(new Event('beforematch', { bubbles: true }))
    })
    await expect(trigger).toHaveAttribute('aria-expanded', 'true')
    await expect(text).toBeVisible()
  })

  test('disabled collapsible does not open', async ({ demo }) => {
    const page = await demo('collapsible')
    const s = section(page, 'Disabled')
    const trigger = s.getByRole('button', { name: 'Disabled' })
    await expect(trigger).toHaveAttribute('data-disabled', '')
    await trigger.click({ force: true })
    await expect(trigger).toHaveAttribute('aria-expanded', 'false')
    await expect(s.getByText('Never shown')).toBeHidden()
  })
})
