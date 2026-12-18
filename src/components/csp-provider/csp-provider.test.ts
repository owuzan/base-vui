import { beforeEach, describe, expect, it } from 'vitest'
import { page } from 'vitest/browser'
import { render } from 'vitest-browser-vue'
import { CSPProvider } from '.'
import * as PasswordField from '../password-field'
import * as ScrollArea from '../scroll-area'
import * as Select from '../select'

const components = {
  CSPProvider,
  ScrollAreaRoot: ScrollArea.Root,
  ScrollAreaViewport: ScrollArea.Viewport,
  SelectRoot: Select.Root,
  SelectTrigger: Select.Trigger,
  SelectValue: Select.Value,
  SelectPortal: Select.Portal,
  SelectPositioner: Select.Positioner,
  SelectPopup: Select.Popup,
  SelectList: Select.List,
  SelectItem: Select.Item,
  SelectItemText: Select.ItemText,
}

const STYLE_ID = 'data-base-ui-scroll-area-viewport'
const styleElement = () => document.getElementById(STYLE_ID) as HTMLStyleElement | null

describe('CSPProvider', () => {
  beforeEach(() => styleElement()?.remove())

  it('renders its children and applies the nonce to inline style elements', async () => {
    await render({
      components,
      template: `<CSPProvider nonce="abc"><ScrollAreaRoot><ScrollAreaViewport>Content</ScrollAreaViewport></ScrollAreaRoot></CSPProvider>`,
    })
    await expect.element(page.getByText('Content')).toBeInTheDocument()
    expect(styleElement()?.nonce).toBe('abc')
  })

  it('skips inline style elements when disableStyleElements is set', async () => {
    await render({
      components,
      template: `<CSPProvider disable-style-elements><ScrollAreaRoot><ScrollAreaViewport>Content</ScrollAreaViewport></ScrollAreaRoot></CSPProvider>`,
    })
    await expect.element(page.getByText('Content')).toBeInTheDocument()
    expect(styleElement()).toBeNull()
  })

  it('injects the style element without a nonce outside a provider', async () => {
    await render({
      components,
      template: `<ScrollAreaRoot><ScrollAreaViewport>Content</ScrollAreaViewport></ScrollAreaRoot>`,
    })
    await expect.element(page.getByText('Content')).toBeInTheDocument()
    expect(styleElement()).not.toBeNull()
    expect(styleElement()?.nonce).toBe('')
  })
})

const SELECT_STYLE_ID = 'base-ui-disable-scrollbar'
const selectStyle = () => document.getElementById(SELECT_STYLE_ID) as HTMLStyleElement | null

function selectTemplate({ provider = '', positioner = '', list = false } = {}) {
  const items = `<SelectItem value="a"><SelectItemText>A</SelectItemText></SelectItem>`
  return `
    <CSPProvider ${provider}>
      <div style="height: 40px"></div>
      <SelectRoot default-value="a">
        <SelectTrigger data-testid="trigger"><SelectValue /></SelectTrigger>
        <SelectPortal>
          <SelectPositioner ${positioner}>
            <SelectPopup data-testid="popup">${list ? `<SelectList data-testid="list">${items}</SelectList>` : items}</SelectPopup>
          </SelectPositioner>
        </SelectPortal>
      </SelectRoot>
    </CSPProvider>`
}

describe('CSPProvider with Select', () => {
  beforeEach(() => selectStyle()?.remove())

  it('injects the scrollbar-hiding style with the nonce and marks the popup when aligned with the trigger', async () => {
    await render({ components, template: selectTemplate({ provider: 'nonce="xyz"' }) })
    await page.getByTestId('trigger').click()
    const popup = page.getByTestId('popup')
    await expect.element(popup).toHaveClass('base-ui-disable-scrollbar')
    expect(selectStyle()?.nonce).toBe('xyz')
    expect(selectStyle()?.textContent).toContain('scrollbar-width:none')
  })

  it('marks the list instead of the popup when Select.List is rendered', async () => {
    await render({ components, template: selectTemplate({ list: true }) })
    await page.getByTestId('trigger').click()
    await expect.element(page.getByTestId('list')).toHaveClass('base-ui-disable-scrollbar')
    await expect.element(page.getByTestId('popup')).not.toHaveClass('base-ui-disable-scrollbar')
    expect(selectStyle()).not.toBeNull()
  })

  it('does not add the class when alignItemWithTrigger is disabled', async () => {
    await render({
      components,
      template: selectTemplate({ positioner: ':align-item-with-trigger="false"' }),
    })
    await page.getByTestId('trigger').click()
    await expect.element(page.getByTestId('popup')).toBeVisible()
    await expect.element(page.getByTestId('popup')).not.toHaveClass('base-ui-disable-scrollbar')
  })

  it('skips the style element when disableStyleElements is set', async () => {
    await render({ components, template: selectTemplate({ provider: 'disable-style-elements' }) })
    await page.getByTestId('trigger').click()
    await expect.element(page.getByTestId('popup')).toHaveClass('base-ui-disable-scrollbar')
    expect(selectStyle()).toBeNull()
  })
})

const REVEAL_STYLE_ID = 'base-ui-hide-native-reveal'
const revealStyle = () => document.getElementById(REVEAL_STYLE_ID) as HTMLStyleElement | null

describe('CSPProvider with PasswordField', () => {
  beforeEach(() => revealStyle()?.remove())

  const template = (provider: string) => `
    <CSPProvider ${provider}>
      <PasswordFieldRoot><PasswordFieldInput aria-label="Password" /></PasswordFieldRoot>
    </CSPProvider>`
  const pfComponents = {
    CSPProvider,
    PasswordFieldRoot: PasswordField.Root,
    PasswordFieldInput: PasswordField.Input,
  }

  it('injects the native reveal style with the nonce', async () => {
    await render({ components: pfComponents, template: template('nonce="pw"') })
    await expect.element(page.getByLabelText('Password')).toHaveClass('base-ui-hide-native-reveal')
    expect(revealStyle()?.nonce).toBe('pw')
  })

  it('skips the native reveal style when disableStyleElements is set', async () => {
    await render({ components: pfComponents, template: template('disable-style-elements') })
    await expect.element(page.getByLabelText('Password')).toHaveClass('base-ui-hide-native-reveal')
    expect(revealStyle()).toBeNull()
  })
})
